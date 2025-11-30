import { Card } from "@/components/ui/card";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">Nastavení</h1>
        <p className="text-sm text-muted-foreground">
          Konfigurace aplikace, firemních údajů a integrací. Tato stránka zajistí, že všechny týmy budou pracovat se
          správnými parametry.
        </p>
      </div>

      <Card className="p-6 space-y-3">
        <p className="text-sm text-muted-foreground">
          Sem přidáme možnosti pro správu týmů, upozornění, dokumentů a napojení na další systémy (např. účetnictví).
        </p>
        <p className="text-sm text-muted-foreground">
          Dejte nám vědět, pokud chcete upřednostnit konkrétní integraci nebo nastavení – stránka je připravená pro
          další rozšíření.
        </p>
      </Card>
    </div>
  );
}
