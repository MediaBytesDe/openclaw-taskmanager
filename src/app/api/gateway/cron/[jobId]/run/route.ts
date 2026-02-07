import { NextRequest, NextResponse } from 'next/server';
import { getGatewayClient } from '@/lib/openclaw/gateway-client';

// ─── POST: Run Cron Job Now ───

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;

    const gateway = getGatewayClient();
    
    if (gateway.getState() !== 'connected') {
      await gateway.connect();
    }

    await gateway.cronRun(jobId);

    return NextResponse.json({ 
      success: true, 
      message: `Cron job ${jobId} triggered` 
    });
  } catch (error) {
    console.error('[API] Error running cron job:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to run cron job',
    }, { status: 500 });
  }
}
