# Fáze 2: Analýza a srovnání (Týden 2)

## Přehled

**Cíl**: Detailně analyzovat identifikované problémy (P-01 až P-10) a navrhnout konkrétní řešení pro sjednocenou aplikaci.

**Doba trvání**: 5 pracovních dní (Den 6-10)

**Výstupy**:

- Detailní analýza každého problému
- Srovnání možných řešení
- Doporučení pro implementaci
- Checkpoint 2 Review

---

## Den 6-7: Analýza problémů P-01 až P-05

### Den 6 (dopoledne): P-01 a P-02

#### P-01: Sjednocení terminologie

**Problém**: Nekonzistentní pojmenování napříč aplikacemi

- App1: "Client" + "Order"
- App2: "Customer" + "Project"
- App3: "Customer" + "Order"

**Úkoly**:

- [ ] Analyzovat všechny výskyty terminologie v kódu
- [ ] Vytvořit mapování starých → nových názvů
- [ ] Identifikovat dopad na databázi (tabulky, sloupce)
- [ ] Identifikovat dopad na UI (labels, headings)
- [ ] Navrhnout migrační strategii
- [ ] Vytvořit dokument `research/04_problems/P01_TERMINOLOGY.md`

**Očekávaný výstup**:

```markdown
# P-01: Sjednocení terminologie

## Analýza
- Výskyt "Client" vs "Customer": X souborů
- Výskyt "Order" vs "Project": Y souborů

## Navrhované řešení
- Unified term: "Customer" (důvod: ...)
- Unified term: "Project" (důvod: ...)

## Migrace
1. Přejmenovat DB tabulky
2. Aktualizovat TypeScript typy
3. Aktualizovat UI texty
4. Aktualizovat API endpointy

## Rizika
- Breaking changes pro existující data
- Nutnost migračního scriptu
```

#### P-02: Migrace dat z App2

**Problém**: App2 používá pouze mock data, nutné napojit na Supabase

**Úkoly**:

- [ ] Analyzovat App2 mock data strukturu
- [ ] Porovnat s Supabase schématem z App1
- [ ] Identifikovat chybějící tabulky v App1
- [ ] Navrhnout rozšíření Supabase schématu
- [ ] Vytvořit migrační SQL scripty
- [ ] Vytvořit dokument `research/04_problems/P02_DATA_MIGRATION.md`

### Den 6 (odpoledne): P-03 a P-04

#### P-03: Integrace AI (Tool Calling)

**Problém**: Přenést pokročilou AI logiku z App3 do App1

**Úkoly**:

- [ ] Analyzovat App3 AI implementaci (Google Gemini SDK)
- [ ] Analyzovat App1 AI implementaci (Supabase Edge Function)
- [ ] Porovnat oba přístupy (bezpečnost, výkon, náklady)
- [ ] Navrhnout hybridní řešení
- [ ] Definovat AI tools pro sjednocenou aplikaci
- [ ] Vytvořit dokument `research/04_problems/P03_AI_INTEGRATION.md`

**Klíčové otázky**:

- Kde spustit AI logiku? (Klient vs Edge Function)
- Jak zabezpečit API klíče?
- Jak implementovat streaming responses?

#### P-04: Fotodokumentace

**Problém**: App1 nemá fotodokumentaci, nutné integrovat z App2

**Úkoly**:

- [ ] Analyzovat App2 MobileUploader komponentu
- [ ] Analyzovat Supabase Storage capabilities
- [ ] Navrhnout DB schéma pro fotky (tabulka `project_photos`)
- [ ] Navrhnout upload workflow
- [ ] Navrhnout EXIF data extraction
- [ ] Vytvořit dokument `research/04_problems/P04_PHOTO_DOCUMENTATION.md`

### Den 7 (dopoledne): P-05

#### P-05: Rozšíření datového modelu

**Problém**: App1 chybí tabulky z App2 (employees, work_logs, project_schedule)

**Úkoly**:

- [ ] Analyzovat chybějící entity z App2
- [ ] Navrhnout Supabase tabulky:
  - `employees`
  - `work_logs`
  - `project_schedule`
  - `project_assignments`
  - `activities`
- [ ] Definovat vztahy (foreign keys)
- [ ] Navrhnout RLS (Row Level Security) policies
- [ ] Vytvořit migrační SQL scripty
- [ ] Vytvořit dokument `research/04_problems/P05_DATA_MODEL_EXTENSION.md`

### Den 7 (odpoledne): Review P-01 až P-05

- [ ] Zkontrolovat všechny vytvořené dokumenty
- [ ] Ověřit, že všechna řešení jsou proveditelná
- [ ] Identifikovat závislosti mezi problémy
- [ ] Aktualizovat prioritizaci

---

## Den 8-9: Analýza problémů P-06 až P-10

### Den 8 (dopoledne): P-06 a P-07

#### P-06: Layout unifikace

**Problém**: Nahradit App1 layout App2 layoutem

**Úkoly**:

- [ ] Analyzovat App2 MainLayout, Sidebar, Header
- [ ] Identifikovat závislosti (routing, auth state)
- [ ] Navrhnout integraci do App1
- [ ] Vytvořit komponentový plán
- [ ] Vytvořit dokument `research/04_problems/P06_LAYOUT_UNIFICATION.md`

#### P-07: Formuláře

**Problém**: Sjednotit formuláře na Zod + React Hook Form

**Úkoly**:

