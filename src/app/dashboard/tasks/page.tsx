import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, ListTodo } from "lucide-react";
import Link from "next/link";

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">Verwalte deine Aufgaben</p>
        </div>
        <Button asChild>
          <Link href="/tasks/new">
            <Plus className="mr-2 h-4 w-4" />
            Neuer Task
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ListTodo className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Keine Tasks vorhanden</h3>
          <p className="text-muted-foreground text-center max-w-sm mb-4">
            Erstelle deinen ersten Task um Aufgaben automatisch oder zeitgesteuert auszuführen.
          </p>
          <Button asChild>
            <Link href="/tasks/new">
              <Plus className="mr-2 h-4 w-4" />
              Ersten Task erstellen
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
