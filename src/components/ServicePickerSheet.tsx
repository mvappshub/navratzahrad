import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import type { Tables } from "@/integrations/supabase/types";

export type ServicePickerService = Pick<Tables<"services">, "id" | "name" | "unit" | "unit_price">;

export interface ServicePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableServices: ServicePickerService[];
  servicesLoading: boolean;
  onAddService: (serviceId: string) => void;
  onCreateNewService: () => void;
}

export const ServicePickerSheet = ({
  open,
  onOpenChange,
  availableServices,
  servicesLoading,
  onAddService,
  onCreateNewService
}: ServicePickerSheetProps) => {
  const [serviceSearch, setServiceSearch] = useState("");

  const filteredServices = useMemo(() => {
    const query = serviceSearch.trim().toLowerCase();
    if (!query) return availableServices;
    return availableServices.filter((service) => service.name?.toLowerCase().includes(query));
  }, [availableServices, serviceSearch]);

  useEffect(() => {
    if (!open) {
      setServiceSearch("");
    }
  }, [open]);

  const handleCreateService = () => {
    onOpenChange(false);
    onCreateNewService();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="md:hidden h-[80vh] overflow-hidden">
        <SheetHeader>
          <SheetTitle>Vybrat službu</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3">
          {availableServices.length > 10 && (
            <Input
              value={serviceSearch}
              onChange={(event) => setServiceSearch(event.target.value)}
              placeholder="Hledat službu..."
              className="h-11 text-base"
            />
          )}

          {servicesLoading ? (
            <div className="text-sm text-muted-foreground">Načítám služby...</div>
          ) : filteredServices.length === 0 ? (
            <Card className="p-4 text-sm text-muted-foreground space-y-2">
              <p>Žádné služby k dispozici.</p>
              <Button variant="outline" className="h-11 text-base w-full" onClick={handleCreateService}>
                Vytvořit novou službu
              </Button>
            </Card>
          ) : (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-2">
                {filteredServices.map((service) => (
                  <Card
                    key={service.id}
                    className="p-4 flex items-center justify-between h-20 min-h-touch cursor-pointer hover:bg-muted"
                    onClick={() => onAddService(service.id)}
                    aria-label={`Přidat službu ${service.name}`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{service.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(
                          typeof service.unit_price === "number"
                            ? service.unit_price
                            : Number(service.unit_price ?? 0)
                        ).toLocaleString("cs-CZ")}{" "}
                        Kč/{service.unit ?? "ks"}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-11 w-11">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
