# Implementation - Operační dokumenty pro AI agenty

Tato složka obsahuje transformaci výzkumu do exekuovatelných tasků pro multi-agent tým.

## Účel
Výzkum v `research/` složce (Feature Matrix, Implementation Roadmap, problémy P-01 až P-10, architektury) byl vytvořen pro lidské čtenáře. Dokumenty v této složce (`implementation/`) jsou určeny pro AI agenty a obsahují:
- Operační tasky (ne vysvětlování)
- Konkrétní kroky (ne obecné doporučení)
- Definice hotovo (DoD) pro každý task
- Závislosti mezi tasky
- Traceability (výzkum → problémy → epiky → tasky)

## Struktura dokumentů

### 1. AGENT_TASKS.md (Hlavní dokument)
**Pro koho:** Multi-agent tým (PM, Architect, Engineer, QA, DevOps)

**Účel:** Kompletní seznam tasků rozdělený do 8 fází (Analýza → Architektura → Sprint 1-3 → Testování → Nasazení → Dokumentace)

**Formát:** Každý task má Cíl, Role, Vstupy, Výstup (DoD), Závislosti, Náročnost

### 2. TRACEABILITY_MATRIX.md
**Pro koho:** PM agent, Architect agent

**Účel:** Zajistit, že žádná část výzkumu nezůstane nepokrytá

**Formát:** 4 tabulky (Výzkum → Problémy, Problémy → Epiky, Epiky → Tasky, Funkce → Tasky)

### 3. EXECUTION_PLAN.md
**Pro koho:** PM agent (orchestrace týmu)

**Účel:** Definovat workflow, checkpointy, komunikační protokol, rizika

**Formát:** Role agentů, Workflow diagram, Checkpointy, Závislostní graf, Success Metrics

## Jak používat

### Pro PM / Orchestrator agenta:
1. Načti `EXECUTION_PLAN.md` → pochop workflow a checkpointy
2. Načti `AGENT_TASKS.md` → přiřaď tasky podle závislostí
3. Kontroluj `TRACEABILITY_MATRIX.md` → ověř, že nic nechybí

### Pro Engineer agenta:
1. Načti přiřazený task z `AGENT_TASKS.md`
2. Načti referenční soubory (uvedené v "Vstupy")
3. Implementuj podle DoD (Definition of Done)
4. Reportuj dokončení PM agentovi

### Pro QA agenta:
1. Načti task z `AGENT_TASKS.md` (testovací tasky)
2. Načti DoD z předchozích tasků (co testovat)
3. Proveď testy, reportuj výsledky

### Pro Architect agenta:
1. Načti `AGENT_TASKS.md` → Fáze 2 (validace architektury)
2. Načti referenční architektury z `research/05_architecture/`
3. Validuj, že implementace odpovídá návrhu

### Pro DevOps agenta:
1. Načti `AGENT_TASKS.md` → Fáze 7 (nasazení)
2. Připrav CI/CD pipeline
3. Nasaď na produkci, aktivuj monitoring

## Klíčové informace
- **Tech stack:** Supabase (PostgreSQL, Auth, Storage, Edge Functions), React 18 + TypeScript, TanStack Query v5, shadcn/ui, Tailwind CSS, Google Gemini 2.5-flash
- **Cílový produkt:** Production-ready MVP sjednocené aplikace pro zahradnické/stavební firmy (sjednocení 3 aplikací: App1 Supabase CRM, App2 GreenKeep mock-data, App3 AI prototype)
- **Celková náročnost:** 138 hodin (~18 pracovních dní)
- **Počet epik:** 10 (E-01 až E-10)
- **Počet tasků:** ~80 tasků
- **Počet sprintů:** 3 (MVP 34h, Enhanced 48h, Production 28h)

## Závislosti
Tyto dokumenty závisí na výzkumu v `research/` složce:
- `research/06_outputs/FEATURE_MATRIX.md` - 58 funkcí
- `research/06_outputs/IMPLEMENTATION_ROADMAP.md` - 3 sprinty
- `research/06_outputs/SOLUTION_COMPARISON.md` - 10 problémů
- `research/05_architecture/` - Architektury (DB, Components, API, AI)
- `research/04_problems/` - Detailní řešení problémů P-01 až P-10

## Checkpointy
1. Checkpoint 1 (po Fázi 2): Validace architektury a plánu
2. Checkpoint 2 (po Sprint 1): MVP Foundation dokončeno
3. Checkpoint 3 (po Sprint 2): Enhanced Features dokončeno
4. Checkpoint 4 (po Sprint 3): Production Ready
5. Checkpoint 5 (po Fázi 7): Deployment dokončen

## Success Metrics
- **MVP:** Všechny CRUD operace fungují, Fotky se nahrávají s EXIF, Evidence práce funguje
- **Enhanced:** AI asistent funguje (8 tools), Aplikace je responzivní, Layout profesionální
- **Production:** RBAC funguje, PDF export funguje, Email odesílání funguje
- **Deployment:** Production URL dostupná, Monitoring aktivní, Žádné kritické chyby
