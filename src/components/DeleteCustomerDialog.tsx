import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface DeleteCustomerDialogProps {
  customerId: string;
  customerName: string;
  onCustomerDeleted: () => void;
}

export const DeleteCustomerDialog = ({
  customerId,
  customerName,
  onCustomerDeleted
}: DeleteCustomerDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [projectCount, setProjectCount] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      checkProjects();
    } else {
      setProjectCount(null);
      setChecking(false);
      setCheckError(false);
    }
  }, [open]);

  const checkProjects = async () => {
    setChecking(true);
    try {
      const { count, error } = await supabase
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("customer_id", customerId);

      if (error) throw error;
      setProjectCount(count ?? 0);
      setCheckError(false);
    } catch (error) {
      console.error("Error checking customer projects:", error);
      toast({
        title: "Nepodařilo se ověřit projekty zákazníka",
        variant: "destructive"
      });
      setProjectCount(null);
      setCheckError(true);
    } finally {
      setChecking(false);
    }
  };

  const handleDelete = async () => {
    if (!customerId) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("customers").delete().eq("id", customerId);
      if (error) throw error;
      toast({
        title: "Zákazník byl smazán",
        description: "Všechny adresy a kontaktní údaje byly odstraněny."
      });
      setOpen(false);
      onCustomerDeleted();
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast({
        title: "Nepodařilo se smazat zákazníka",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const hasProjects = projectCount !== null && projectCount > 0;
  const blockDeletion = hasProjects || checkError || checking;

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="flex items-center gap-2 h-11 md:h-8 text-sm md:text-xs px-4 md:px-2">
          <Trash2 className="h-4 w-4" />
          Smazat zákazníka
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Smazat zákazníka?</AlertDialogTitle>
          {checking ? (
            <AlertDialogDescription>Kontroluji, zda má zákazník přiřazené projekty...</AlertDialogDescription>
          ) : checkError ? (
            <AlertDialogDescription>
              Nelze ověřit projekty zákazníka. Mazání je dočasně blokováno, zkuste to prosím později.
            </AlertDialogDescription>
          ) : hasProjects ? (
            <AlertDialogDescription>
              Zákazník <span className="font-semibold text-foreground">{customerName}</span> má{" "}
              {projectCount} aktivních projektů. Nejdříve je nutné projekty smazat nebo přiřadit jinému
              zákazníkovi. Smazání nyní není možné.
            </AlertDialogDescription>
          ) : (
            <AlertDialogDescription>
              Tato akce je nevratná. Zákazník <span className="font-semibold text-foreground">{customerName}</span>{" "}
              bude smazán včetně všech jeho adres (customer_addresses) a uložených kontaktů.
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Zrušit</AlertDialogCancel>
          {!blockDeletion && (
            <AlertDialogAction
              onClick={handleDelete}
              disabled={loading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? "Mažu..." : "Smazat zákazníka"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

