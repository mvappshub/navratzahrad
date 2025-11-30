/**
 * React Query hooks for activities (audit log) - read only
 */

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export interface ActivityFilters {
  type?: string;
  projectId?: string;
  customerId?: string;
  employeeId?: string;
  userId?: string;
  limit?: number;
}

type ActivityWithRelations = Tables<"activities"> & {
  project?: { title?: string } | null;
  customer?: { name?: string } | null;
  employee?: { name?: string } | null;
};

export function useActivities(filters: ActivityFilters = {}) {
  return useQuery({
    queryKey: ["activities", filters],
    queryFn: async () => {
      let query = supabase
        .from("activities")
        .select("*, project:projects(title), customer:customers(name), employee:employees(name)");

      if (filters.type) query = query.eq("type", filters.type);
      if (filters.projectId) query = query.eq("project_id", filters.projectId);
      if (filters.customerId) query = query.eq("customer_id", filters.customerId);
      if (filters.employeeId) query = query.eq("employee_id", filters.employeeId);
      if (filters.userId) query = query.eq("user_id", filters.userId);

      const { data, error } = await query
        .order("created_at", { ascending: false })
        .limit(filters.limit ?? 50);

      if (error) throw error;
      return (data || []) as ActivityWithRelations[];
    },
  });
}

export function useActivity(id: string) {
  return useQuery({
    queryKey: ["activities", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activities")
        .select("*, project:projects(*), customer:customers(*), employee:employees(*)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ActivityWithRelations;
    },
    enabled: !!id,
  });
}
