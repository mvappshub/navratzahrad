import { Card } from "@/components/ui/card";
import { Calendar as CalendarIcon, Clock3, MapPin } from "lucide-react";

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">Kalendář</h1>
        <p className="text-sm text-muted-foreground">
          Místo pro plánování návštěv, realizací a údržby. Připravujeme propojení s projekty i zákazníky.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <CalendarIcon className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Kalendář bude zobrazovat úkoly podle termínu, včetně detailu lokality a přiřazeného týmu.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Clock3 className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Připravujeme zobrazení vytíženosti a možnost plánovat kapacity přímo z detailu projektu.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Integrace s mapami pro rychlé zobrazení lokality a optimalizaci tras pro terénní týmy.
          </p>
        </div>
      </Card>
    </div>
  );
}
