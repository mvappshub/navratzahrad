/**
 * React Query hooks for project_assignments with employee JOIN
 * References: research/05_architecture/API_DESIGN.md (lines 126-141)
 * References: research/04_problems/P05_DATA_MODEL_EXTENSION.md
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

type ProjectAssignmentWithEmployee = Tables<"project_assignments"> & {
  employee: {
    id: string;
    name: string;
    email: string | null;
    hourly_rate: number | null;
  } | null;
};

type ProjectAssignmentWithProject = Tables<"project_assignments"> & {
  project: {
    id: string;
    title: string;
    status: string;
    customer_id: string;
    customers: { name: string } | null;
  } | null;
};

export function useProjectAssignments(projectId: string) {
  return useQuery({
    queryKey: ["project_assignments", projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_assignments")
        .select("*, employee:employees(id, name, email, hourly_rate)")
        .eq("project_id", projectId);

      if (error) throw error;
      return data as ProjectAssignmentWithEmployee[];
    },
  });
}

export function useCreateProjectAssignment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: TablesInsert<"project_assignments">) => {
      const { data, error } = await supabase
        .from("project_assignments")
        .insert(payload)
        .select("*, employee:employees(id, name, email, hourly_rate)")
        .single();

      if (error) {
        if ((error as any).code === "23505") {
          throw new Error("Tento zaměstnanec je již přiřazen k projektu.");
        }
        throw error;
      }

      return data as ProjectAssignmentWithEmployee;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project_assignments", data.project_id] });
      toast({
        title: "Zaměstnanec přiřazen",
        description: "Přiřazení bylo úspěšně vytvořeno.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Chyba při přiřazení",
        description: error.message || "Nepodařilo se přiřadit zaměstnance.",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateProjectAssignment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      updates,
    }: {
      id: string;
      projectId: string;
      updates: { role?: string };
    }) => {
      const { data, error } = await supabase
        .from("project_assignments")
        .update(updates)
        .eq("id", id)
        .select("*, employee:employees(id, name, email, hourly_rate)")
        .single();

      if (error) throw error;
      return data as ProjectAssignmentWithEmployee;
    },
    onSuccess: (data, { projectId, id }) => {
      queryClient.invalidateQueries({ queryKey: ["project_assignments", projectId] });
      toast({
        title: "Přiřazení aktualizováno",
        description: "Role byla upravena.",
      });
    },
  });
}

export function useDeleteProjectAssignment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from("project_assignments").delete().eq("id", id);
      if (error) throw error;
      return { projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project_assignments", projectId] });
      toast({
        title: "Přiřazení zrušeno",
        description: "Zaměstnanec byl odebrán z projektu.",
      });
    },
  });
}

export function useEmployeeAssignments(employeeId: string | null) {
  return useQuery({
    queryKey: ["employee-assignments", employeeId],
    enabled: !!employeeId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_assignments")
        .select(
          `
          *,
          project:projects(
            id,
            title,
            status,
            customer_id,
            customers(name)
          )
        `
        )
        .eq("employee_id", employeeId);

      if (error) throw error;
      return data as ProjectAssignmentWithProject[];
    },
  });
}
