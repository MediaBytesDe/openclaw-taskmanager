import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Wifi, WifiOff, Cpu, Clock, Zap } from "lucide-react";

export default function MonitorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Monitor</h1>
        <p className="text-muted-foreground">Echtzeit-Überwachung des OpenClaw Gateways</p>
      </div>

      {/* Gateway Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Gateway Status</CardTitle>
            <WifiOff className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-amber-600 border-amber-600">
              Nicht verbunden
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Aktive Sessions</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Laufende Tasks</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>
      </div>

      {/* Connection Info */}
      <Card>
        <CardHeader>
          <CardTitle>Verbindung</CardTitle>
          <CardDescription>WebSocket-Verbindung zum OpenClaw Gateway</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-muted-foreground">Endpoint</span>
              <code className="bg-muted px-2 py-1 rounded text-sm">ws://127.0.0.1:18789</code>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-muted-foreground">Protokoll</span>
              <span>OpenClaw Gateway WS v3</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Rolle</span>
              <Badge>Operator</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Log */}
      <Card>
        <CardHeader>
          <CardTitle>Live Log</CardTitle>
          <CardDescription>Echtzeit-Events vom Gateway</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-950 text-slate-100 font-mono text-sm p-4 rounded-lg h-64 overflow-auto">
            <p className="text-slate-500">Warte auf Verbindung zum Gateway...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
