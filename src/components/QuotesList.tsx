import { useState } from "react";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { Download, FileText, Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { generateQuotePDF, QuotePDFData } from "@/lib/pdf-generator";

interface Quote {
  id: string;
  quote_number: string;
  total_amount: number;
  created_at: string;
  valid_until: string | null;
  status: string;
  notes: string | null;
}

interface QuotesListProps {
  quotes: Quote[];
  onQuotesChange: () => void;
}

type EmailFormValues = {
  email: string;
  name: string;
};

export function QuotesList({ quotes, onQuotesChange }: QuotesListProps) {
  const [selectedMonth] = useState<Date | undefined>(new Date());
  const [downloadingQuoteId, setDownloadingQuoteId] = useState<string | null>(null);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailDialogQuote, setEmailDialogQuote] = useState<QuotePDFData | null>(null);
  const [emailDialogLoading, setEmailDialogLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const emailForm = useForm<EmailFormValues>({
    defaultValues: {
      email: "",
      name: ""
    }
  });
  const { toast } = useToast();

  type QuoteQueryResult = Quote & {
    project: (Exclude<QuotePDFData["project"], null> & {
      services: QuotePDFData["services"];
    }) | null;
  };

  const fetchQuoteDetails = async (quoteId: string) => {
    const { data, error } = await supabase
      .from("quotes")
      .select(
        `
        *,
        project:projects(
          *,
          customer:customers(*),
          services:project_services(
            *,
            service:services(*)
          )
        )
      `
      )
      .eq("id", quoteId)
      .single<QuoteQueryResult>();

    if (error || !data) {
      throw error ?? new Error("Quote not found");
    }

    const { data: companyData } = await supabase.from("company").select("*").limit(1).maybeSingle();

    const normalized: QuotePDFData = {
      ...data,
      project: data.project
        ? {
            ...data.project,
            customer: data.project.customer ?? null
          }
        : null,
      services: (data.project?.services ?? []).map((service) => ({
        ...service,
        service: service.service ?? null
      })),
      company: companyData ?? null
    };

    return normalized;
  };

  const handleDownloadPDF = async (quote: Quote) => {
    setDownloadingQuoteId(quote.id);
    try {
      const quoteDetails = await fetchQuoteDetails(quote.id);
      const pdfBlob = await generateQuotePDF(quoteDetails);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `nabidka-${quote.quote_number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: "PDF připraveno",
        description: `Nabídka ${quote.quote_number} byla stažena.`
      });
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast({
        title: "Chyba při generování PDF",
        description: "Zkuste to prosím znovu.",
        variant: "destructive"
      });
    } finally {
      setDownloadingQuoteId(null);
    }
  };

  const handleOpenEmailDialog = async (quote: Quote) => {
    setEmailDialogOpen(true);
    setEmailDialogLoading(true);
    try {
      const details = await fetchQuoteDetails(quote.id);
      setEmailDialogQuote(details);
      emailForm.reset({
        email: details.project?.customer?.email ?? "",
        name: details.project?.customer?.name ?? ""
      });
    } catch (error) {
      console.error("Error preparing email:", error);
      toast({
        title: "Nepodařilo se načíst data nabídky",
        variant: "destructive"
      });
      setEmailDialogOpen(false);
    } finally {
      setEmailDialogLoading(false);
    }
  };

  const handleDialogChange = (open: boolean) => {
    setEmailDialogOpen(open);
    if (!open) {
      setEmailDialogQuote(null);
      setEmailDialogLoading(false);
      emailForm.reset({
        email: "",
        name: ""
      });
    }
  };

  const handleSendEmail = async (values: EmailFormValues) => {
    if (!emailDialogQuote) return;
    setSendingEmail(true);
    try {
      const { error } = await supabase.functions.invoke("send-quote-email", {
        body: {
          quoteId: emailDialogQuote.id,
          recipientEmail: values.email,
          recipientName: values.name
        }
      });
      if (error) throw error;
      toast({
        title: "Email odeslán"
      });
      handleDialogChange(false);
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Chyba při odesílání emailu",
        description: "Zkuste to prosím znovu.",
        variant: "destructive"
      });
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    if (!confirm("Opravdu chcete smazat tuto nabídku?")) return;
    try {
      const { error } = await supabase.from("quotes").delete().eq("id", quoteId);
      if (error) throw error;
      toast({
        title: "Nabídka smazána"
      });
      onQuotesChange();
    } catch (error) {
      console.error("Error deleting quote:", error);
      toast({
        title: "Chyba při mazání nabídky",
        variant: "destructive"
      });
    }
  };

  const filteredQuotes = selectedMonth
    ? quotes.filter((quote) => {
        const quoteDate = new Date(quote.created_at);
        return (
          quoteDate.getMonth() === selectedMonth.getMonth() &&
          quoteDate.getFullYear() === selectedMonth.getFullYear()
        );
      })
    : quotes;

  return (
    <>
      <div className="rounded-lg border border-border bg-card flex flex-col h-[calc(100vh-160px)]">
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {filteredQuotes.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                {selectedMonth
                  ? `Žádné nabídky pro ${format(selectedMonth, "LLLL yyyy", {
                      locale: cs
                    })}`
                  : "Žádné nabídky"}
              </p>
            ) : (
              filteredQuotes.map((quote) => (
                <div
                  key={quote.id}
                  className="flex items-start gap-2 p-2 rounded bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <FileText className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-xs truncate">{quote.quote_number}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {format(new Date(quote.created_at), "d. M. yyyy")}
                    </p>
                    <p className="text-[11px] font-semibold mt-0.5">
                      {quote.total_amount.toLocaleString("cs-CZ")} Kč
                    </p>
                    {quote.notes && (
                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{quote.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 flex-shrink-0 items-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownloadPDF(quote)}
                      className="h-5 w-5 p-0 hover:bg-primary/10"
                      aria-label="Stáhnout PDF"
                      disabled={downloadingQuoteId === quote.id}
                    >
                      <Download className="h-2.5 w-2.5 text-primary" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEmailDialog(quote)}
                      className="h-5 w-5 p-0 hover:bg-primary/10"
                      aria-label="Odeslat email"
                    >
                      <Mail className="h-2.5 w-2.5 text-primary" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteQuote(quote.id)}
                      className="h-5 w-5 p-0 hover:bg-destructive/10"
                      aria-label="Smazat nabídku"
                    >
                      <Trash2 className="h-2.5 w-2.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      <Dialog open={emailDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Odeslat nabídku emailem</DialogTitle>
          </DialogHeader>
          {emailDialogLoading ? (
            <p className="text-sm text-muted-foreground">Načítám data nabídky...</p>
          ) : (
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(handleSendEmail)} className="space-y-4">
                <FormField
                  control={emailForm.control}
                  name="email"
                  rules={{
                    required: "Email je povinný"
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email příjemce</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="zakaznik@email.cz" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={emailForm.control}
                  name="name"
                  rules={{
                    required: "Jméno je povinné"
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jméno příjemce</FormLabel>
                      <FormControl>
                        <Input placeholder="Jan Novák" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => handleDialogChange(false)}>
                    Zrušit
                  </Button>
                  <Button type="submit" disabled={sendingEmail || !emailDialogQuote}>
                    {sendingEmail ? "Odesílám..." : "Odeslat email"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
