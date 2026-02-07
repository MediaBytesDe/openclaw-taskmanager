'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function WorkflowsPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">← Back</Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Workflows</h1>
              <p className="text-muted-foreground">Multi-step automated processes</p>
            </div>
          </div>
          <Link href="/workflows/new">
            <Button>+ New Workflow</Button>
          </Link>
        </div>

        {/* Coming Soon */}
        <Card className="mb-8">
          <CardContent className="py-16 text-center">
            <div className="text-6xl mb-4">⚡</div>
            <h2 className="text-xl font-bold mb-2">Workflows Coming Soon</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Chain multiple skills together into automated workflows. 
              Define conditions, branching logic, and error handling.
            </p>
          </CardContent>
        </Card>

        {/* Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="opacity-60">
            <CardHeader>
              <div className="flex justify-between">
                <div>
                  <CardTitle>Lead Qualification Pipeline</CardTitle>
                  <CardDescription>Research → Score → Notify</CardDescription>
                </div>
                <Badge variant="secondary">3 steps</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  🔍 Research
                </div>
                <span>→</span>
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  📊 Score
                </div>
                <span>→</span>
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  📱 Notify
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-60">
            <CardHeader>
              <div className="flex justify-between">
                <div>
                  <CardTitle>Daily Report Automation</CardTitle>
                  <CardDescription>Collect → Analyze → Send</CardDescription>
                </div>
                <Badge variant="secondary">3 steps</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  📥 Collect
                </div>
                <span>→</span>
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  🧠 Analyze
                </div>
                <span>→</span>
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded">
                  ✉️ Send
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What are Workflows?</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <p>Workflows chain multiple skills together into automated processes:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><strong>Sequential Steps:</strong> Run skills in order, passing data between them</li>
              <li><strong>Conditional Logic:</strong> Branch based on previous step results</li>
              <li><strong>Error Handling:</strong> Define what happens when a step fails</li>
              <li><strong>Parallel Execution:</strong> Run independent steps simultaneously</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
