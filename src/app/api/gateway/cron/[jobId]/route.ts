import { NextRequest, NextResponse } from 'next/server';
import { getGatewayClient } from '@/lib/openclaw/gateway-client';
import { z } from 'zod';

// ─── GET: Get Cron Job Runs ───

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const runs = await gateway.cronRuns(jobId);

    return NextResponse.json({ jobId, runs });
  } catch (error) {
    console.error('[API] Error getting cron runs:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to get cron runs',
    }, { status: 500 });
  }
}

// ─── PATCH: Update Cron Job ───

const updateCronSchema = z.object({
  name: z.string().optional(),
  schedule: z.object({
    kind: z.enum(['at', 'every', 'cron']).optional(),
    atMs: z.number().optional(),
    everyMs: z.number().optional(),
    anchorMs: z.number().optional(),
    expr: z.string().optional(),
    tz: z.string().optional(),
  }).optional(),
  payload: z.object({
    kind: z.enum(['systemEvent', 'agentTurn']).optional(),
    text: z.string().optional(),
    message: z.string().optional(),
    model: z.string().optional(),
    thinking: z.string().optional(),
    timeoutSeconds: z.number().optional(),
    deliver: z.boolean().optional(),
    channel: z.string().optional(),
    to: z.string().optional(),
  }).optional(),
  enabled: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;
    const body = await request.json();
    const data = updateCronSchema.parse(body);

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const job = await gateway.cronUpdate(jobId, data);

    return NextResponse.json({ job });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error updating cron job:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to update cron job',
    }, { status: 500 });
  }
}

// ─── DELETE: Remove Cron Job ───

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    await gateway.cronRemove(jobId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] Error removing cron job:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to remove cron job',
    }, { status: 500 });
  }
}
