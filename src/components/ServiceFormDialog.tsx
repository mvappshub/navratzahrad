import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { serviceSchema, ServiceFormValues } from "@/schemas/service";
import { useEffect } from "react";

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: any;
  onSuccess: () => void;
}

export function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  onSuccess,
}: ServiceFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name || "",
      category: service?.category || "",
      unit_price: service?.unit_price || 0,
      unit: service?.unit || "ks",
      description: service?.description || "",
    },
  });

  useEffect(() => {
    if (service && open) {
      form.reset({
        name: service.name || "",
        category: service.category || "",
        unit_price: service.unit_price || 0,
        unit: service.unit || "ks",
        description: service.description || "",
      });
    } else if (open && !service) {
      form.reset({
        name: "",
        category: "",
        unit_price: 0,
        unit: "ks",
        description: "",
      });
    }
  }, [service, open, form]);

  const onSubmit = async (data: ServiceFormValues) => {
    setLoading(true);
    try {
      if (service?.id) {
        const { error } = await supabase
          .from("services")
          .update({
            name: data.name,
            category: data.category || null,
            unit_price: data.unit_price,
            unit: data.unit,
            description: data.description || null,
          })
          .eq("id", service.id);

        if (error) throw error;
        toast({ title: "Služba aktualizována" });
      } else {
        const { error } = await supabase
          .from("services")
          .insert([{
            name: data.name,
            category: data.category || null,
            unit_price: data.unit_price,
            unit: data.unit,
            description: data.description || null,
          }]);

        if (error) throw error;
        toast({ title: "Služba vytvořena" });
      }
      
      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error("Error saving service:", error);
      toast({
        title: "Chyba při ukládání služby",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6 md:p-4">
        <DialogHeader>
          <DialogTitle className="text-sm">
            {service ? "Upravit službu" : "Nová služba"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-3">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Název *</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Kategorie</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="unit_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Cena *</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-11 md:h-8 text-base md:text-xs" step="0.01" />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
              name="unit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Jednotka *</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Popis</FormLabel>
                  <FormControl>
                    <Textarea {...field} className="text-base md:text-xs min-h-[100px] md:min-h-[70px]" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-11 md:h-8 text-base md:text-xs"
                disabled={loading}
              >
                Zrušit
              </Button>
              <Button type="submit" className="flex-1 h-11 md:h-8 text-base md:text-xs" disabled={loading}>
                {loading ? "Ukládám..." : service ? "Uložit" : "Vytvořit"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
