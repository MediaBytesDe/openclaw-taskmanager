/**
 * BullMQ Task Queue
 * 
 * Handles asynchronous task execution with retry logic.
 * Uses Redis for persistence and distributed processing.
 */

import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { getGatewayClient } from '../openclaw/gateway-client';
import { db, tasks, taskExecutions } from '../db';
import { eq } from 'drizzle-orm';

// ─── Redis Connection ───

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// ─── Queue Definition ───

export interface TaskJobData {
  taskId: string;
  executionId: string;
  prompt: string;
  config: {
    sessionMode: 'main' | 'isolated';
    modelOverride?: string;
    deliveryChannel?: string;
    deliveryTarget?: string;
  };
}

export interface TaskJobResult {
  success: boolean;
  output?: string;
  error?: string;
  tokensUsed?: number;
  costUsd?: number;
  modelUsed?: string;
}

export const taskQueue = new Queue<TaskJobData, TaskJobResult>('task-execution', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      age: 24 * 60 * 60, // 24 hours
      count: 1000,
    },
    removeOnFail: {
      age: 7 * 24 * 60 * 60, // 7 days
    },
  },
});

// ─── Queue Events ───

export const taskQueueEvents = new QueueEvents('task-execution', {
  connection: redisConnection,
});

taskQueueEvents.on('completed', async ({ jobId, returnvalue }) => {
  console.log(`[Queue] Job ${jobId} completed:`, returnvalue);
});

taskQueueEvents.on('failed', async ({ jobId, failedReason }) => {
  console.error(`[Queue] Job ${jobId} failed:`, failedReason);
});

// ─── Worker ───

export function createTaskWorker(): Worker<TaskJobData, TaskJobResult> {
  const worker = new Worker<TaskJobData, TaskJobResult>(
    'task-execution',
    async (job: Job<TaskJobData, TaskJobResult>) => {
      const { taskId, executionId, prompt, config } = job.data;
      const startTime = Date.now();

      console.log(`[Worker] Processing task ${taskId} (execution: ${executionId})`);

      try {
        const gateway = getGatewayClient();
        
        // Ensure connected
        if (gateway.getState() !== 'connected') {
          await gateway.connect();
        }

        let result: TaskJobResult;

        if (config.sessionMode === 'main') {
          // Send to main session as system event
          await gateway.wake(prompt, 'now');
          
          result = {
            success: true,
            output: 'Task sent to main session',
          };
        } else {
          // Spawn isolated session
          const spawnResult = await gateway.sessionsSpawn({
            task: prompt,
            model: config.modelOverride,
            cleanup: 'keep',
          });

          result = {
            success: true,
            output: `Spawned session: ${spawnResult.sessionKey}`,
          };
        }

        // Update execution record
        const durationMs = Date.now() - startTime;
        await db.update(taskExecutions)
          .set({
            status: 'completed',
            completedAt: new Date(),
            durationMs,
            result,
          })
          .where(eq(taskExecutions.id, executionId));

        // Update task last run
        await db.update(tasks)
          .set({
            lastRunAt: new Date(),
            status: 'completed',
          })
          .where(eq(tasks.id, taskId));

        return result;

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        // Update execution with error
        await db.update(taskExecutions)
          .set({
            status: 'failed',
            completedAt: new Date(),
            durationMs: Date.now() - startTime,
            result: {
              success: false,
              error: errorMessage,
            },
          })
          .where(eq(taskExecutions.id, executionId));

        // Update task status
        await db.update(tasks)
          .set({
            status: 'failed',
            lastRunAt: new Date(),
          })
          .where(eq(tasks.id, taskId));

        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 5,
      limiter: {
        max: 10,
        duration: 60000, // 10 per minute
      },
    }
  );

  worker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} completed successfully`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err.message);
  });

  worker.on('error', (err) => {
    console.error('[Worker] Error:', err);
  });

  return worker;
}

// ─── Helper Functions ───

export async function enqueueTask(
  taskId: string,
  executionId: string,
  prompt: string,
  config: TaskJobData['config'],
  options?: {
    delay?: number;
    priority?: number;
  }
): Promise<Job<TaskJobData, TaskJobResult>> {
  return taskQueue.add(
    `task-${taskId}`,
    {
      taskId,
      executionId,
      prompt,
      config,
    },
    {
      delay: options?.delay,
      priority: options?.priority,
    }
  );
}

export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    taskQueue.getWaitingCount(),
    taskQueue.getActiveCount(),
    taskQueue.getCompletedCount(),
    taskQueue.getFailedCount(),
    taskQueue.getDelayedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + delayed,
  };
}

export async function cleanQueue() {
  await taskQueue.obliterate({ force: true });
}

// Export connection for cleanup
export { redisConnection };
