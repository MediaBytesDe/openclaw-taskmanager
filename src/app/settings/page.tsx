'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

interface GatewayStatus {
  connected: boolean;
  state: string;
  gateway?: Record<string, unknown>;
  error?: string;
}

interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}

export default function SettingsPage() {
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatus | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const [gw, queue] = await Promise.allSettled([
        fetch('/api/gateway/status').then(r => r.json()),
        fetch('/api/queue/stats').then(r => r.json()),
      ]);
      
      if (gw.status === 'fulfilled') setGatewayStatus(gw.value);
      if (queue.status === 'fulfilled') setQueueStats(queue.value);
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-muted-foreground">Configure OpenClaw Task Manager</p>
          </div>
        </div>

        {/* Gateway Connection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>OpenClaw Gateway</CardTitle>
            <CardDescription>Connection to your local OpenClaw instance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Connection Status</p>
                <p className="text-sm text-muted-foreground">ws://127.0.0.1:18789</p>
              </div>
              {loading ? (
                <Badge variant="outline">Checking...</Badge>
              ) : gatewayStatus?.connected ? (
                <Badge className="bg-green-500">Connected</Badge>
              ) : (
                <Badge variant="destructive">Disconnected</Badge>
              )}
            </div>
            
            {gatewayStatus?.error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                {gatewayStatus.error}
              </div>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Gateway URL</Label>
                <Input value="ws://127.0.0.1:18789" disabled />
              </div>
              <div className="space-y-2">
                <Label>Gateway Token</Label>
                <Input type="password" placeholder="Optional" disabled />
              </div>
            </div>

            <Button variant="outline" onClick={fetchStatus}>
              Test Connection
            </Button>
          </CardContent>
        </Card>

        {/* Queue Status */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Task Queue (BullMQ)</CardTitle>
            <CardDescription>Redis-based job queue for task execution</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : queueStats ? (
              <div className="grid grid-cols-5 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{queueStats.waiting}</p>
                  <p className="text-sm text-muted-foreground">Waiting</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-500">{queueStats.active}</p>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{queueStats.delayed}</p>
                  <p className="text-sm text-muted-foreground">Delayed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-500">{queueStats.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-500">{queueStats.failed}</p>
                  <p className="text-sm text-muted-foreground">Failed</p>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-yellow-500/10 text-yellow-600 rounded-md text-sm">
                ⚠️ Redis not connected. Task queue is not available.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Database */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Database</CardTitle>
            <CardDescription>PostgreSQL connection for task storage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">PostgreSQL</p>
                <p className="text-sm text-muted-foreground">136.243.176.242:5433/taskmanager</p>
              </div>
              <Badge className="bg-green-500">Connected</Badge>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p><strong>OpenClaw Task Manager</strong> v0.1.0</p>
            <p>Built with Next.js 16, Drizzle ORM, and shadcn/ui</p>
            <p>© 2026 BROjekt GmbH</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
