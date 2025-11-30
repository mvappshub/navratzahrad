import { Card } from "@/components/ui/card";

export default function Employees() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">Zaměstnanci</h1>
        <p className="text-sm text-muted-foreground">
          Přehled pracovníků, jejich rolí a dostupnosti. Tato sekce bude sloužit pro plánování kapacit a přidělování
          zakázek.
        </p>
      </div>

      <Card className="p-6 space-y-3">
        <p className="text-sm text-muted-foreground">
          Modul pro správu zaměstnanců bude umožňovat sledovat pracovní úvazky, dovednosti a přiřazení k projektům.
        </p>
        <p className="text-sm text-muted-foreground">
          Připravujeme také napojení na docházku a plánování směn, aby bylo možné lépe koordinovat terénní práce.
        </p>
      </Card>
    </div>
  );
}
