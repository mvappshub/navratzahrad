# Den 4: Inventář komponent

## Příprava

- [x] Otevřít `PHASE1_INSTRUCTIONS.md` a přečíst si úkoly 4.1-4.3
- [x] Vytvořit soubory:
  - `research/03_components/COMPONENT_INVENTORY.md`
  - `research/03_components/UI_PATTERNS.md`
  - `research/03_components/BEST_PRACTICES.md`

## Úkol 4.1: Kategorizace komponent (dopoledne)

### Kategorie 1: Forms & Dialogs

#### App1 dialogy

- [x] Analyzovat `app1/src/components/AddClientDialog.tsx`
  - [x] Účel a funkce
  - [x] Props interface
  - [x] Form handling (react-hook-form? zod?)
  - [x] Validace
  - [x] API calls (Supabase)
  - [x] Kvalita kódu (1-5)
  - [x] Komplexita (1-5)
  - [x] Znovupoužitelnost (1-5)

- [x] Analyzovat `app1/src/components/AddOrderDialog.tsx`
- [x] Analyzovat `app1/src/components/EditClientDialog.tsx`
- [x] Analyzovat `app1/src/components/ServiceFormDialog.tsx`
- [x] Analyzovat `app1/src/components/QuoteFormDialog.tsx`

#### App2 dialogy

- [x] Identifikovat dialogy v App2 (pokud existují)
- [x] Analyzovat stejným způsobem jako App1

#### App3 formuláře

- [x] Identifikovat formuláře v `app3/index.tsx`
- [x] Analyzovat jejich implementaci

#### Srovnání Forms & Dialogs

- [x] Která aplikace má nejlepší implementaci?
- [x] Jaké jsou společné vzory?
- [x] Jaké jsou rozdíly?
- [x] Doporučení pro sjednocenou aplikaci

### Kategorie 2: Cards

#### App1 karty

- [x] Analyzovat `app1/src/components/ClientCard.tsx`
  - [x] Zobrazované informace
  - [x] Akce (tlačítka, odkazy)
  - [x] Design a layout
  - [x] Props interface
  - [x] Kvalita (1-5)

- [x] Analyzovat `app1/src/components/OrderCard.tsx`

#### App2 karty

- [x] Analyzovat `app2/src/components/dashboard/ProjectCard.tsx`
- [x] Porovnat s OrderCard z App1

#### Srovnání Cards

- [x] Která implementace je lepší?
- [x] Doporučení pro sjednocenou aplikaci

### Kategorie 3: Lists

#### App1 seznamy

- [x] Analyzovat `app1/src/components/QuotesList.tsx`
  - [x] Zobrazení dat
  - [x] Filtry a řazení
  - [x] Akce
  - [x] Kvalita (1-5)

#### App2 seznamy

- [x] Analyzovat `app2/src/components/dashboard/ActivityFeed.tsx`
- [x] Identifikovat další seznamy v pages

#### Srovnání Lists

- [x] Která implementace je lepší?
- [x] Doporučení

### Kategorie 4: Layout

#### App2 layout (pravděpodobně nejlepší)

- [x] Analyzovat `app2/src/components/layout/MainLayout.tsx`
  - [x] Struktura (sidebar, header, main content)
  - [x] Responsive design
  - [x] Navigation handling
  - [x] Props interface
  - [x] Kvalita (1-5) - očekáváme 5

- [x] Analyzovat `app2/src/components/layout/Sidebar.tsx`
  - [x] Navigační položky
  - [x] Aktivní stav
  - [x] Collapse/expand
  - [x] Kvalita (1-5)

- [x] Analyzovat `app2/src/components/layout/Header.tsx`
  - [x] Breadcrumbs
  - [x] User menu
  - [x] Akce
  - [x] Kvalita (1-5)

#### App1 layout

- [x] Analyzovat layout v `app1/src/App.tsx`
- [x] Porovnat s App2

#### Srovnání Layout

- [x] App2 je pravděpodobně nejlepší
- [x] Doporučení: Použít App2 layout jako základ

### Kategorie 5: Dashboard

#### App2 dashboard komponenty

- [x] Analyzovat `app2/src/components/dashboard/StatsCards.tsx`
  - [x] Zobrazované statistiky
  - [x] Design
  - [x] Data fetching
  - [x] Kvalita (1-5)

