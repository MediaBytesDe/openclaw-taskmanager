import { NextRequest, NextResponse } from 'next/server';
import { db, tasks, taskExecutions } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { enqueueTask } from '@/lib/queue';

// ─── POST: Run Task ───

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get task
    const [task] = await db.select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Check if already running
    if (task.status === 'running') {
      return NextResponse.json({ error: 'Task is already running' }, { status: 409 });
    }

    // Create execution record
    const [execution] = await db.insert(taskExecutions).values({
      taskId: task.id,
      status: 'pending',
    }).returning();

    // Update task status
    await db.update(tasks)
      .set({ status: 'pending', updatedAt: new Date() })
      .where(eq(tasks.id, id));

    // Enqueue
    const config = task.config as any || {};
    await enqueueTask(
      task.id,
      execution.id,
      task.prompt,
      {
        sessionMode: config.sessionMode || 'isolated',
        modelOverride: config.modelOverride,
        deliveryChannel: config.deliveryChannel,
        deliveryTarget: config.deliveryTarget,
      }
    );

    return NextResponse.json({ 
      success: true, 
      executionId: execution.id,
      message: 'Task queued for execution' 
    });
  } catch (error) {
    console.error('[API] Error running task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
