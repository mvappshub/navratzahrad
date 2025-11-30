# Den 3: Analýza datových modelů

## Příprava

- [x] Otevřít `PHASE1_INSTRUCTIONS.md` a přečíst si úkoly 3.1-3.4
- [x] Vytvořit soubory:
  - `research/02_data_models/APP1_DATA_MODEL.md`
  - `research/02_data_models/APP2_DATA_MODEL.md`
  - `research/02_data_models/APP3_DATA_MODEL.md`
  - `research/02_data_models/DATA_MODEL_COMPARISON.md`

## Úkol 3.1: App1 datový model (dopoledne)

### Analýza Supabase types

- [x] Přečíst `app1/src/integrations/supabase/types.ts`
- [x] Identifikovat všechny tabulky (Database['public']['Tables'])
- [x] Pro každou tabulku zaznamenat:
  - [x] Název tabulky
  - [x] Všechny sloupce a jejich datové typy
  - [x] Povinná vs. volitelná pole (nullable)
  - [x] Foreign keys (vztahy)

### Analýza SQL migrace

- [x] Přečíst `app1/supabase/migrations/20251125004540_1609d63c-0678-4789-bc20-b8d58e8cce77.sql`
- [x] Identifikovat:
  - [x] CREATE TABLE statements
  - [x] Foreign key constraints
  - [x] Indexes
  - [x] Triggers a functions
  - [x] Row Level Security policies

### Vytvoření ER diagramu App1

- [x] Vytvořit Mermaid ER diagram
- [x] Zahrnout všechny tabulky
- [x] Zobrazit vztahy (1:N, N:M)
- [x] Označit primary keys a foreign keys

### Dokumentace App1 modelu

- [x] Vytvořit dokument `research/02_data_models/APP1_DATA_MODEL.md`
- [x] Zahrnout:
  - [x] Seznam všech tabulek s popisem
  - [x] Detaily každé tabulky (sloupce, typy, constraints)
  - [x] ER diagram
  - [x] Poznámky o designu

## Úkol 3.2: App2 datový model (odpoledne)

### Analýza TypeScript types

- [x] Přečíst `app2/src/types/index.ts`
- [x] Identifikovat všechny interfaces
- [x] Pro každý interface zaznamenat:
  - [x] Název entity
  - [x] Všechny properties a jejich typy
  - [x] Povinná vs. volitelná pole
  - [x] Vztahy (podle property názvů jako customerId, projectId)

### Identifikace entit

Očekávané entity (podle `RESEARCH_PLAN.md`):

- [x] Customer
- [x] Project
- [x] Employee
- [x] Photo
- [x] WorkLog
- [x] ShiftPlan
- [x] Activity
- [x] PriceCatalogItem
- [x] ProjectItem (rozpočet)

### Vytvoření ER diagramu App2

- [x] Vytvořit Mermaid ER diagram
- [x] Zahrnout všechny entity
- [x] Zobrazit vztahy (odvodit z property názvů)
- [x] Označit ID fields

### Dokumentace App2 modelu

- [x] Vytvořit dokument `research/02_data_models/APP2_DATA_MODEL.md`
- [x] Zahrnout:
  - [x] Seznam všech entit s popisem
  - [x] Detaily každé entity (properties, typy)
  - [x] ER diagram
  - [x] Poznámky o designu
  - [x] Poznámka: Chybějící backend (mock data)

## Úkol 3.3: App3 datový model (večer)

### Analýza index.tsx

- [x] Přečíst `app3/index.tsx`
- [x] Identifikovat datové struktury v kódu
- [x] Identifikovat state variables (useState)
- [x] Identifikovat interfaces/types (pokud jsou definovány)

### Identifikace entit

Očekávané entity:

- [x] Order
- [x] Customer
- [x] Item (rozpočtové položky)
- [x] Task (úkoly)

### Vytvoření ER diagramu App3

- [x] Vytvořit Mermaid ER diagram
- [x] Zahrnout všechny entity
- [x] Zobrazit vztahy

### Dokumentace App3 modelu

- [x] Vytvořit dokument `research/02_data_models/APP3_DATA_MODEL.md`
- [x] Zahrnout:
  - [x] Seznam všech entit s popisem
  - [x] Detaily každé entity
  - [x] ER diagram
  - [x] Poznámky o designu
  - [x] Poznámka: Jednoduchý model, pravděpodobně in-memory state

## Úkol 3.4: Srovnání datových modelů

### Identifikace překrývajících se entit

- [x] Client (App1) vs Customer (App2) vs Customer (App3)
- [x] Order (App1) vs Project (App2) vs Order (App3)
- [x] Service (App1) vs PriceCatalogItem (App2) vs Item (App3)
- [x] Quote (App1) - unikátní pro App1
- [x] Employee (App2) - unikátní pro App2
- [x] Photo (App2) - unikátní pro App2
- [x] WorkLog (App2) - unikátní pro App2
- [x] ShiftPlan (App2) - unikátní pro App2

### Mapování entit

- [x] Vytvořit mapovací tabulku:

| Sjednocený název | App1 | App2 | App3 | Poznámky |
|------------------|------|------|------|----------|
| Customer | clients | customers | customers | Sjednotit na "customers" |
| Project | orders | projects | orders | Sjednotit na "projects" |
| ... | ... | ... | ... | ... |

### Identifikace chybějících vazeb

- [x] Jaké vztahy existují v App1, ale chybí v App2?
- [x] Jaké vztahy existují v App2, ale chybí v App1?
- [x] Jaké entity jsou unikátní pro každou aplikaci?

### Návrh sjednoceného modelu (předběžný)

- [x] Vytvořit seznam všech entit pro sjednocenou aplikaci
- [x] Identifikovat, které atributy z každé aplikace zahrnout
- [x] Poznámka: Detailní návrh bude v Týdnu 3

### Dokumentace srovnání

- [x] Vytvořit dokument `research/02_data_models/DATA_MODEL_COMPARISON.md`
- [x] Zahrnout:
  - [x] Mapovací tabulku
  - [x] Analýzu překrývajících se entit
  - [x] Identifikaci unikátních entit
  - [x] Identifikaci chybějících vazeb
  - [x] Předběžný návrh sjednoceného modelu
  - [x] Doporučení pro další kroky

## Výstupy

- [x] Dokument `research/02_data_models/APP1_DATA_MODEL.md` je kompletní s ER diagramem
- [x] Dokument `research/02_data_models/APP2_DATA_MODEL.md` je kompletní s ER diagramem
- [x] Dokument `research/02_data_models/APP3_DATA_MODEL.md` je kompletní s ER diagramem
- [x] Dokument `research/02_data_models/DATA_MODEL_COMPARISON.md` je kompletní
- [x] Všechny ER diagramy jsou vytvořeny v Mermaid formátu
- [x] Mapování mezi modely je jasné
