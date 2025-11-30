/**
 * React Query hooks for customer_addresses
 * References: research/05_architecture/API_DESIGN.md (lines 270-287)
 * References: research/04_problems/P05_DATA_MODEL_EXTENSION.md
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

export function useCustomerAddresses(customerId: string) {
  return useQuery({
    queryKey: ["customer_addresses", customerId],
    enabled: !!customerId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_addresses")
        .select("*")
        .eq("customer_id", customerId)
        .order("is_primary", { ascending: false });

      if (error) throw error;
      return data as Tables<"customer_addresses">[];
    },
  });
}

export function useCreateCustomerAddress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (address: TablesInsert<"customer_addresses">) => {
      const { data, error } = await supabase
        .from("customer_addresses")
        .insert(address)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"customer_addresses">;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["customer_addresses", data.customer_id] });
      toast({
        title: "Adresa vytvořena",
        description: "Nová adresa byla úspěšně přidána.",
      });
    },
  });
}

export function useUpdateCustomerAddress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      customerId,
      updates,
    }: {
      id: string;
      customerId: string;
      updates: TablesUpdate<"customer_addresses">;
    }) => {
      const { data, error } = await supabase
        .from("customer_addresses")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<"customer_addresses">;
    },
    onSuccess: (_, { customerId, id }) => {
      queryClient.invalidateQueries({ queryKey: ["customer_addresses", customerId] });
      toast({
        title: "Adresa aktualizována",
        description: "Adresa byla úspěšně upravena.",
      });
    },
  });
}

export function useDeleteCustomerAddress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, customerId }: { id: string; customerId: string }) => {
      const { error } = await supabase.from("customer_addresses").delete().eq("id", id);
      if (error) throw error;
      return { id, customerId };
    },
    onSuccess: ({ customerId }) => {
      queryClient.invalidateQueries({ queryKey: ["customer_addresses", customerId] });
      toast({
        title: "Adresa smazána",
        description: "Adresa byla odstraněna.",
      });
    },
  });
}
