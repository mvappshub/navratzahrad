import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

type AdminUser = {
  id: string;
  email: string;
  role: "admin" | "manager" | "employee";
};

const roles: AdminUser["role"][] = ["admin", "manager", "employee"];

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_get_users");
      if (error) throw error;
      return (data || []) as AdminUser[];
    },
  });

  const updateRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AdminUser["role"] }) => {
      const { error } = await supabase.rpc("admin_set_user_role", {
        target_user: userId,
        target_role: role,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "Role aktualizována" });
    },
    onError: (error) => {
      toast({
        title: "Chyba při změně role",
        description: error instanceof Error ? error.message : "Nepodařilo se uložit roli",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Admin Panel</h1>
        <p className="text-sm text-muted-foreground">Správa uživatelských rolí (admin/manager/employee)</p>
      </div>

      <Card className="p-4">
        {usersQuery.isLoading && <p className="text-sm text-muted-foreground">Načítám uživatele…</p>}
        {usersQuery.error && (
          <p className="text-sm text-destructive">
            Nepodařilo se načíst uživatele: {usersQuery.error instanceof Error ? usersQuery.error.message : "Chyba"}
          </p>
        )}

        {usersQuery.data && (
          <div className="space-y-3">
            {usersQuery.data.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0">
                <div className="flex flex-col">
                  <span className="font-medium text-foreground">{user.email || "Bez emailu"}</span>
                  <span className="text-xs text-muted-foreground">{user.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={user.role}
                    onValueChange={(val) => updateRole.mutate({ userId: user.id, role: val as AdminUser["role"] })}
                    disabled={updateRole.isPending}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateRole.mutate({ userId: user.id, role: user.role })}
                    disabled={updateRole.isPending}
                  >
                    Uložit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
