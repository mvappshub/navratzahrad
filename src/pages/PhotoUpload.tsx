import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MobileUploader } from "@/components/MobileUploader";
import { Leaf, LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/useLogout";
import { useEmployeeProjects } from "@/hooks/useEmployeeProjects";

interface Project {
  id: string;
  title: string;
  customers: {
    name: string | null;
  } | null;
}

export default function PhotoUpload() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const { logout, loading: logoutLoading } = useLogout();
  const { data: projects = [], isLoading } = useEmployeeProjects();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">GreenKeep</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            disabled={logoutLoading}
            className="text-muted-foreground"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Nahrát fotky</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Vyberte projekt</label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue placeholder="Zvolte projekt..." />
                </SelectTrigger>
                <SelectContent>
                  {isLoading ? (
                    <div className="p-2 flex justify-center">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : (
                    projects?.map((project: Project) => (
                      <SelectItem key={project.id} value={project.id} className="py-3">
                        <div className="flex flex-col text-left">
                          <span className="font-medium">{project.title}</span>
                          <span className="text-xs text-muted-foreground">
                            {project.customers?.name || "Bez zákazníka"}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                  {!isLoading && projects?.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      Nemáte přiřazené žádné projekty. Kontaktujte administrátora.
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedProjectId && (
              <div className="pt-4 border-t">
                <MobileUploader projectId={selectedProjectId} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

