import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerSchema, CustomerFormValues } from "@/schemas/customer";
import { Field } from "@/components/forms/Field";
import { Textarea } from "@/components/ui/textarea";

interface AddCustomerDialogProps {
  onCustomerAdded: () => void;
}

export function AddCustomerDialog({ onCustomerAdded }: AddCustomerDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      ico: "",
      dic: "",
      note: "",
      address: "",
    },
  });

  const onSubmit = async (data: CustomerFormValues) => {
    setLoading(true);

    try {
      const { error } = await supabase.from("customers").insert([
        {
          name: data.name,
          company: data.company || null,
          email: data.email || null,
          phone: data.phone || null,
          ico: data.ico || null,
          dic: data.dic || null,
          note: data.note || null,
          address: data.address || null,
        },
      ]);

      if (error) throw error;

      toast({
        title: "Úspěch",
        description: "Zákazník byl úspěšně vytvořen",
      });

      setOpen(false);
      form.reset();
      onCustomerAdded();
    } catch (error) {
      console.error("Error adding customer:", error);
      toast({
        title: "Chyba",
        description: "Nepodařilo se vytvořit zákazníka",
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
          Nový zákazník
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] p-6 md:p-4">
        <DialogHeader>
          <DialogTitle className="text-sm">Přidat nového zákazníka</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:gap-3 py-6 md:py-4">
            <Field
              control={form.control}
              name="name"
              label="Jméno"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="company"
              label="Společnost"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="email"
              label="Email"
              renderInput={(field) => (
                <Input type="email" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
              )}
            />

            <Field
              control={form.control}
              name="phone"
              label="Telefon"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="ico"
              label="IČO"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="dic"
              label="DIČ"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="address"
              label="Adresa"
              renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
            />

            <Field
              control={form.control}
              name="note"
              label="Poznámka"
              renderInput={(field) => (
                <Textarea {...field} className="min-h-[100px] md:min-h-[70px] text-base md:text-xs" disabled={loading} />
              )}
            />

            <Button type="submit" disabled={loading} className="h-11 md:h-8 text-base md:text-xs">
              {loading ? "Ukládání..." : "Uložit"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
