import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2 } from "lucide-react";
import { ProjectService } from "@/types/project";

interface ProjectServiceTableProps {
  services: ProjectService[];
  onQuantityChange: (serviceId: string, quantity: number) => void;
  onRemoveService: (serviceId: string) => void;
  subtotal: number;
  dph: number;
  totalWithDph: number;
}

export function ProjectServiceTable({
  services,
  onQuantityChange,
  onRemoveService,
  subtotal,
  totalWithDph,
  dph,
}: ProjectServiceTableProps) {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden hidden md:block">
      <table className="w-full text-xs table-fixed">
        <colgroup>
          <col />
          <col className="w-16" />
          <col className="w-16" />
          <col className="w-16" />
          <col className="w-20" />
          <col className="w-14" />
          <col className="w-24" />
          <col className="w-7" />
        </colgroup>
        <thead className="bg-primary text-primary-foreground">
          <tr>
            <th className="text-left px-2 py-1 font-semibold text-xs">Služba - Standard</th>
            <th className="text-center px-2 py-1 font-semibold text-xs">Jednotka</th>
            <th className="text-center px-2 py-1 font-semibold text-xs">Cena</th>
            <th className="text-center px-2 py-1 font-semibold text-xs">Množství</th>
            <th className="text-center px-2 py-1 font-semibold text-xs">Výměra</th>
            <th className="text-right px-2 py-1 font-semibold text-xs">Cena celkem</th>
            <th className="px-1 py-1"></th>
          </tr>
        </thead>
      </table>

      <ScrollArea className="max-h-[420px]">
        <table className="w-full text-xs table-fixed">
          <colgroup>
            <col />
            <col className="w-16" />
            <col className="w-16" />
            <col className="w-20" />
            <col className="w-14" />
            <col className="w-24" />
            <col className="w-7" />
          </colgroup>
          <tbody>
            {services.map((service, index) => (
              <tr key={service.id} className={index % 2 === 0 ? "bg-muted/20" : ""}>
                <td className="px-2 py-0.5 border-b border-border/30">
                  <p className="font-medium text-[11px]">{service.services.name}</p>
                </td>
                <td className="px-2 py-0.5 border-b border-border/30 text-center text-[11px]">
                  {service.services.unit}
                </td>
                <td className="px-2 py-0.5 border-b border-border/30 text-center text-[11px]">
                  {(typeof service.unit_price === "number" ? service.unit_price : parseFloat(service.unit_price)).toLocaleString("cs-CZ")}
                </td>
                <td className="px-2 py-0.5 border-b border-border/30 text-center">
                  <Input
                    type="number"
                    value={service.quantity}
                    onChange={(e) => onQuantityChange(service.id, parseFloat(e.target.value) || 0)}
                    className="h-5 w-full text-[11px] text-center px-1 py-0"
                    min="0"
                    step="1"
                  />
                </td>
                <td className="px-2 py-0.5 border-b border-border/30 text-center text-[11px]">0</td>
                <td className="px-2 py-0.5 border-b border-border/30 text-right font-medium text-[11px]">
                  {(typeof service.total_price === "number" ? service.total_price : parseFloat(service.total_price)).toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč
                </td>
                <td className="px-1 py-0.5 border-b border-border/30">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveService(service.id)}
                    className="h-4 w-4 p-0 hover:bg-destructive/10"
                  >
                    <Trash2 className="h-2.5 w-2.5 text-destructive" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>

      <table className="w-full text-xs table-fixed">
        <colgroup>
          <col />
          <col className="w-16" />
          <col className="w-16" />
          <col className="w-20" />
          <col className="w-14" />
          <col className="w-24" />
          <col className="w-7" />
        </colgroup>
        <tfoot className="bg-primary text-primary-foreground">
          <tr>
            <td colSpan={5} className="px-2 py-1 font-semibold text-xs">Cena celkem bez DPH</td>
            <td className="px-2 py-1 text-right font-semibold text-xs whitespace-nowrap">{subtotal.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</td>
            <td></td>
          </tr>
          <tr>
            <td colSpan={5} className="px-2 py-1 font-semibold text-xs">DPH 21%</td>
            <td className="px-2 py-1 text-right font-semibold text-xs whitespace-nowrap">{dph.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</td>
            <td></td>
          </tr>
          <tr>
            <td colSpan={5} className="px-2 py-1 font-semibold text-xs">Cena celkem s DPH 21%</td>
            <td className="px-2 py-1 text-right font-semibold text-xs whitespace-nowrap">{totalWithDph.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
