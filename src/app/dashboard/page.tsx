import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ListTodo, Sparkles, GitBranch, Activity, Clock, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Übersicht über alle Tasks und Aktivitäten</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Aktive Tasks</CardTitle>
            <ListTodo className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">0 wiederkehrend, 0 einmalig</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Skills</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Eigene Fähigkeiten</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Workflows</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Mehrstufige Abläufe</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Gateway</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-amber-600 border-amber-600">
                Nicht verbunden
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">ws://127.0.0.1:18789</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Executions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Letzte Ausführungen</CardTitle>
            <CardDescription>Kürzlich ausgeführte Tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <Clock className="h-8 w-8 mb-2" />
              <p className="text-sm">Noch keine Ausführungen</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Anstehende Tasks</CardTitle>
            <CardDescription>Geplante Aufgaben</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <ListTodo className="h-8 w-8 mb-2" />
              <p className="text-sm">Keine anstehenden Tasks</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Schnellstart</CardTitle>
          <CardDescription>Häufige Aktionen</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a href="/tasks/new" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ListTodo className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Neuer Task</p>
                <p className="text-sm text-muted-foreground">Aufgabe erstellen</p>
              </div>
            </a>

            <a href="/skills/new" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium">Neuer Skill</p>
                <p className="text-sm text-muted-foreground">Fähigkeit definieren</p>
              </div>
            </a>

            <a href="/workflows/new" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <GitBranch className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium">Neuer Workflow</p>
                <p className="text-sm text-muted-foreground">Ablauf erstellen</p>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
