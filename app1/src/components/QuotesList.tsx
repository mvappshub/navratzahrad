import { useState } from "react";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { Calendar, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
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
export function QuotesList({
  quotes,
  onQuotesChange
}: QuotesListProps) {
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(new Date());
  const {
    toast
  } = useToast();
  const handleDeleteQuote = async (quoteId: string) => {
    if (!confirm("Opravdu chcete smazat tuto nabídku?")) return;
    try {
      const {
        error
      } = await supabase.from("quotes").delete().eq("id", quoteId);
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
  const filteredQuotes = selectedMonth ? quotes.filter(quote => {
    const quoteDate = new Date(quote.created_at);
    return quoteDate.getMonth() === selectedMonth.getMonth() && quoteDate.getFullYear() === selectedMonth.getFullYear();
  }) : quotes;
  return <div className="rounded-lg border border-border bg-card flex flex-col h-[calc(100vh-160px)]">
      
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filteredQuotes.length === 0 ? <p className="text-xs text-muted-foreground text-center py-4">
              {selectedMonth ? `Žádné nabídky pro ${format(selectedMonth, "LLLL yyyy", {
            locale: cs
          })}` : "Žádné nabídky"}
            </p> : filteredQuotes.map(quote => <div key={quote.id} className="flex items-start gap-2 p-2 rounded bg-muted/30 hover:bg-muted/50 transition-colors">
                <FileText className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-xs truncate">{quote.quote_number}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {format(new Date(quote.created_at), "d. M. yyyy")}
                  </p>
                  <p className="text-[11px] font-semibold mt-0.5">
                    {quote.total_amount.toLocaleString('cs-CZ')} Kč
                  </p>
                  {quote.notes && <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">
                      {quote.notes}
                    </p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteQuote(quote.id)} className="h-5 w-5 p-0 flex-shrink-0 hover:bg-destructive/10">
                  <Trash2 className="h-2.5 w-2.5 text-destructive" />
                </Button>
              </div>)}
        </div>
      </ScrollArea>
    </div>;
}