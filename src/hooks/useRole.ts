import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type UserRole = "admin" | "manager" | "employee" | null;

export function useRole() {
  const query = useQuery({
    queryKey: ["user-role"],
    queryFn: async () => {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const userId = userData?.user?.id;
      if (!userId) return null;

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      return (data?.role as UserRole) || "employee";
    },
  });

  return {
    role: query.data ?? null,
    isLoading: query.isLoading,
    isAdmin: query.data === "admin",
    isManager: query.data === "manager",
    isEmployee: query.data === "employee",
  };
}
