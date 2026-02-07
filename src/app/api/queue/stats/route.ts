import { NextResponse } from 'next/server';
import { getQueueStats } from '@/lib/queue';

// ─── GET: Queue Stats ───

export async function GET() {
  try {
    const stats = await getQueueStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('[API] Error getting queue stats:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to get queue stats',
    }, { status: 500 });
  }
}
