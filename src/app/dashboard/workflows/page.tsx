import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, GitBranch } from "lucide-react";
import Link from "next/link";

export default function WorkflowsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workflows</h1>
          <p className="text-muted-foreground">Verkette Skills zu mehrstufigen Abläufen</p>
        </div>
        <Button asChild>
          <Link href="/workflows/new">
            <Plus className="mr-2 h-4 w-4" />
            Neuer Workflow
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Keine Workflows vorhanden</h3>
          <p className="text-muted-foreground text-center max-w-sm mb-4">
            Workflows verknüpfen mehrere Skills zu automatisierten Abläufen.
            Der Output eines Schritts kann als Input für den nächsten dienen.
          </p>
          <Button asChild>
            <Link href="/workflows/new">
              <Plus className="mr-2 h-4 w-4" />
              Workflow erstellen
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
