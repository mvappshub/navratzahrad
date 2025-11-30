/**
 * React Query hooks for employees table
 * References: research/05_architecture/API_DESIGN.md (lines 33-89)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

/**
 * Hook: useEmployees
 * Fetches all active employees
 */
export function useEmployees() {
  return useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data as Tables<"employees">[];
    },
  });
}

/**
 * Hook: useEmployee
 * Fetches a single employee by ID
 */
export function useEmployee(id: string) {
  return useQuery({
    queryKey: ["employees", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Tables<"employees">;
    },
    enabled: !!id,
  });
}

/**
 * Hook: useCreateEmployee
 * Creates a new employee
 */
export function useCreateEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (employee: TablesInsert<"employees">) => {
      const { data, error } = await supabase
        .from("employees")
        .insert(employee)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"employees">;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast({
        title: "Zaměstnanec vytvořen",
        description: "Nový zaměstnanec byl úspěšně přidán.",
      });
    },
  });
}

/**
 * Hook: useUpdateEmployee
 * Updates an existing employee
 */
export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: TablesUpdate<"employees">;
    }) => {
      const { data, error } = await supabase
        .from("employees")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"employees">;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employees", id] });
      toast({
        title: "Zaměstnanec aktualizován",
        description: "Údaje zaměstnance byly úspěšně aktualizovány.",
      });
    },
  });
}

/**
 * Hook: useDeleteEmployee
 * Deletes an employee
 */
export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("employees").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast({
        title: "Zaměstnanec smazán",
        description: "Zaměstnanec byl úspěšně odstraněn.",
      });
    },
  });
}
