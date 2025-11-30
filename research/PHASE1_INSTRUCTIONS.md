# Hlavní instrukční dokument pro Fázi 1: Inventarizace (týden 1)

## Přehled Fáze 1

- Cíl: Kompletní inventarizace všech funkcí, datových modelů a komponent
- Trvání: 5 dní (Den 1-5)
- Výstupy: Feature lists, ER diagramy, Component inventory, Feature Matrix

## Den 1-2: Feature Inventory

### Úkol 1.1: Analýza App1 funkcí

**Soubory k analýze:**

- Stránky: `app1/src/pages/Index.tsx`, `app1/src/pages/ClientDetail.tsx`, `app1/src/pages/OrderDetail.tsx`
- Komponenty: `app1/src/components/ClientCard.tsx`, `app1/src/components/OrderCard.tsx`, `app1/src/components/AddClientDialog.tsx`, `app1/src/components/AddOrderDialog.tsx`, `app1/src/components/EditClientDialog.tsx`, `app1/src/components/ServiceFormDialog.tsx`, `app1/src/components/QuotesList.tsx`, `app1/src/components/QuoteFormDialog.tsx`, `app1/src/components/AIAssistant.tsx`

**Co zaznamenat:**

- Jaké CRUD operace jsou implementovány (Create, Read, Update, Delete)
- Jaké entity se spravují (clients, orders, services, quotes)
- Jaké business funkce existují (cenové nabídky, AI asistent)
- Jaké Supabase tabulky se používají (podle `app1/src/integrations/supabase/types.ts`)
- Kvalita implementace (1-5)
- Priorita funkce (P1-P4)

**Výstup:** Dokument `research/01_feature_analysis/APP1_FEATURES.md`

### Úkol 1.2: Analýza App2 funkcí

**Soubory k analýze:**

- Stránky: `app2/src/pages/Dashboard.tsx`, `app2/src/pages/Projects.tsx`, `app2/src/pages/ProjectDetail.tsx`, `app2/src/pages/Customers.tsx`, `app2/src/pages/Employees.tsx`, `app2/src/pages/Schedule.tsx`, `app2/src/pages/MobileUploader.tsx`
- Komponenty: `app2/src/components/dashboard/ProjectCard.tsx`, `app2/src/components/dashboard/ActivityFeed.tsx`, `app2/src/components/dashboard/StatsCards.tsx`
- Typy: `app2/src/types/index.ts`

**Co zaznamenat:**

- Jaké entity se spravují (customers, projects, employees, photos, work_logs, shift_plans)
- Jaké business funkce existují (dashboard, fotodokumentace, rozvrh směn, pracovní výkazy)
- Struktura mock dat
- Kvalita implementace (1-5)
- Priorita funkce (P1-P4)

**Výstup:** Dokument `research/01_feature_analysis/APP2_FEATURES.md`

### Úkol 1.3: Analýza App3 funkcí

**Soubory k analýze:**

- Hlavní soubor: `app3/index.tsx`
- Metadata: `app3/metadata.json`, `app3/README.md`

**Co zaznamenat:**

- Jaké funkce jsou implementovány v single-file aplikaci
- Jaké AI tools jsou definovány (tool calling)
- Jaké entity se používají (orders, customers, items)
- UI komponenty a jejich funkce
- Kvalita implementace (1-5)
- Priorita funkce (P1-P4)

**Výstup:** Dokument `research/01_feature_analysis/APP3_FEATURES.md`

## Den 3: Data Model Analysis

### Úkol 3.1: Analýza App1 datového modelu

**Soubory k analýze:**

- `app1/src/integrations/supabase/types.ts` - TypeScript typy generované ze Supabase
- `app1/supabase/migrations/20251125004540_1609d63c-0678-4789-bc20-b8d58e8cce77.sql` - SQL migrace

**Co zaznamenat:**

- Všechny tabulky a jejich sloupce
- Datové typy
- Foreign keys a vztahy
- Constraints a validace
- Indexy

**Výstup:**

- Dokument `research/02_data_models/APP1_DATA_MODEL.md`
- ER diagram v Mermaid formátu

### Úkol 3.2: Analýza App2 datového modelu

**Soubory k analýze:**

- `app2/src/types/index.ts` - TypeScript interfaces

**Co zaznamenat:**

- Všechny interfaces a jejich properties
- Datové typy
- Vztahy mezi entitami (podle property názvů jako customerId, projectId)
- Povinná vs. volitelná pole

**Výstup:**

- Dokument `research/02_data_models/APP2_DATA_MODEL.md`
- ER diagram v Mermaid formátu

### Úkol 3.3: Analýza App3 datového modelu

**Soubory k analýze:**

- `app3/index.tsx` - identifikace datových struktur v kódu

**Co zaznamenat:**

- Jaké entity se používají
- Jejich atributy
- Vztahy

**Výstup:**

