import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEmployees } from "@/hooks/useEmployees";
import { AddEmployeeDialog } from "@/components/AddEmployeeDialog";
import { EditEmployeeDialog } from "@/components/EditEmployeeDialog";
import { DeleteEmployeeDialog } from "@/components/DeleteEmployeeDialog";
import { Loader2, Pencil, Trash2, UserCheck, UserX, FolderKanban } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ManageProjectAssignmentsDialog } from "@/components/ManageProjectAssignmentsDialog";

export default function Employees() {
  const { data: employees, isLoading, error } = useEmployees();
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteName, setDeleteName] = useState("");
  const [deleteHasAccount, setDeleteHasAccount] = useState(false);
  const [manageProjectsId, setManageProjectsId] = useState<string | null>(null);
  const [manageProjectsName, setManageProjectsName] = useState("");

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-destructive bg-destructive/10 rounded-md">
        Chyba při načítání zaměstnanců: {error instanceof Error ? error.message : "Neznámá chyba"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground">Zaměstnanci</h1>
          <p className="text-sm text-muted-foreground">
            Správa zaměstnanců a jejich přístupů.
          </p>
        </div>
        <AddEmployeeDialog onEmployeeAdded={() => { }} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {employees?.map((employee) => (
          <Card key={employee.id} className="p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-lg">{employee.name}</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {employee.email && <div>{employee.email}</div>}
                    {employee.phone && <div>{employee.phone}</div>}
                  </div>
                </div>
                {employee.user_id ? (
                  <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 gap-1">
                    <UserCheck className="h-3 w-3" />
                    Má přístup
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground gap-1">
                    <UserX className="h-3 w-3" />
                    Bez přístupu
                  </Badge>
                )}
              </div>

              {employee.hourly_rate && (
                <div className="text-sm font-medium">
                  Sazba: {employee.hourly_rate} Kč/h
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              {employee.user_id && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10"
                  onClick={() => {
                    setManageProjectsId(employee.id);
                    setManageProjectsName(employee.name);
                  }}
                >
                  <FolderKanban className="h-4 w-4 mr-2" />
                  Projekty
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditId(employee.id)}
                className="h-8 px-2"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Upravit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDeleteId(employee.id);
                  setDeleteName(employee.name);
                  setDeleteHasAccount(!!employee.user_id);
                }}
                className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Smazat
              </Button>
            </div>
          </Card>
        ))}

        {employees?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            Zatím nebyli přidáni žádní zaměstnanci.
          </div>
        )}
      </div>

      <EditEmployeeDialog
        employeeId={editId}
        open={!!editId}
        onOpenChange={(open) => !open && setEditId(null)}
      />

      <DeleteEmployeeDialog
        employeeId={deleteId}
        employeeName={deleteName}
        hasUserAccount={deleteHasAccount}
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      />

      <ManageProjectAssignmentsDialog
        employeeId={manageProjectsId}
        employeeName={manageProjectsName}
        open={!!manageProjectsId}
        onOpenChange={(open) => {
          if (!open) {
            setManageProjectsId(null);
            setManageProjectsName("");
          }
        }}
      />
    </div>
  );
}
