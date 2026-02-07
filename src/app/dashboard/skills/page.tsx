import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Sparkles } from "lucide-react";
import Link from "next/link";

export default function SkillsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Skills</h1>
          <p className="text-muted-foreground">Definiere eigene Fähigkeiten und Prompt-Templates</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/skills/templates">Vorlagen</Link>
          </Button>
          <Button asChild>
            <Link href="/skills/new">
              <Plus className="mr-2 h-4 w-4" />
              Neuer Skill
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Sparkles className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Keine Skills vorhanden</h3>
          <p className="text-muted-foreground text-center max-w-sm mb-4">
            Skills sind wiederverwendbare Prompt-Templates mit Eingabefeldern. 
            Erstelle deinen ersten Skill oder wähle aus unseren Vorlagen.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/skills/templates">Vorlagen ansehen</Link>
            </Button>
            <Button asChild>
              <Link href="/skills/new">
                <Plus className="mr-2 h-4 w-4" />
                Skill erstellen
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