- Dokument `research/02_data_models/APP3_DATA_MODEL.md`
- ER diagram v Mermaid formátu

### Úkol 3.4: Srovnání datových modelů

**Co udělat:**

- Identifikovat překrývající se entity (Client vs Customer, Order vs Project)
- Identifikovat unikátní entity v každé aplikaci
- Identifikovat chybějící vazby
- Navrhnout mapování mezi modely

**Výstup:** Dokument `research/02_data_models/DATA_MODEL_COMPARISON.md`

## Den 4: Component Inventory

### Úkol 4.1: Kategorizace komponent

**Soubory k analýze:**

- **App1**: Všechny komponenty z `app1/src/components/` (kromě ui/)
- **App2**: Všechny komponenty z `app2/src/components/` (kromě ui/)
- **App3**: Komponenty v `app3/index.tsx`

**Kategorie:**

1. **Forms & Dialogs**: AddClientDialog, AddOrderDialog, EditClientDialog, ServiceFormDialog, QuoteFormDialog
2. **Cards**: ClientCard, OrderCard, ProjectCard
3. **Lists**: QuotesList, ActivityFeed
4. **Layout**: MainLayout, Sidebar, Header
5. **Dashboard**: StatsCards
6. **Special**: AIAssistant, NavLink

**Co zaznamenat pro každou komponentu:**

- Název a cesta k souboru
- Kategorie
- Účel a funkce
- Props interface
- Závislosti (hooks, API calls)
- Kvalita kódu (1-5)
- Komplexita (1-5)
- Znovupoužitelnost (1-5)
- Poznámky (silné/slabé stránky)

**Výstup:** Dokument `research/03_components/COMPONENT_INVENTORY.md`

### Úkol 4.2: Identifikace UI patterns

**Co analyzovat:**

- Form handling patterns (react-hook-form + zod?)
- Data fetching patterns (React Query?)
- State management patterns
- Error handling patterns
- Loading states
- Empty states

**Výstup:** Dokument `research/03_components/UI_PATTERNS.md`

### Úkol 4.3: Best practices

**Co identifikovat:**

- Nejlepší implementace pro každou kategorii
- Doporučení pro sjednocenou aplikaci
- Anti-patterns k vyhnutí se

**Výstup:** Dokument `research/03_components/BEST_PRACTICES.md`

## Den 5: Feature Matrix

### Úkol 5.1: Vytvoření Feature Matrix

**Vstup:**

- `research/01_feature_analysis/APP1_FEATURES.md`
- `research/01_feature_analysis/APP2_FEATURES.md`
- `research/01_feature_analysis/APP3_FEATURES.md`

**Co vytvořit:**
Tabulku ve formátu:

| Feature ID | Název | Kategorie | App1 | App2 | App3 | Nejlepší | Priorita | Poznámky |
|------------|-------|-----------|------|------|------|----------|----------|----------|
| F-01.1 | CRUD zákazníci | Zákazníci | ✅ (4) | ✅ (3) | ❌ | App1 | P1 | App1 má Supabase backend |
| F-02.1 | CRUD projekty | Projekty | ✅ (4) | ✅ (5) | ✅ (3) | App2 | P1 | App2 má nejlepší UI |

**Kategorie funkcí podle RESEARCH_PLAN.md:**

- F-01: Správa zákazníků
- F-02: Správa projektů/zakázek
- F-03: Rozpočtování
- F-04: Fotodokumentace
- F-05: AI Asistent
- F-06: Kalendář a úkoly
- F-07: Zaměstnanci
- F-08: Pracovní výkazy
- F-09: Rozvrh směn
- F-10: Cenové nabídky
- F-11: Dashboard a přehledy
- F-12: Navigace a layout

**Výstup:** Dokument `research/06_outputs/FEATURE_MATRIX.md`

### Úkol 5.2: Checkpoint 1 Review

**Co zkontrolovat:**

- ✅ Všechny funkce jsou zdokumentovány
- ✅ Všechny komponenty jsou ohodnoceny
- ✅ Datové modely jsou zmapovány
- ✅ ER diagramy jsou vytvořeny
- ✅ Feature Matrix je kompletní

**Výstup:** Dokument `research/CHECKPOINT_1_REVIEW.md`

## Šablony dokumentů

Všechny šablony jsou definovány v `RESEARCH_METHODOLOGY.md`:

- Šablona pro Feature Analysis
- Šablona pro Problem Definition

## Nástroje

- **Markdown editor**: VS Code
- **Diagramy**: Mermaid (ER diagramy, flow charts)
- **Tabulky**: Markdown tables

## Další kroky po Fázi 1

Po dokončení Fáze 1 následuje:

- **Fáze 2**: Analýza a srovnání (týden 2)
- **Fáze 3**: Návrh sjednocené architektury (týden 3)

Instrukce pro tyto fáze budou vytvořeny po úspěšném dokončení Fáze 1.
