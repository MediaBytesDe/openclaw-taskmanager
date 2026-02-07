import { NextRequest, NextResponse } from 'next/server';
import { db, tasks, taskExecutions } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';
import { enqueueTask } from '@/lib/queue';

// ─── Schemas ───

const updateTaskSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  prompt: z.string().min(1).optional(),
  type: z.enum(['one_time', 'recurring', 'event_triggered']).optional(),
  scheduleType: z.enum(['immediate', 'scheduled', 'cron', 'webhook']).optional(),
  cronExpression: z.string().optional(),
  cronTimezone: z.string().optional(),
  scheduledAt: z.string().datetime().optional(),
  skillId: z.string().uuid().nullable().optional(),
  workflowId: z.string().uuid().nullable().optional(),
  skillInputs: z.record(z.any()).optional(),
  priority: z.number().int().min(0).max(100).optional(),
  status: z.enum(['draft', 'pending', 'running', 'completed', 'failed', 'paused', 'cancelled']).optional(),
  config: z.object({
    sessionMode: z.enum(['main', 'isolated']).optional(),
    deliveryChannel: z.string().optional(),
    deliveryTarget: z.string().optional(),
    wakeMode: z.enum(['now', 'next-heartbeat']).optional(),
    deleteAfterRun: z.boolean().optional(),
    modelOverride: z.string().optional(),
  }).optional(),
  tags: z.array(z.string()).optional(),
});

// ─── GET: Get Task ───

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const [task] = await db.select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Get recent executions
    const executions = await db.select()
      .from(taskExecutions)
      .where(eq(taskExecutions.taskId, id))
      .orderBy(desc(taskExecutions.startedAt))
      .limit(10);

    return NextResponse.json({ task, executions });
  } catch (error) {
    console.error('[API] Error getting task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── PATCH: Update Task ───

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = updateTaskSchema.parse(body);

    // Check exists
    const [existing] = await db.select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Update
    const [updated] = await db.update(tasks)
      .set({
        ...data,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();

    return NextResponse.json({ task: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error updating task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ─── DELETE: Delete Task ───

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Delete executions first (FK constraint)
    await db.delete(taskExecutions).where(eq(taskExecutions.taskId, id));
    
    // Delete task
    const [deleted] = await db.delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] Error deleting task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
