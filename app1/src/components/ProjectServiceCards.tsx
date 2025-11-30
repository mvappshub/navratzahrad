import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { ProjectService } from "@/types/project";

interface ProjectServiceCardsProps {
  services: ProjectService[];
  onQuantityChange: (serviceId: string, quantity: number) => void;
  onRemoveService: (serviceId: string) => void;
  subtotal: number;
  dph: number;
  totalWithDph: number;
}

export function ProjectServiceCards({
  services,
  onQuantityChange,
  onRemoveService,
  subtotal,
  dph,
  totalWithDph,
}: ProjectServiceCardsProps) {
  return (
    <div className="space-y-4 md:hidden">
      {services.map((service) => {
        const unitPrice =
          typeof service.unit_price === "number"
            ? service.unit_price
            : parseFloat(service.unit_price);
        const totalPrice =
          typeof service.total_price === "number"
            ? service.total_price
            : parseFloat(service.total_price);

        return (
          <Card key={service.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="font-semibold text-sm text-foreground">{service.services.name}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemoveService(service.id)}
                className="h-11 w-11"
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs">Jednotka</p>
                <p className="font-medium">{service.services.unit}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-muted-foreground text-xs">Cena/jednotka</p>
                <p className="font-medium">{unitPrice.toLocaleString("cs-CZ")} Kč</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs">Množství</p>
                <Input
                  type="number"
                  value={service.quantity}
                  onChange={(e) => onQuantityChange(service.id, parseFloat(e.target.value) || 0)}
                  className="h-11 text-base"
                  min="0"
                  step="1"
                />
              </div>
              <div className="space-y-1 text-right">
                <p className="text-muted-foreground text-xs">Celkem</p>
                <p className="text-primary font-semibold">
                  {totalPrice.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč
                </p>
              </div>
            </div>
          </Card>
        );
      })}

      <Card className="p-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Cena bez DPH</span>
          <span className="font-semibold">{subtotal.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">DPH 21%</span>
          <span className="font-semibold">{dph.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Cena s DPH</span>
          <span className="font-semibold text-primary">{totalWithDph.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</span>
        </div>
      </Card>
    </div>
  );
}
