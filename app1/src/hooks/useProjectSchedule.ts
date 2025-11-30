/**
 * React Query hooks for project_schedule
 * References: research/05_architecture/API_DESIGN.md (lines 193-206)
 * References: research/04_problems/P05_DATA_MODEL_EXTENSION.md
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export function useProjectSchedule(projectId: string) {
  return useQuery({
    queryKey: ["project_schedule", projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_schedule")
        .select("*")
        .eq("project_id", projectId)
        .order("scheduled_date", { ascending: true });

      if (error) throw error;
      return data as Tables<"project_schedule">[];
    },
  });
}

export function useCreateScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: TablesInsert<"project_schedule">) => {
      const { data, error } = await supabase
        .from("project_schedule")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"project_schedule">;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project_schedule", data.project_id] });
      toast({
        title: "Termín naplánován",
        description: "Nový termín byl přidán do harmonogramu.",
      });
    },
  });
}

export function useUpdateScheduleItem() {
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
      updates: TablesUpdate<"project_schedule">;
    }) => {
      const updatesWithCompletion =
        updates.is_completed === true && !updates.completed_at
          ? { ...updates, completed_at: new Date().toISOString() }
          : updates;

      const { data, error } = await supabase
        .from("project_schedule")
        .update(updatesWithCompletion)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"project_schedule">;
    },
    onSuccess: (data, { projectId, id }) => {
      queryClient.invalidateQueries({ queryKey: ["project_schedule", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project_schedule", id] });
      toast({
        title: "Termín aktualizován",
        description: "Záznam v harmonogramu byl upraven.",
      });
    },
  });
}

export function useDeleteScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase.from("project_schedule").delete().eq("id", id);
      if (error) throw error;
      return { projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project_schedule", projectId] });
      toast({
        title: "Termín smazán",
        description: "Záznam byl odstraněn.",
      });
    },
  });
}

export function useCompleteScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { data, error } = await supabase
        .from("project_schedule")
        .update({
          is_completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return { data, projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project_schedule", projectId] });
      toast({
        title: "Termín dokončen",
        description: "Termín byl označen jako dokončený.",
      });
    },
  });
}
