import { NextRequest, NextResponse } from 'next/server';
import { getGatewayClient } from '@/lib/openclaw/gateway-client';
import { z } from 'zod';

const querySchema = z.object({
  kinds: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  messageLimit: z.coerce.number().int().min(0).max(50).default(5),
  activeMinutes: z.coerce.number().int().min(0).optional(),
});

// ─── GET: List Sessions ───

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const sessions = await gateway.sessionsList({
      kinds: query.kinds?.split(','),
      limit: query.limit,
      messageLimit: query.messageLimit,
      activeMinutes: query.activeMinutes,
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('[API] Error listing sessions:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to list sessions',
    }, { status: 500 });
  }
}

// ─── POST: Spawn Session ───

const spawnSchema = z.object({
  task: z.string().min(1),
  label: z.string().optional(),
  agentId: z.string().optional(),
  model: z.string().optional(),
  thinking: z.string().optional(),
  runTimeoutSeconds: z.number().int().optional(),
  cleanup: z.enum(['delete', 'keep']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = spawnSchema.parse(body);

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    const result = await gateway.sessionsSpawn(data);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Error spawning session:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to spawn session',
    }, { status: 500 });
  }
}
