# Analýza funkcí App3 (AI Order Manager)

## Přehled

App3 je experimentální "Single File" aplikace zaměřená na pokročilou integraci AI (Google Gemini) do správy zakázek. Ačkoliv je kód v jednom souboru, obsahuje klíčové koncepty pro finální řešení, zejména v oblasti AI tool calling a "Cockpit" UI designu.

## 1. AI Integrace (F-05)

### Funkce

- **Tool Calling**: AI může přímo ovládat aplikaci.
  - `navigate`: Přepínání pohledů a otevírání zakázek.
  - `add_order_item`: Přidání položky do rozpočtu (AI pochopí kontext "přidej hnojení").
  - `add_calendar_task`: Naplánování úkolu do kalendáře.
  - `get_orders`: Vyhledávání v zakázkách.
- **Chat Interface**: Plovoucí okno s historií konverzace a indikací stavu (Online, Processing).
- **System Prompt**: Definovaná role "GreenKeep AI" s pravidly chování.

### Implementace

- **Tech**: `@google/genai` SDK.
- **Logika**: `handleAiSend` funkce spravuje chat loop a exekuci nástrojů.
- **Kvalita**: 5/5 (Moderní přístup k AI agentům).
- **Priorita**: P1 (Klíčová odlišnost a konkurenční výhoda).

## 2. Správa zakázek (F-02)

### Funkce

- **Cockpit Header**: Kompaktní hlavička detailu zakázky s inline editací (Jméno, Firma, Adresa) a dynamickým součtem ceny (s/bez DPH).
- **Soupis prací**: Tabulka s inline editací položek a postranním katalogem služeb.
- **Plánovač**: Seznam úkolů s opakováním (Ročně/Měsíčně) a "Doporučené akce" (sezónní tipy).
- **Fotodokumentace**: Galerie s Lightboxem a metadaty (poznámka, čas).

### Implementace

- **UI**: Custom Tailwind design (bez externí UI knihovny).
- **Data**: Lokální state (`useState`).
- **Kvalita**: 4/5 (Velmi rychlé a reaktivní UI, ale špatně udržovatelný kód v jednom souboru).
- **Priorita**: P2 (Designové prvky "Cockpit" headeru by měly být převzaty).

## 3. Data Model (F-03, F-07)

### Funkce

- **Struktura**: Jednoduchá hierarchie `Order` -> `items`, `tasks`, `photos`.
- **Typy**:
  - `OrderItem`: description, unit, price, quantity, area.
  - `OrderTask`: title, date, completed, recurrence.
  - `OrderPhoto`: url, timestamp, note.

### Implementace

- **Kvalita**: 3/5 (Pouze TypeScript interface, žádná DB).
- **Priorita**: P3 (Datový model App1/App2 je robustnější).

## Shrnutí kvality kódu

| Komponenta | Kvalita | Poznámky |
|------------|---------|----------|
| AI Logic | 5/5 | Jasná ukázka implementace Tool Calling. |
| UI Design | 4/5 | "Cockpit" koncept je výborný pro UX. |
| Architektura | 1/5 | "Spaghetti code" v jednom souboru (prototyp). |

## Doporučení pro sjednocení

1. **Implementovat AI Tool Calling do App1**: Přenést logiku `tools` a `handleAiSend` do Supabase Edge Functions (pro bezpečnost API klíče) nebo zachovat na klientovi (pokud je to pro interní použití).
2. **Adoptovat "Cockpit" Header**: Upravit `OrderDetail` v App1 tak, aby používal kompaktní hlavičku z App3.
3. **Využít "Doporučené akce"**: Přenést koncept sezónních tipů do plánovače.
4. **Ignorovat architekturu**: Nepřebírat strukturu kódu, pouze logiku a designové principy.
