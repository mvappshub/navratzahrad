# UI Patterns

## 1. Form Handling

### Pattern: Dialog + Zod + React Hook Form

Nejrobustnější pattern nalezený v **App1**.

- **Validace**: Schéma definované pomocí `zod`.
- **State**: `react-hook-form` pro správu stavu formuláře.
- **UI**: Formulář v modálním okně (`Dialog` ze shadcn/ui).
- **Feedback**: `useToast` pro notifikace o úspěchu/chybě.

```typescript
// Příklad z App1
const form = useForm<Values>({
  resolver: zodResolver(schema),
  defaultValues: { ... }
});

const onSubmit = async (data) => {
  try {
    await supabase.from('table').insert(data);
    toast({ title: "Úspěch" });
    onOpenChange(false);
  } catch (e) {
    toast({ variant: "destructive", title: "Chyba" });
  }
}
```

### Pattern: Inline Editing

Nalezen v **App2** a **App3**.

- **Použití**: Rychlá úprava položek v tabulce (např. množství, cena).
- **Výhoda**: Rychlost pro uživatele (nemusí otevírat dialog).
- **Nevýhoda**: Složitější validace a error handling.

## 2. Data Fetching

### Pattern: Supabase Client (App1)

Přímé volání Supabase klienta v komponentách nebo `useEffect`.

- **Problém**: Chybí caching, deduplikace requestů, loading states jsou řešeny manuálně (`useState<boolean>`).
- **Doporučení**: Přejít na **React Query** (TanStack Query), který je v `App.tsx` App1 inicializován, ale málo využíván.

### Pattern: Mock Data (App2/App3)

Data jsou načítána synchronně z lokálních souborů.

- **Poznámka**: Pro produkci nepoužitelné, nutné nahradit Supabase + React Query.

## 3. Layout & Navigation

### Pattern: Shell Layout (App2)

Centrální layout komponenta obalující celou aplikaci.

- **Struktura**: Fixed Sidebar + Scrollable Main Content + Sticky Header.
- **Responsivita**: Sidebar se na mobilu sbalí (nutno dořešit v sjednocené verzi).
- **Breadcrumbs**: V Headeru pro orientaci.

## 4. Feedback & States

### Pattern: Toast Notifications

Používáno napříč aplikacemi pro asynchronní operace.

- **Knihovna**: `sonner` nebo `use-toast` (shadcn).

### Pattern: Empty States

V **App2** jsou hezky zpracované prázdné stavy (např. "Zatím žádné fotky" s ikonou).

- **Doporučení**: Vždy implementovat empty state pro seznamy.

## 5. AI Integration Pattern

### Pattern: Tool Calling (App3)

AI model (Gemini) vrací strukturovaná data (volání funkcí) místo textu.

- **Flow**: User Input -> AI -> Function Call JSON -> Client Execute -> Result to AI -> Final Response.
- **UI**: Chat overlay nebo dedikovaný panel.
