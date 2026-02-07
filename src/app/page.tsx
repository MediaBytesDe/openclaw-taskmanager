'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GatewayStatus {
  connected: boolean;
  state: string;
  gateway?: {
    version?: string;
    uptime?: number;
  };
  error?: string;
}

interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  total: number;
}

interface Task {
  id: string;
  title: string;
  status: string;
  type: string;
  createdAt: string;
}

export default function Dashboard() {
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatus | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [gatewayRes, queueRes, tasksRes] = await Promise.allSettled([
          fetch('/api/gateway/status'),
          fetch('/api/queue/stats'),
          fetch('/api/tasks?limit=5'),
        ]);

        if (gatewayRes.status === 'fulfilled') {
          setGatewayStatus(await gatewayRes.value.json());
        }
        if (queueRes.status === 'fulfilled') {
          setQueueStats(await queueRes.value.json());
        }
        if (tasksRes.status === 'fulfilled') {
          const data = await tasksRes.value.json();
          setTasks(data.tasks || []);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">OpenClaw Task Manager</h1>
            <p className="text-muted-foreground">Manage tasks, skills, and workflows</p>
          </div>
          <Link href="/tasks/new">
            <Button>+ New Task</Button>
          </Link>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Gateway Status */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Gateway Status</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="animate-pulse h-8 bg-muted rounded" />
              ) : gatewayStatus ? (
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${gatewayStatus.connected ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-2xl font-bold capitalize">{gatewayStatus.state}</span>
                </div>
              ) : (
                <span className="text-muted-foreground">Unknown</span>
              )}
            </CardContent>
          </Card>

          {/* Queue Stats */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Queue Status</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="animate-pulse h-8 bg-muted rounded" />
              ) : queueStats ? (
                <div className="flex gap-4">
                  <div>
                    <span className="text-2xl font-bold">{queueStats.active}</span>
                    <span className="text-sm text-muted-foreground ml-1">active</span>
                  </div>
                  <div>
                    <span className="text-2xl font-bold">{queueStats.waiting}</span>
                    <span className="text-sm text-muted-foreground ml-1">waiting</span>
                  </div>
                </div>
              ) : (
                <span className="text-muted-foreground">Redis not connected</span>
              )}
            </CardContent>
          </Card>

          {/* Tasks Count */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="animate-pulse h-8 bg-muted rounded" />
              ) : (
                <span className="text-2xl font-bold">{tasks.length}</span>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
            <CardDescription>Your latest task executions</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-12 bg-muted rounded" />
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No tasks yet</p>
                <Link href="/tasks/new" className="text-primary hover:underline">
                  Create your first task
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(task.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={
                        task.status === 'completed' ? 'default' :
                        task.status === 'running' ? 'secondary' :
                        task.status === 'failed' ? 'destructive' : 'outline'
                      }>
                        {task.status}
                      </Badge>
                      <Badge variant="outline">{task.type}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Link href="/tasks">
            <Card className="hover:border-primary cursor-pointer transition-colors">
              <CardContent className="pt-6 text-center">
                <span className="text-2xl">📋</span>
                <p className="mt-2 font-medium">Tasks</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/skills">
            <Card className="hover:border-primary cursor-pointer transition-colors">
              <CardContent className="pt-6 text-center">
                <span className="text-2xl">🧠</span>
                <p className="mt-2 font-medium">Skills</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/workflows">
            <Card className="hover:border-primary cursor-pointer transition-colors">
              <CardContent className="pt-6 text-center">
                <span className="text-2xl">⚡</span>
                <p className="mt-2 font-medium">Workflows</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/settings">
            <Card className="hover:border-primary cursor-pointer transition-colors">
              <CardContent className="pt-6 text-center">
                <span className="text-2xl">⚙️</span>
                <p className="mt-2 font-medium">Settings</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
