# Další kroky po schválení plánu

## Okamžité akce

### 1. Vytvoření výzkumné struktury
>
> **Poznámka**: Vytvoření adresářové struktury `research/` a prázdných souborů pro výstupy je součástí tohoto kroku a bude provedeno až po schválení plánu (není součástí aktuální fáze přípravy dokumentace).

```
navratzahrad/
├── research/
│   ├── 01_feature_analysis/
│   │   ├── F-01_customer_management.md
│   │   ├── F-02_project_management.md
│   │   ├── F-03_budgeting.md
│   │   └── ...
│   ├── 02_data_models/
│   │   ├── app1_er_diagram.md
│   │   ├── app2_er_diagram.md
│   │   ├── app3_er_diagram.md
│   │   └── unified_er_diagram.md
│   ├── 03_components/
│   │   ├── component_inventory.md
│   │   ├── ui_patterns.md
│   │   └── best_practices.md
│   ├── 04_problems/
│   │   ├── P-01_duplicate_entities.md
│   │   ├── P-02_terminology.md
│   │   └── ...
│   ├── 05_architecture/
│   │   ├── target_architecture.md
│   │   ├── folder_structure.md
│   │   └── tech_stack.md
│   └── 06_outputs/
│       ├── FEATURE_MATRIX.md
│       ├── DATA_MODEL_UNIFIED.md
│       ├── COMPONENT_INVENTORY.md
│       ├── ARCHITECTURE_PROPOSAL.md
│       ├── MIGRATION_STRATEGY.md
│       ├── AI_INTEGRATION_DESIGN.md
│       ├── PROBLEMS_AND_SOLUTIONS.md
│       └── IMPLEMENTATION_ROADMAP.md
```

### 2. Zahájení Fáze 1: Sběr dat

**Den 1: Feature Inventory**

- Projít `app1/src/pages/` a zdokumentovat všechny stránky
- Projít `app1/src/components/` a zdokumentovat všechny komponenty
- Vytvořit seznam všech funkcí App1
- **Edge Cases**: Pro každou identifikovanou funkci (F-XX) ověřit relevantní okrajové případy (E-XX) a zaznamenat strategii jejich řešení.

**Den 2: Feature Inventory pokračování**

- Projít `app2/src/pages/` a zdokumentovat všechny stránky
- Projít `app2/src/components/` a zdokumentovat všechny komponenty
- Vytvořit seznam všech funkcí App2
- Analyzovat `app3/index.tsx` a zdokumentovat funkce

**Den 3: Data Model Analysis**

- Analyzovat `app1/src/integrations/supabase/types.ts`
- Analyzovat `app1/supabase/migrations/`
- Analyzovat `app2/src/types/index.ts`
- Vytvořit ER diagramy pro každou aplikaci

### 3. Vytvoření Feature Matrix

Vytvořit tabulku ve formátu:

| Feature ID | Název | Kategorie | App1 | App2 | App3 | Kvalita | Priorita | Doporučení |
|------------|-------|-----------|------|------|------|---------|----------|------------|
| F-01.1 | CRUD zákazníci | Zákazníci | ✅ (4) | ✅ (3) | ❌ | App1 | P1 | Použít App1 |
| F-02.1 | CRUD projekty | Projekty | ✅ (4) | ✅ (5) | ✅ (3) | App2 | P1 | Použít App2 |
| ... | ... | ... | ... | ... | ... | ... | ... | ... |

### 4. Vytvoření Component Inventory

Vytvořit seznam komponent:

```markdown
## UI Components

### Forms
- **AddClientDialog** (App1) - Kvalita: 4, Znovupoužitelnost: 4
- **AddOrderDialog** (App1) - Kvalita: 4, Znovupoužitelnost: 4
- ...

### Cards
- **ClientCard** (App1) - Kvalita: 4, Znovupoužitelnost: 3
- **OrderCard** (App1) - Kvalita: 4, Znovupoužitelnost: 3
- **ProjectCard** (App2) - Kvalita: 5, Znovupoužitelnost: 4
- ...

### Layout
- **MainLayout** (App2) - Kvalita: 5, Znovupoužitelnost: 5 ⭐ BEST
- **Sidebar** (App2) - Kvalita: 5, Znovupoužitelnost: 5 ⭐ BEST
- **Header** (App2) - Kvalita: 5, Znovupoužitelnost: 5 ⭐ BEST
- ...
```

### 5. Analýza AI integrace

**Porovnat:**

- App1: `src/components/AIAssistant.tsx` + `supabase/functions/ai-assistant/`
- App3: AI integrace v `index.tsx` (řádky 267-412)

**Vytvořit dokument:**

