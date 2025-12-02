import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type EmployeeProject = {
  id: string;
  title: string;
  customers: {
    name: string | null;
  } | null;
};

export function useEmployeeProjects() {
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [employeeKey, setEmployeeKey] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<Error | null>(null);
  const [lookupDone, setLookupDone] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadEmployee = async () => {
      try {
        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          if (isMounted) {
            setEmployeeId(null);
            setEmployeeKey("guest");
          }
          return;
        }

        const { data: employee, error: employeeError } = await supabase
          .from("employees")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (employeeError) throw employeeError;
        if (isMounted) {
          setEmployeeId(employee?.id ?? null);
          setEmployeeKey(employee?.id ?? "guest");
        }
      } catch (error) {
        if (isMounted) {
          setLookupError(error as Error);
          setEmployeeId(null);
          setEmployeeKey("error");
        }
      } finally {
        if (isMounted) {
          setLookupDone(true);
        }
      }
    };

    loadEmployee();

    return () => {
      isMounted = false;
    };
  }, []);

  return useQuery<EmployeeProject[]>({
    queryKey: ["employee-projects", employeeKey],
    enabled: lookupDone && employeeKey !== null,
    queryFn: async () => {
      if (lookupError) {
        throw lookupError;
      }

      if (!employeeId) {
        return [];
      }

      const { data, error } = await supabase
        .from("projects")
        .select("id, title, status, customers(name), project_assignments!inner(employee_id)")
        .eq("status", "active")
        .eq("project_assignments.employee_id", employeeId)
        .order("title");

      if (error) throw error;

      return (
        data?.map((project) => ({
          id: project.id,
          title: project.title,
          customers: project.customers ?? null
        })) ?? []
      );
    }
  });
}

