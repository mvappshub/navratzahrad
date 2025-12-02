/**
 * React Query hooks for company singleton (Phase 3)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export function useCompany() {
  return useQuery({
    queryKey: ["company"],
    queryFn: async () => {
      const { data, error } = await supabase.from("company").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data as Tables<"company"> | null;
    },
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: TablesUpdate<"company"> }) => {
      const { data, error } = await supabase.from("company").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data as Tables<"company">;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company"] });
      toast({
        title: "Firemní údaje aktualizovány",
        description: "Údaje o firmě byly úspěšně změněny.",
      });
    },
  });
}