```markdown
# AI Integration Comparison

## App1 Implementation
- **Approach**: Supabase Edge Function
- **Model**: [Needs investigation]
- **Features**: Basic chat
- **Pros**: Secure, server-side
- **Cons**: Limited functionality

## App3 Implementation
- **Approach**: Direct Google Gemini API
- **Model**: gemini-2.5-flash
- **Features**: Tool calling, function execution
- **Pros**: Advanced features, tool calling
- **Cons**: Client-side API key

## Recommended Approach
[Kombinace obou - Supabase Edge Function s Google Gemini tool calling]
```

### 6. Vytvoření problémového registru

Vytvořit soubor `research/04_problems/PROBLEMS_REGISTER.md`:

```markdown
# Problems Register

| ID | Název | Kategorie | Priorita | Status | Řešení |
|----|-------|-----------|----------|--------|--------|
| P-01 | Duplicitní entity | Data Model | P1 | Identified | Sjednotit na customers |
| P-02 | Order vs Project | Data Model | P1 | Identified | Sjednotit na projects |
| P-03 | Chybějící backend | Architecture | P1 | Identified | Rozšířit Supabase |
| ... | ... | ... | ... | ... | ... |
```

## Časový harmonogram

### Týden 1: Sběr a kategorizace dat

- **Den 1-2**: Feature inventory (všechny tři aplikace)
- **Den 3**: Data model analysis
- **Den 4**: Component inventory
- **Den 5**: Vytvoření Feature Matrix

### Týden 2: Analýza a srovnání

- **Den 1-2**: Funkční analýza (F-01 až F-06)
- **Den 3**: Funkční analýza (F-07 až F-12)
- **Den 4**: Technická analýza (T-01 až T-05)
- **Den 5**: AI capabilities analysis

### Týden 3: Návrh architektury

- **Den 1**: Definice cílové architektury
- **Den 2**: Návrh datového modelu
- **Den 3**: Návrh komponentové architektury
- **Den 4**: Návrh AI integrace
- **Den 5**: Vytvoření finálních dokumentů

## Kontrolní body (Checkpoints)

### Checkpoint 1 (Konec týdne 1)

**Výstupy:**

- ✅ Feature Matrix vytvořena
- ✅ Component Inventory vytvořen
- ✅ ER diagramy pro všechny aplikace
- ✅ Seznam všech problémů (P-01 až P-10)

**Kritéria úspěchu:**

- Všechny funkce jsou zdokumentovány
- Všechny komponenty jsou ohodnoceny
- Datové modely jsou zmapovány

### Checkpoint 2 (Konec týdne 2)

**Výstupy:**

- ✅ Detailní analýza všech funkcí (F-01 až F-12)
- ✅ Technická analýza (T-01 až T-10)
- ✅ AI integration design
- ✅ Doporučení pro každou kategorii

**Kritéria úspěchu:**

- Pro každou funkci je identifikováno nejlepší řešení
- Technické přístupy jsou porovnány
- AI integrace je navržena

### Checkpoint 3 (Konec týdne 3)

**Výstupy:**

- ✅ ARCHITECTURE_PROPOSAL.md
- ✅ DATA_MODEL_UNIFIED.md
- ✅ MIGRATION_STRATEGY.md
- ✅ IMPLEMENTATION_ROADMAP.md
- ✅ Všechny ostatní výstupní dokumenty

**Kritéria úspěchu:**

- Cílová architektura je definována
- Migrační strategie je jasná
- Implementační roadmap je vytvořena
- Všechny dokumenty jsou kompletní

## Nástroje a zdroje

### Dokumentační nástroje

- Markdown editor (VS Code)
- Mermaid pro diagramy
- Tabulky v Markdown

### Referenční materiály

- `app1/USER_MANUAL.md` - dokumentace App1
- `app1/README.md`, `app2/README.md`, `app3/README.md`
- Supabase dokumentace
- React Query dokumentace
- shadcn/ui dokumentace

### Komunikační kanály

- GitHub Issues pro tracking problémů
- Markdown dokumenty pro sdílení výsledků
- Mermaid diagramy pro vizualizaci

## Rizika a mitigace

### Riziko 1: Neúplná analýza

**Mitigace**: Systematický přístup, checklist pro každou kategorii

### Riziko 2: Časové zpoždění

**Mitigace**: Denní checkpointy, prioritizace kritických částí

### Riziko 3: Technická složitost

**Mitigace**: Proof-of-concept pro kritické části, konzultace s dokumentací

### Riziko 4: Změna požadavků

**Mitigace**: Flexibilní plán, iterativní přístup

## Kontaktní body pro dotazy

Pokud během výzkumu vyvstanou otázky:

1. Zaznamenat do `research/QUESTIONS.md`
2. Pokusit se odpovědět interně na základě analýzy kódu
3. Pokud není možné odpovědět, označit jako "Requires clarification"
4. Pokračovat s nejlogičtějším předpokladem

## Závěr

Po schválení tohoto plánu můžeme okamžitě začít s Fází 1: Sběr a kategorizace dat. Výzkum bude probíhat systematicky podle definované metodologie a výstupy budou průběžně dokumentovány.
