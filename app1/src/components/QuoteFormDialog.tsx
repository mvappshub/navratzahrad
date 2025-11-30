import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const quoteSchema = z.object({
  quote_number: z.string().min(1, "Číslo nabídky je povinné"),
  valid_until: z.date().optional(),
  notes: z.string().optional(),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

interface QuoteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  totalAmount: number;
  onSuccess: () => void;
}

export function QuoteFormDialog({
  open,
  onOpenChange,
  projectId,
  totalAmount,
  onSuccess,
}: QuoteFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      quote_number: `NAB-${Date.now()}`,
      notes: "",
    },
  });

  const onSubmit = async (data: QuoteFormValues) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("quotes")
        .insert([{
          project_id: projectId,
          quote_number: data.quote_number,
          total_amount: totalAmount,
          valid_until: data.valid_until?.toISOString() || null,
          notes: data.notes || null,
          status: "draft",
        }]);

      if (error) throw error;
      
      toast({ title: "Nabídka vytvořena" });
      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error("Error creating quote:", error);
      toast({
        title: "Chyba při vytváření nabídky",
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
          <DialogTitle className="text-sm">Vytvořit nabídku</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-3">
            <FormField
              control={form.control}
              name="quote_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Číslo nabídky *</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <div className="p-2 bg-muted rounded text-xs">
              <p>Celková částka: <span className="font-semibold">{totalAmount.toLocaleString('cs-CZ')} Kč</span></p>
            </div>

            <FormField
              control={form.control}
              name="valid_until"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-xs">Platnost do</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "h-11 md:h-8 text-base md:text-xs pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Vyberte datum</span>
                          )}
                          <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Poznámky</FormLabel>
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
                {loading ? "Vytvářím..." : "Vytvořit"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
