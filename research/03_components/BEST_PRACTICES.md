# Best Practices a Doporučení

## Architektura a Tech Stack

1. **Backend**: Supabase (Auth, DB, Storage, Edge Functions).
2. **Frontend**: React + Vite + TypeScript.
3. **Styling**: Tailwind CSS + `shadcn/ui`.
4. **State/Data**: TanStack Query (React Query) pro server state, React Context pro globální UI state (např. sidebar open/close).

## Komponenty

1. **Layout**: Adoptovat **App2 MainLayout**. Je to profesionální admin dashboard layout.
2. **Formuláře**:
    * Pro **vytváření** (Create) používat **Dialogy** (App1 pattern).
    * Pro **úpravy** (Update) v seznamech používat **Inline Edit** (App3 pattern) nebo **Sheet** (boční panel), aby uživatel neztratil kontext.
3. **Tabulky**: Použít `tanstack/react-table` (headless) se styly shadcn. Umožní řazení, filtrování a inline editaci.

## UX/UI

1. **Dashboard**: Musí obsahovat "glanceable" informace (StatCards z App2) a Activity Feed.
2. **Detail Zakázky**: Použít "Cockpit" hlavičku z App3 (vše důležité nahoře) a záložkový systém z App2 (Soupis, Plán, Galerie).
3. **Mobilní verze**: Kritická pro terénní pracovníky.
    * Navigace musí být palcem ovladatelná.
    * Upload fotek musí být na 1-2 kliknutí (App2 MobileUploader).

## Kód a Organizace

1. **Strict TypeScript**: Žádné `any`. Definovat sdílené typy v `@/types`.
2. **Zod Validation**: Všechny vstupy validovat přes Zod schémata sdílená mezi frontendem a backendem (pokud možno).
3. **Feature-based Folders**: Organizovat kód podle features (`features/projects`, `features/customers`), ne podle typu souboru (`components`, `hooks`).

## Anti-patterns (Čemu se vyhnout)

1. **Spaghetti Code**: App3 je v jednom souboru. To je neudržitelné. Rozdělit na malé, jednoúčelové komponenty.
2. **Prop Drilling**: Nepředávat props přes 5 úrovní. Použít Context nebo Composition.
3. **Hardcoded Data**: Všechna data (včetně ceníku) musí být v DB, ne v kódu.
4. **Inkonzistentní UI**: Nepoužívat různé styly tlačítek nebo inputů. Držet se design systému.
