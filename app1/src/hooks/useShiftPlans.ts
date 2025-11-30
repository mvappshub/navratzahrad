/**
 * React Query hooks for shift_plans table (Phase 3)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

type ShiftPlanWithRelations = Tables<"shift_plans"> & {
  employee?: Tables<"employees">;
  project?: Tables<"projects"> | null;
};

export function useShiftPlans(employeeId?: string, date?: string) {
  return useQuery({
    queryKey: ["shift_plans", employeeId, date],
    queryFn: async () => {
      let query = supabase.from("shift_plans").select("*, employee:employees(*), project:projects(*)");

      if (employeeId) {
        query = query.eq("employee_id", employeeId);
      }

      if (date) {
        query = query.eq("date", date);
      }

      const { data, error } = await query.order("date", { ascending: false }).order("shift_start");
      if (error) throw error;
      return (data || []) as ShiftPlanWithRelations[];
    },
  });
}

export function useShiftPlan(id: string) {
  return useQuery({
    queryKey: ["shift_plans", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shift_plans")
        .select("*, employee:employees(*), project:projects(*)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ShiftPlanWithRelations;
    },
    enabled: !!id,
  });
}

export function useCreateShiftPlan() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: TablesInsert<"shift_plans">) => {
      const { data, error } = await supabase.from("shift_plans").insert(payload).select().single();
      if (error) throw error;
      return data as Tables<"shift_plans">;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shift_plans"] });
      toast({
        title: "Směna naplánována",
        description: "Nová směna byla úspěšně vytvořena.",
      });
    },
  });
}

export function useUpdateShiftPlan() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: TablesUpdate<"shift_plans"> }) => {
      const { data, error } = await supabase.from("shift_plans").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data as Tables<"shift_plans">;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["shift_plans"] });
      queryClient.invalidateQueries({ queryKey: ["shift_plans", id] });
      toast({
        title: "Směna aktualizována",
        description: "Směna byla úspěšně aktualizována.",
      });
    },
  });
}

export function useDeleteShiftPlan() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("shift_plans").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shift_plans"] });
      toast({
        title: "Směna smazána",
        description: "Směna byla úspěšně odstraněna.",
      });
    },
  });
}
