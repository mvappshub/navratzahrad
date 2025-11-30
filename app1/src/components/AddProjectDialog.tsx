import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { projectSchema, ProjectFormValues } from "@/schemas/project";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/forms/Field";

interface AddProjectDialogProps {
  onProjectAdded: () => void;
}

export function AddProjectDialog({ onProjectAdded }: AddProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const { toast } = useToast();

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      customer_id: "",
      status: "plan",
      priority: "medium",
      start_date: "",
      end_date: "",
    },
  });

  useEffect(() => {
    if (open) {
      fetchCustomers();
    }
  }, [open]);

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("id, name")
        .order("name");

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const onSubmit = async (data: ProjectFormValues) => {
    setLoading(true);

    try {
      const { error } = await supabase.from("projects").insert([
        {
          name: data.name,
          description: data.description || null,
          customer_id: data.customer_id,
          status: data.status,
          priority: data.priority,
          start_date: data.start_date || null,
          end_date: data.end_date || null,
        },
      ]);

      if (error) throw error;

      toast({
        title: "Úspěch",
        description: "Projekt byl úspěšně vytvořen",
      });

      setOpen(false);
      form.reset();
      onProjectAdded();
    } catch (error) {
      console.error("Error adding project:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se vytvořit projekt",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          form.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 h-11 md:h-8 text-sm md:text-xs px-4 md:px-3">
          <Plus className="h-3 w-3" />
          Nový projekt
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-6 md:p-4">
        <DialogHeader>
          <DialogTitle className="text-sm">Vytvořit nový projekt</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:gap-3 py-6 md:py-4">
            <Field
              control={form.control}
              name="name"
              label="Název projektu"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="description"
              label="Popis"
              renderInput={(field) => (
                <Textarea {...field} className="min-h-[100px] md:min-h-[70px] text-base md:text-xs" disabled={loading} />
              )}
            />

            <Field
              control={form.control}
              name="customer_id"
              label="Zákazník"
              renderInput={(field) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="h-11 md:h-8 text-base md:text-xs">
                    <SelectValue placeholder="Vyberte zákazníka" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id} className="text-base md:text-xs min-h-touch">
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field
                control={form.control}
              name="status"
              label="Stav"
              renderInput={(field) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="h-11 md:h-8 text-base md:text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plan" className="text-base md:text-xs min-h-touch">Plán</SelectItem>
                    <SelectItem value="active" className="text-base md:text-xs min-h-touch">Aktivní</SelectItem>
                    <SelectItem value="done" className="text-base md:text-xs min-h-touch">Dokončený</SelectItem>
                    <SelectItem value="archived" className="text-base md:text-xs min-h-touch">Archiv</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />

              <Field
                control={form.control}
              name="priority"
              label="Priorita"
              renderInput={(field) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="h-11 md:h-8 text-base md:text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low" className="text-base md:text-xs min-h-touch">Nízká</SelectItem>
                    <SelectItem value="medium" className="text-base md:text-xs min-h-touch">Střední</SelectItem>
                    <SelectItem value="high" className="text-base md:text-xs min-h-touch">Vysoká</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field
                control={form.control}
              name="start_date"
              label="Datum zahájení"
              renderInput={(field) => (
                <Input type="date" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
              )}
            />

              <Field
                control={form.control}
              name="end_date"
              label="Datum dokončení"
              renderInput={(field) => (
                  <Input type="date" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
                )}
              />
            </div>

            <Button type="submit" disabled={loading} className="h-11 md:h-8 text-base md:text-xs">
              {loading ? "Ukládání..." : "Vytvořit projekt"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
