# Inventář Komponent

## Přehled

Tento dokument obsahuje detailní inventář UI komponent z aplikací App1, App2 a App3. Cílem je identifikovat nejlepší komponenty pro sjednocenou aplikaci.

## 1. Forms & Dialogs

| Komponenta | App | Účel | Kvalita | Komplexita | Doporučení |
|------------|-----|------|---------|------------|------------|
| `AddClientDialog` | App1 | Vytvoření klienta | 4/5 | 3/5 | Použít logiku, ale přestylovat podle App2. |
| `EditClientDialog` | App1 | Editace klienta | 4/5 | 3/5 | Použít logiku, ale přestylovat podle App2. |
| `AddOrderDialog` | App1 | Vytvoření zakázky | 3/5 | 3/5 | Nahradit komplexnějším formulářem (App2 styl). |
| `ServiceFormDialog` | App1 | Položka ceníku | 5/5 | 3/5 | **Použít**. Dobrá implementace s Zod validací. |
| `QuoteFormDialog` | App1 | Vytvoření nabídky | 5/5 | 4/5 | **Použít**. Komplexní formulář s validací. |
| *Inline Forms* | App2 | Editace položek | 3/5 | 4/5 | Rychlé, ale méně robustní než dialogy. Zvážit hybridní přístup. |
| *Inline Forms* | App3 | Editace položek | 3/5 | 2/5 | Pouze pro prototyp. Nepoužívat. |

## 2. Cards

| Komponenta | App | Účel | Kvalita | Komplexita | Doporučení |
|------------|-----|------|---------|------------|------------|
| `ClientCard` | App1 | Přehled klienta | 3/5 | 2/5 | Příliš jednoduché. Rozšířit. |
| `OrderCard` | App1 | Přehled zakázky | 3/5 | 2/5 | Příliš jednoduché. Nahradit ProjectCard. |
| `ProjectCard` | App2 | Přehled projektu | 5/5 | 3/5 | **BEST**. Použít jako základ pro seznam zakázek. Obsahuje statusy, fotky, čas. |
| `StatCard` | App2 | Dashboard widget | 5/5 | 2/5 | **BEST**. Použít pro dashboard. |

## 3. Lists & Feeds

| Komponenta | App | Účel | Kvalita | Komplexita | Doporučení |
|------------|-----|------|---------|------------|------------|
| `QuotesList` | App1 | Seznam nabídek | 4/5 | 3/5 | Dobrý základ. Přidat stavy a akce. |
| `ActivityFeed` | App2 | Historie aktivit | 5/5 | 3/5 | **BEST**. Skvělý vizuální přehled dění v aplikaci. |
| `ProjectList` | App2 | Grid zakázek | 4/5 | 3/5 | Používá ProjectCard. Dobré rozvržení. |

## 4. Layout & Navigation

| Komponenta | App | Účel | Kvalita | Komplexita | Doporučení |
|------------|-----|------|---------|------------|------------|
| `MainLayout` | App2 | Hlavní obálka | 5/5 | 3/5 | **BEST**. Použít jako základní layout aplikace. |
| `Sidebar` | App2 | Boční menu | 5/5 | 3/5 | **BEST**. Moderní, sbalitelné, obsahuje ikony. |
| `Header` | App2 | Horní lišta | 5/5 | 3/5 | **BEST**. Obsahuje search, notifikace, user menu. |
| `App.tsx` | App1 | Routing wrapper | 2/5 | 2/5 | Nemá layout komponentu. Nepoužívat strukturu. |
| `NavLink` | App1/2 | Odkaz v menu | 5/5 | 2/5 | Identická implementace (shadcn/ui pattern). |

## 5. Special Components

| Komponenta | App | Účel | Kvalita | Komplexita | Doporučení |
|------------|-----|------|---------|------------|------------|
| `AIAssistant` | App1 | Chatbot UI | 4/5 | 4/5 | Dobré UI. Nutné napojit na logiku z App3 (tools). |
| `MobileUploader` | App2 | Nahrávání fotek | 5/5 | 4/5 | **Klíčová funkce**. Nutné integrovat pro mobilní zobrazení. |
| `CockpitHeader` | App3 | Detail zakázky | 5/5 | 4/5 | **BEST UX**. Inline editace hlavičky zakázky. Implementovat v App1/App2 stacku. |

## Shrnutí

- **UI Framework**: Sjednotit na `shadcn/ui` (používají všechny, ale App2 nejlépe).
- **Layout**: Převzít kompletně z **App2**.
- **Formuláře**: Použít **App1** dialogy (Zod + React Hook Form) pro vytváření, ale **App3/App2** inline editaci pro rychlé úpravy v detailu.
- **Dashboard**: Převzít z **App2**.
- **AI**: Použít UI z **App1**, ale logiku (tools) z **App3**.
