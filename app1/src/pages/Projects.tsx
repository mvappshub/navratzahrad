import { useEffect, useMemo, useState } from "react";
import { AddProjectDialog } from "@/components/AddProjectDialog";
import { ProjectCard } from "@/components/ProjectCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRole } from "@/hooks/useRole";

const statusLabels: Record<string, string> = {
  plan: "Plán",
  active: "Aktivní",
  done: "Dokončený",
  archived: "Archiv",
};

export default function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const { role } = useRole();
  const canCreate = role === "admin" || role === "manager";

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select("*, customers(name, company)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se načíst projekty",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return projects.filter((project) => {
      const title = project.title?.toLowerCase() || "";
      const customerName = project.customers?.name?.toLowerCase() || "";
      const customerCompany = project.customers?.company?.toLowerCase() || "";
      const matchesSearch =
        title.includes(query) ||
        customerName.includes(query) ||
        customerCompany.includes(query);
      const matchesStatus = statusFilter === "all" ? true : project.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-foreground">Projekty</h1>
          <p className="text-sm text-muted-foreground">
            Kompletní seznam projektů s možností filtrování a rychlým vytvořením nového projektu.
          </p>
        </div>
        {canCreate && <AddProjectDialog onProjectAdded={fetchProjects} />}
      </div>

      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Hledat podle názvu nebo zákazníka"
          className="w-full h-11 md:h-10 text-base md:text-sm"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full h-11 md:h-10 text-base md:text-sm">
            <SelectValue placeholder="Filtrovat podle stavu" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-base md:text-sm min-h-touch">Všechny stavy</SelectItem>
            {Object.entries(statusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value} className="text-base md:text-sm min-h-touch">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {!loading && filteredProjects.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-8 md:p-6 text-center text-muted-foreground">
          Žádné projekty neodpovídají zadaným filtrům.
        </div>
      )}

      {loading && (
        <div className="text-sm text-muted-foreground">Načítání projektů...</div>
      )}
    </div>
  );
}
