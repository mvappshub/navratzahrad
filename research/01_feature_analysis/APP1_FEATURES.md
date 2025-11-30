# Analýza funkcí App1 (CRM)

## Přehled

App1 je CRM systém postavený na Reactu a Supabase, zaměřený na správu klientů, zakázek a cenových nabídek. Využívá `shadcn/ui` pro moderní vzhled a Supabase pro backend (databáze, auth, edge functions).

## 1. Správa klientů (F-01)

### Funkce

- **Seznam klientů**: Zobrazení karet klientů s vyhledáváním (v budoucnu) a filtrováním.
- **Detail klienta**: Zobrazení kontaktních údajů a historie zakázek.
- **Vytvoření klienta**: Dialog pro přidání nového klienta (Jméno, Společnost, Email, Telefon).
- **Editace klienta**: Dialog pro úpravu údajů klienta včetně adresy.
- **Historie zakázek**: Seznam zakázek vázaných na klienta v detailu.

### Implementace

- **Komponenty**: `ClientCard`, `AddClientDialog`, `EditClientDialog`.
- **Data**: Tabulka `clients`.
- **Kvalita**: 4/5 (Clean code, typed interfaces, error handling via toast).
- **Priorita**: P1 (Kritická funkčnost).

### Poznámky

- Chybí možnost smazání klienta v UI.
- Validace formulářů je základní (HTML required), `EditClientDialog` nepoužívá `zod` ani `react-hook-form` (na rozdíl od `ServiceFormDialog`).

## 2. Správa zakázek (F-02)

### Funkce

- **Seznam zakázek**: Zobrazení karet zakázek s prioritou a stavem.
- **Detail zakázky**: Komplexní pohled obsahující info o klientovi, položkový rozpočet a nabídky.
- **Vytvoření zakázky**: Dialog s výběrem klienta, nastavením stavu, priority a termínu.
- **Kalkulace ceny**: Automatický výpočet celkové ceny zakázky na základě položek.
- **Stavy zakázky**: Nová, V řešení, Čeká na zákazníka, Hotovo, Zrušeno.
- **Priority**: Nízká, Střední, Vysoká.

### Implementace

- **Komponenty**: `OrderCard`, `AddOrderDialog`, `OrderDetail`.
- **Data**: Tabulka `orders`.
- **Kvalita**: 4/5.
- **Priorita**: P1.

### Poznámky

- Automatické generování čísla zakázky (`ORD-${Date.now()}`) je provizorní.
- Recalculate logic je implementována na klientovi i s update do DB.

## 3. Rozpočtování a Služby (F-03)

### Funkce

- **Katalog služeb**: Správa ceníku služeb (Název, Kategorie, Cena, Jednotka, Popis).
- **Položky zakázky**: Přidávání služeb do zakázky, úprava množství.
- **Výpočet DPH**: Automatický výpočet DPH (21%) a celkové ceny s DPH.
- **Filtrování**: Filtrování položek podle měsíce (v `OrderDetail`).

### Implementace

- **Komponenty**: `ServiceFormDialog` (používá `react-hook-form` + `zod`), tabulka v `OrderDetail`.
- **Data**: Tabulky `services`, `order_services`.
- **Kvalita**: 5/5 (Použití moderních form patterns).
- **Priorita**: P1.

### Poznámky

- `ServiceFormDialog` je nejlépe implementovaný formulář v aplikaci.
- Chybí možnost manuálně upravit cenu položky v zakázce (bere se z ceníku).

## 4. Cenové nabídky (F-10)

### Funkce

- **Vytvoření nabídky**: Generování nabídky z aktuálního stavu zakázky.
- **Seznam nabídek**: Historie nabídek k zakázce.
- **Smazání nabídky**: Možnost odstranit nabídku.
- **Validita**: Nastavení data platnosti nabídky.

### Implementace

- **Komponenty**: `QuoteFormDialog`, `QuotesList`.
- **Data**: Tabulka `quotes`.
- **Kvalita**: 4/5.
- **Priorita**: P2.

### Poznámky

- Nabídka ukládá `total_amount` jako snapshot v čase vytvoření.
- Chybí generování PDF a odesílání emailem.

## 5. AI Asistent (F-05)

### Funkce

- **Chat interface**: Plovoucí okno s chatem.
- **Backend integrace**: Volání Supabase Edge Function `ai-assistant`.
- **UI stavy**: Minimized/Maximized, Loading state, Typing history.

### Implementace

- **Komponenty**: `AIAssistant`.
- **Data**: Stateless (historie se drží jen v paměti klienta).
- **Kvalita**: 3/5 (Základní implementace, chybí streaming, markdown rendering je basic).
- **Priorita**: P3.

### Poznámky

- UI je pěkné, ale funkčnost závisí na backendu (který zatím nebyl detailně analyzován).

## 6. UI/UX a Layout (F-12)

### Funkce

- **Navigace**: Tab-based navigace na hlavní stránce (Zakázky/Klienti).
- **Design System**: `shadcn/ui` komponenty (Cards, Dialogs, Buttons, Inputs).
- **Feedback**: Použití `useToast` pro notifikace o úspěchu/chybě.
- **Icons**: `lucide-react`.

### Implementace

- **Kvalita**: 5/5 (Konzistentní, moderní vzhled).
- **Priorita**: P2.

## Shrnutí kvality kódu

| Komponenta | Kvalita | Poznámky |
|------------|---------|----------|
| Pages (Index, Details) | 4/5 | Dobrá struktura, ale hodně logiky v komponentách. |
| ServiceFormDialog | 5/5 | Best practice (zod, react-hook-form). |
| AddClient/OrderDialog | 3/5 | Starší přístup k formulářům (useState object). |
| UI Components | 5/5 | Shadcn/ui je skvělý základ. |
| API Integrace | 4/5 | Supabase client je použit správně, error handling existuje. |

## Doporučení pro sjednocení

1. **Přejít na `react-hook-form` + `zod` všude**: Sjednotit formuláře podle vzoru `ServiceFormDialog`.
2. **Vytvořit custom hooks**: Vytáhnout data fetching logiku z komponent (např. `useClients`, `useOrders`).
3. **Zachovat Shadcn UI**: Použít jako základ pro design system.
4. **Rozšířit AI**: Implementovat tool calling (viz App3) do stávajícího UI.
