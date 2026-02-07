import { NextRequest, NextResponse } from 'next/server';
import { db, tasks, taskExecutions, NewTask } from '@/lib/db';
import { eq, desc, and, or, ilike, sql } from 'drizzle-orm';
import { z } from 'zod';
import { enqueueTask } from '@/lib/queue';

// ─── Schemas ───

const createTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  prompt: z.string().min(1),
  type: z.enum(['one_time', 'recurring', 'event_triggered']).default('one_time'),
  scheduleType: z.enum(['immediate', 'scheduled', 'cron', 'webhook']).default('immediate'),
  cronExpression: z.string().optional(),
  cronTimezone: z.string().optional(),
  scheduledAt: z.string().datetime().optional(),
  skillId: z.string().uuid().optional(),
  workflowId: z.string().uuid().optional(),
  skillInputs: z.record(z.any()).optional(),
  priority: z.number().int().min(0).max(100).default(0),
  config: z.object({
    sessionMode: z.enum(['main', 'isolated']).default('isolated'),
    deliveryChannel: z.string().optional(),
    deliveryTarget: z.string().optional(),
    wakeMode: z.enum(['now', 'next-heartbeat']).default('now'),
    deleteAfterRun: z.boolean().default(false),
    modelOverride: z.string().optional(),
  }).optional(),
  tags: z.array(z.string()).optional(),
});

const listQuerySchema = z.object({
  status: z.string().optional(),
  type: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

// ─── GET: List Tasks ───

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = listQuerySchema.parse(Object.fromEntries(searchParams));

    // Build conditions
    const conditions = [];
    
    if (query.status) {
      conditions.push(eq(tasks.status, query.status as any));
    }
    
    if (query.type) {
      conditions.push(eq(tasks.type, query.type as any));
    }
    
    if (query.search) {
      conditions.push(
        or(
          ilike(tasks.title, `%${query.search}%`),
          ilike(tasks.description, `%${query.search}%`)
        )
      );
    }

    // Query
    const [taskList, countResult] = await Promise.all([
      db.select()
        .from(tasks)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(tasks.createdAt))
        .limit(query.limit)
        .offset(query.offset),
      db.select({ count: sql<number>`count(*)` })
        .from(tasks)
        .where(conditions.length > 0 ? and(...conditions) : undefined),
    ]);

    return NextResponse.json({
      tasks: taskList,
      total: Number(countResult[0]?.count ?? 0),
      limit: query.limit,
      offset: query.offset,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid query parameters', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error listing tasks:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── POST: Create Task ───

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createTaskSchema.parse(body);

    // TODO: Get user from session
    const userId = 'system'; // Placeholder

    // Create task
    const newTask: NewTask = {
      userId: userId as any, // Will be UUID from auth
      title: data.title,
      description: data.description,
      prompt: data.prompt,
      type: data.type,
      scheduleType: data.scheduleType,
      cronExpression: data.cronExpression,
      cronTimezone: data.cronTimezone,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
      skillId: data.skillId as any,
      workflowId: data.workflowId as any,
      skillInputs: data.skillInputs,
      priority: data.priority,
      config: data.config,
      tags: data.tags,
      status: data.scheduleType === 'immediate' ? 'pending' : 'draft',
    };

    const [created] = await db.insert(tasks).values(newTask).returning();

    // If immediate, enqueue for execution
    if (data.scheduleType === 'immediate') {
      // Create execution record
      const [execution] = await db.insert(taskExecutions).values({
        taskId: created.id,
        status: 'pending',
      }).returning();

      // Enqueue
      await enqueueTask(
        created.id,
        execution.id,
        created.prompt,
        {
          sessionMode: data.config?.sessionMode || 'isolated',
          modelOverride: data.config?.modelOverride,
          deliveryChannel: data.config?.deliveryChannel,
          deliveryTarget: data.config?.deliveryTarget,
        }
      );
    }

    return NextResponse.json({ task: created }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error creating task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
