import { NextRequest, NextResponse } from 'next/server';
import { getGatewayClient } from '@/lib/openclaw/gateway-client';
import { z } from 'zod';

// ─── GET: List Cron Jobs ───

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeDisabled = searchParams.get('includeDisabled') === 'true';

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const jobs = await gateway.cronList(includeDisabled);

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('[API] Error listing cron jobs:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to list cron jobs',
    }, { status: 500 });
  }
}

// ─── POST: Create Cron Job ───

const createCronSchema = z.object({
  name: z.string().optional(),
  schedule: z.object({
    kind: z.enum(['at', 'every', 'cron']),
    atMs: z.number().optional(),
    everyMs: z.number().optional(),
    anchorMs: z.number().optional(),
    expr: z.string().optional(),
    tz: z.string().optional(),
  }),
  payload: z.object({
    kind: z.enum(['systemEvent', 'agentTurn']),
    text: z.string().optional(),
    message: z.string().optional(),
    model: z.string().optional(),
    thinking: z.string().optional(),
    timeoutSeconds: z.number().optional(),
    deliver: z.boolean().optional(),
    channel: z.string().optional(),
    to: z.string().optional(),
  }),
  sessionTarget: z.enum(['main', 'isolated']),
  enabled: z.boolean().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createCronSchema.parse(body);

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const job = await gateway.cronAdd(data);

    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error creating cron job:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to create cron job',
    }, { status: 500 });
  }
}
