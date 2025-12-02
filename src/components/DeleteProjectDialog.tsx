import { useState } from "react";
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

interface DeleteProjectDialogProps {
  projectId: string;
  projectName: string;
  onProjectDeleted: () => void;
}

export const DeleteProjectDialog = ({
  projectId,
  projectName,
  onProjectDeleted
}: DeleteProjectDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("projects").delete().eq("id", projectId);
      if (error) throw error;
      toast({
        title: "Projekt byl smazán",
        description: "Všechny související záznamy byly odstraněny."
      });
      setOpen(false);
      onProjectDeleted();
    } catch (error) {
      console.error("Error deleting project:", error);
      toast({
        title: "Nepodařilo se smazat projekt",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="flex items-center gap-2 h-11 md:h-8 text-base md:text-xs px-4 md:px-3">
          <Trash2 className="h-4 w-4" />
          Smazat projekt
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Opravdu smazat projekt?</AlertDialogTitle>
          <AlertDialogDescription>
            Tato akce je nevratná. Projekt <span className="font-semibold text-foreground">{projectName}</span> bude
            smazán a spolu s ním také všechny propojené záznamy:
            <br />
            • Služby projektu (project_services)
            <br />
            • Nabídky (quotes)
            <br />
            • Fotografie (project_photos)
            <br />
            • Záznamy práce (work_logs)
            <br />
            • Přiřazení zaměstnanců (project_assignments)
            <br />
            • Plánované úkoly (project_schedule)
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Zrušit</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? "Mažu..." : "Smazat projekt"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
