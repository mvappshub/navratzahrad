/**
 * React Query hooks for work_logs table
 * References: research/05_architecture/API_DESIGN.md (lines 385-402)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

type WorkLogWithEmployee = Tables<"work_logs"> & {
  employee: {
    name: string;
  };
};

/**
 * Hook: useWorkLogs
 * Fetches work logs for a specific project with employee names
 */
export function useWorkLogs(projectId: string) {
  return useQuery({
    queryKey: ["work_logs", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_logs")
        .select("*, employee:employees(name)")
        .eq("project_id", projectId)
        .order("date", { ascending: false });

      if (error) throw error;
      return data as WorkLogWithEmployee[];
    },
    enabled: !!projectId,
  });
}

/**
 * Hook: useCreateWorkLog
 * Creates a new work log entry
 */
export function useCreateWorkLog() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (workLog: TablesInsert<"work_logs">) => {
      const { data, error } = await supabase
        .from("work_logs")
        .insert(workLog)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"work_logs">;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["work_logs", data.project_id] });
      toast({
        title: "Hodiny zapsány",
        description: "Pracovní záznam byl úspěšně vytvořen.",
      });
    },
  });
}

/**
 * Hook: useUpdateWorkLog
 * Updates an existing work log entry
 */
export function useUpdateWorkLog() {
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
      updates: TablesUpdate<"work_logs">;
    }) => {
      const { data, error } = await supabase
        .from("work_logs")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"work_logs">;
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["work_logs", projectId] });
      toast({
        title: "Záznam aktualizován",
        description: "Pracovní záznam byl úspěšně aktualizován.",
      });
    },
  });
}

/**
 * Hook: useDeleteWorkLog
 * Deletes a work log entry
 */
export function useDeleteWorkLog() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from("work_logs").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["work_logs", projectId] });
      toast({
        title: "Záznam smazán",
        description: "Pracovní záznam byl úspěšně odstraněn.",
      });
    },
  });
}
