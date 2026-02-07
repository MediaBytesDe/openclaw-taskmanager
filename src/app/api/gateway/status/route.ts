import { NextRequest, NextResponse } from 'next/server';
import { getGatewayClient } from '@/lib/openclaw/gateway-client';

// ─── GET: Gateway Status ───

export async function GET(request: NextRequest) {
  try {
    const gateway = getGatewayClient();
    const connectionState = gateway.getState();

    // If not connected, try to connect
    if (connectionState === 'disconnected') {
      try {
        await gateway.connect();
      } catch (connError) {
        return NextResponse.json({
          connected: false,
          state: 'error',
          error: connError instanceof Error ? connError.message : 'Connection failed',
        });
      }
    }

    // Get status from gateway
    if (gateway.getState() === 'connected') {
      try {
        const status = await gateway.getStatus();
        return NextResponse.json({
          connected: true,
          state: 'connected',
          gateway: status,
        });
      } catch (statusError) {
        return NextResponse.json({
          connected: true,
          state: 'connected',
          error: 'Failed to fetch gateway status',
        });
      }
    }

    return NextResponse.json({
      connected: false,
      state: connectionState,
    });
  } catch (error) {
    console.error('[API] Error getting gateway status:', error);
    return NextResponse.json({
      connected: false,
      state: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
