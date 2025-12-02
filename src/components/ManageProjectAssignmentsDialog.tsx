import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmployeeAssignments } from "@/hooks/useProjectAssignments";
import { useToast } from "@/hooks/use-toast";

type ProjectOption = {
  id: string;
  title: string;
  status: string;
  customers: {
    name: string | null;
  } | null;
};

interface ManageProjectAssignmentsDialogProps {
  employeeId: string | null;
  employeeName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManageProjectAssignmentsDialog({
  employeeId,
  employeeName,
  open,
  onOpenChange
}: ManageProjectAssignmentsDialogProps) {
  const [search, setSearch] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: projects = [], isLoading: projectsLoading } = useQuery<ProjectOption[]>({
    queryKey: ["all-projects"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("id, title, status, customers(name)")
        .order("title");

      if (error) throw error;
      return data as ProjectOption[];
    }
  });

  const {
    data: assignments,
    isLoading: assignmentsLoading
  } = useEmployeeAssignments(open ? employeeId ?? "" : "");
  const assignmentsList = useMemo(() => assignments ?? [], [assignments]);

  useEffect(() => {
    if (open) {
      const currentIds = assignmentsList
        .map((assignment) => assignment.project?.id)
        .filter((id): id is string => Boolean(id));
      setSelectedProjects(new Set(currentIds));
    } else {
      setSearch("");
      setSelectedProjects(new Set());
    }
  }, [open, assignmentsList]);

  const assignmentsByProject = useMemo(() => {
    const map = new Map<string, { assignmentId: string; projectId: string }>();
    assignmentsList.forEach((assignment) => {
      if (assignment.project?.id) {
        map.set(assignment.project.id, { assignmentId: assignment.id, projectId: assignment.project_id });
      }
    });
    return map;
  }, [assignmentsList]);

  const filteredProjects = useMemo(() => {
    if (!search) return projects;
    const term = search.toLowerCase();
    return projects.filter((project) => {
      const titleMatch = project.title?.toLowerCase().includes(term);
      const customerMatch = project.customers?.name?.toLowerCase().includes(term);
      return titleMatch || customerMatch;
    });
  }, [projects, search]);

  const selectedCount = selectedProjects.size;
  const totalCount = projects.length;

  const toggleProject = (projectId: string) => {
    setSelectedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  };

  const refreshSchemaCache = async () => {
    try {
      await supabase.rpc("refresh_schema_cache");
    } catch (error) {
      try {
        await supabase.rpc("pg_notify", { channel: "pgrst", payload: "reload schema" });
      } catch (notifyError) {
        console.error("Failed to refresh schema cache", notifyError);
      }
      console.error("Schema cache refresh failed", error);
    }
  };

  const insertAssignmentWithRetry = async (projectId: string) => {
    let retried = false;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { error } = await supabase.from("project_assignments").insert({
        project_id: projectId,
        employee_id: employeeId
      });
      if (!error) return;
      if ((error as any).code === "23505") return;
      if (!retried && (error as any).code === "PGRST205") {
        retried = true;
        await refreshSchemaCache();
        continue;
      }
      throw error;
    }
  };

  const deleteAssignmentWithRetry = async (assignmentId: string) => {
    let retried = false;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { error } = await supabase.from("project_assignments").delete().eq("id", assignmentId);
      if (!error) return;
      if (!retried && (error as any).code === "PGRST205") {
        retried = true;
        await refreshSchemaCache();
        continue;
      }
      throw error;
    }
  };

  const handleSave = async () => {
    if (!employeeId || saving) return;
    setSaving(true);
    try {
      const originalIds = new Set(
        assignmentsList
          .map((assignment) => assignment.project?.id)
          .filter((id): id is string => Boolean(id))
      );

      const selectedIds = Array.from(selectedProjects);
      const toAdd = selectedIds.filter((id) => !originalIds.has(id));
      const toRemove = Array.from(originalIds).filter((id) => !selectedProjects.has(id));

      if (toAdd.length === 0 && toRemove.length === 0) {
        onOpenChange(false);
        return;
      }

      if (toAdd.length > 0) {
        await Promise.all(
          toAdd.map(async (projectId) => {
            await insertAssignmentWithRetry(projectId);
          })
        );
      }

      if (toRemove.length > 0) {
        await Promise.all(
          toRemove.map(async (projectId) => {
            const assignment = assignmentsByProject.get(projectId);
            if (!assignment) return;
            await deleteAssignmentWithRetry(assignment.assignmentId);
          })
        );
      }

      await queryClient.invalidateQueries({ queryKey: ["employee-assignments", employeeId] });
      await queryClient.invalidateQueries({ queryKey: ["employee-projects"] });
      const affectedProjects = new Set([...toAdd, ...toRemove]);
      affectedProjects.forEach((projectId) => {
        queryClient.invalidateQueries({ queryKey: ["project_assignments", projectId] });
      });

      toast({
        title: "Přiřazení uložena",
        description: `Aktualizováno: +${toAdd.length}, -${toRemove.length}`
      });
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error updating assignments:", error);
      toast({
        title: "Nepodařilo se uložit změny",
        description: error?.message || "Zkuste to prosím znovu.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const loadingState = projectsLoading || assignmentsLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Spravovat projekty – {employeeName}</DialogTitle>
          <DialogDescription>
            Vyberte projekty, ke kterým má mít zaměstnanec přístup. Aktuálně přiřazeno {selectedCount} z{" "}
            {totalCount} projektů.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Hledat podle názvu nebo zákazníka..."
            className="h-10"
          />

          <div className="border rounded-md">
            <ScrollArea className="h-72">
              <div className="divide-y">
                {loadingState ? (
                  <div className="flex items-center justify-center py-10 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    Nebyly nalezeny žádné projekty.
                  </div>
                ) : (
                  filteredProjects.map((project) => (
                    <label
                      key={project.id}
                      className="flex w-full items-center gap-3 px-3 py-2 hover:bg-muted/40 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedProjects.has(project.id)}
                        onCheckedChange={() => toggleProject(project.id)}
                      />
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">{project.title}</p>
                        {project.customers?.name && (
                          <p className="text-xs text-muted-foreground truncate">{project.customers.name}</p>
                        )}
                      </div>
                      <Badge variant={project.status === "active" ? "default" : "outline"} className="capitalize">
                        {project.status}
                      </Badge>
                    </label>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Zrušit
          </Button>
          <Button onClick={handleSave} disabled={saving || !employeeId} className="min-w-[120px]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Uložit změny"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