- [ ] Identifikovat všechny formuláře v App1 a App2
- [ ] Kategorizovat podle typu (Create, Update, Filter)
- [ ] Navrhnout společné Zod schémata
- [ ] Navrhnout reusable form komponenty
- [ ] Vytvořit dokument `research/04_problems/P07_FORM_STANDARDIZATION.md`

### Den 8 (odpoledne): P-08 a P-09

#### P-08: Autentizace a role

**Problém**: Rozšířit Supabase Auth o role (admin, employee, client)

**Úkoly**:

- [ ] Analyzovat Supabase Auth capabilities
- [ ] Navrhnout role-based access control (RBAC)
- [ ] Navrhnout DB schéma pro role a permissions
- [ ] Navrhnout RLS policies podle rolí
- [ ] Vytvořit dokument `research/04_problems/P08_AUTHENTICATION.md`

#### P-09: PDF generování

**Problém**: Implementovat export nabídek do PDF

**Úkoly**:

- [ ] Analyzovat možnosti (react-pdf, puppeteer, jsPDF)
- [ ] Navrhnout PDF template pro nabídky
- [ ] Navrhnout implementaci (Edge Function vs klient)
- [ ] Vytvořit dokument `research/04_problems/P09_PDF_GENERATION.md`

### Den 9: P-10 a Srovnání řešení

#### P-10: Responsivita

**Problém**: Zajistit mobilní verzi pro všechny stránky

**Úkoly**:

- [ ] Analyzovat App2 responsive design
- [ ] Identifikovat breakpoints
- [ ] Navrhnout mobile-first přístup
- [ ] Vytvořit dokument `research/04_problems/P10_RESPONSIVENESS.md`

#### Srovnání a prioritizace

- [ ] Vytvořit srovnávací tabulku všech řešení
- [ ] Ohodnotit podle náročnosti (1-5)
- [ ] Ohodnotit podle dopadu (1-5)
- [ ] Vytvořit implementační roadmap
- [ ] Vytvořit dokument `research/06_outputs/SOLUTION_COMPARISON.md`

---

## Den 10: Checkpoint 2 Review

### Kontrola úplnosti

- [ ] Všechny problémy P-01 až P-10 jsou analyzovány
- [ ] Každý problém má navrhované řešení
- [ ] Každé řešení má odhad náročnosti
- [ ] Identifikované jsou všechny závislosti

### Příprava pro Fázi 3

- [ ] Vytvořit seznam architektonických rozhodnutí
- [ ] Identifikovat klíčové komponenty pro návrh
- [ ] Připravit otázky pro Fázi 3

### Dokumentace

- [ ] Vytvořit dokument `research/CHECKPOINT_2_REVIEW.md`
- [ ] Zahrnout:
  - Shrnutí analyzovaných problémů
  - Doporučená řešení
  - Implementační roadmap
  - Odhad časové náročnosti
  - Rizika a mitigace

---

## Výstupy Fáze 2

### Dokumenty (11 souborů)

1. `research/04_problems/P01_TERMINOLOGY.md`
2. `research/04_problems/P02_DATA_MIGRATION.md`
3. `research/04_problems/P03_AI_INTEGRATION.md`
4. `research/04_problems/P04_PHOTO_DOCUMENTATION.md`
5. `research/04_problems/P05_DATA_MODEL_EXTENSION.md`
6. `research/04_problems/P06_LAYOUT_UNIFICATION.md`
7. `research/04_problems/P07_FORM_STANDARDIZATION.md`
8. `research/04_problems/P08_AUTHENTICATION.md`
9. `research/04_problems/P09_PDF_GENERATION.md`
10. `research/04_problems/P10_RESPONSIVENESS.md`
11. `research/06_outputs/SOLUTION_COMPARISON.md`
12. `research/CHECKPOINT_2_REVIEW.md`

### Kritéria úspěchu

- ✅ Každý problém má detailní analýzu
- ✅ Každý problém má alespoň 2 možná řešení
- ✅ Každé řešení má pros/cons
- ✅ Každé řešení má odhad náročnosti (hodiny/dny)
- ✅ Vytvořena je implementační roadmap
- ✅ Identifikována jsou všechna rizika

---

## Metodologie

### Šablona pro analýzu problému

```markdown
# P-XX: Název problému

## 1. Popis problému
- Co je problém?
- Proč je to problém?
- Jaký je dopad?

## 2. Současný stav
- Jak to řeší App1?
- Jak to řeší App2?
- Jak to řeší App3?

## 3. Možná řešení

### Řešení A: [Název]
**Popis**: ...
**Pros**:
- +
**Cons**:
- -
**Náročnost**: X hodin/dní
**Rizika**: ...

### Řešení B: [Název]
...

## 4. Doporučené řešení
**Volba**: Řešení A
**Důvod**: ...

## 5. Implementační plán
1. Krok 1
2. Krok 2
...

## 6. Závislosti
- Závisí na: P-XX
- Blokuje: P-XX

## 7. Testování
- Jak ověřit, že řešení funguje?
```

---

## Poznámky

- **Iterativní přístup**: Pokud se během analýzy objeví nové problémy, přidat je jako P-11, P-12, atd.
- **Konzultace**: U složitých rozhodnutí (např. AI integrace) zvážit konzultaci se stakeholdery
- **Dokumentace**: Každý dokument by měl být self-contained (srozumitelný bez kontextu)
