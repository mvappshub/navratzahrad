import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteEmployee } from "@/hooks/useEmployees";

interface DeleteEmployeeDialogProps {
    employeeId: string | null;
    employeeName: string;
    hasUserAccount: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function DeleteEmployeeDialog({
    employeeId,
    employeeName,
    hasUserAccount,
    open,
    onOpenChange,
}: DeleteEmployeeDialogProps) {
    const deleteEmployee = useDeleteEmployee();

    const handleDelete = async () => {
        if (employeeId) {
            await deleteEmployee.mutateAsync(employeeId);
            onOpenChange(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Smazat zaměstnance?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Opravdu chcete smazat zaměstnance <strong>{employeeName}</strong>?
                        Tato akce je nevratná.
                    </AlertDialogDescription>
                    {hasUserAccount && (
                        <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm font-medium">
                            Pozor: Tento zaměstnanec má propojený uživatelský účet.
                            Smazáním zaměstnance se NESMAŽE uživatelský účet.
                            Účet zůstane v systému a bude možné ho spravovat v Admin panelu.
                        </div>
                    )}
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Zrušit</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={deleteEmployee.isPending}
                    >
                        {deleteEmployee.isPending ? "Mazání..." : "Smazat"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