- [x] Analyzovat `app2/src/components/dashboard/ActivityFeed.tsx`
- [x] Analyzovat `app2/src/components/dashboard/ProjectCard.tsx`

#### Srovnání Dashboard

- [x] App2 má nejkomplexnější dashboard
- [x] Doporučení pro sjednocenou aplikaci

### Kategorie 6: Special Components

#### AIAssistant

- [x] Analyzovat `app1/src/components/AIAssistant.tsx`
  - [x] UI komponenta (chat interface)
  - [x] Message handling
  - [x] API integrace
  - [x] Kvalita (1-5)

- [x] Analyzovat AI komponenty v `app3/index.tsx`
- [x] Porovnat implementace

#### NavLink

- [x] Analyzovat `app1/src/components/NavLink.tsx`
- [x] Analyzovat `app2/src/components/NavLink.tsx`
- [x] Porovnat implementace

### Vytvoření Component Inventory tabulky

- [x] Vytvořit tabulku ve formátu:

| Komponenta | Kategorie | App | Kvalita | Komplexita | Znovupoužitelnost | Doporučení |
|------------|-----------|-----|---------|------------|-------------------|------------|
| AddClientDialog | Forms | App1 | 4 | 3 | 4 | Použít jako základ |
| MainLayout | Layout | App2 | 5 | 3 | 5 | ⭐ BEST - použít |
| ... | ... | ... | ... | ... | ... | ... |

## Úkol 4.2: Identifikace UI patterns (odpoledne)

### Form handling patterns

- [x] Identifikovat použití react-hook-form
- [x] Identifikovat použití zod pro validaci
- [x] Identifikovat custom form hooks
- [x] Zaznamenat best practices
- [x] Zaznamenat anti-patterns

### Data fetching patterns

- [x] Identifikovat použití React Query
- [x] Identifikovat custom hooks pro data fetching
- [x] Identifikovat error handling
- [x] Identifikovat loading states
- [x] Zaznamenat best practices

### State management patterns

- [x] Identifikovat použití React Context
- [x] Identifikovat local state management
- [x] Identifikovat URL state
- [x] Identifikovat localStorage usage
- [x] Zaznamenat best practices

### Error handling patterns

- [x] Jak se zobrazují chyby?
- [x] Toast notifications?
- [x] Error boundaries?
- [x] Zaznamenat best practices

### Loading states

- [x] Skeleton loaders?
- [x] Spinners?
- [x] Suspense?
- [x] Zaznamenat best practices

### Empty states

- [x] Jak se zobrazují prázdné stavy?
- [x] Call-to-action?
- [x] Ilustrace?
- [x] Zaznamenat best practices

### Dokumentace UI Patterns

- [x] Vytvořit dokument `research/03_components/UI_PATTERNS.md`
- [x] Zahrnout všechny identifikované patterns
- [x] Příklady kódu (snippets)
- [x] Doporučení pro sjednocenou aplikaci

## Úkol 4.3: Best practices (večer)

### Identifikace best practices

- [x] Nejlepší implementace pro každou kategorii
- [x] Nejlepší patterns
- [x] Nejlepší přístupy k problémům

### Identifikace anti-patterns

- [x] Co se vyhnout
- [x] Špatné implementace
- [x] Technický dluh

### Doporučení pro sjednocenou aplikaci

- [x] Které komponenty použít jako základ
- [x] Které patterns adoptovat
- [x] Co refaktorovat
- [x] Co vytvořit nové

### Dokumentace Best Practices

- [x] Vytvořit dokument `research/03_components/BEST_PRACTICES.md`
- [x] Zahrnout:
  - [x] Best practices pro každou kategorii
  - [x] Anti-patterns k vyhnutí se
  - [x] Doporučení pro implementaci
  - [x] Příklady

## Výstupy

- [x] Dokument `research/03_components/COMPONENT_INVENTORY.md` je kompletní
- [x] Dokument `research/03_components/UI_PATTERNS.md` je kompletní
- [x] Dokument `research/03_components/BEST_PRACTICES.md` je kompletní
- [x] Všechny komponenty jsou ohodnoceny
- [x] Všechny patterns jsou identifikovány
- [x] Doporučení jsou jasná
