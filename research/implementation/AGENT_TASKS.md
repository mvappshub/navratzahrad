# AGENT_TASKS

Hlavní operační dokument pro multi-agent tým. Transformuje výzkum do exekuovatelných kroků podle šablony Analýza → Architektura → Implementace → Testování → Nasazení → Monitoring → Dokumentace.

## Reference
- research/06_outputs/FEATURE_MATRIX.md
- research/06_outputs/IMPLEMENTATION_ROADMAP.md
- research/06_outputs/SOLUTION_COMPARISON.md
- research/05_architecture/DATABASE_SCHEMA.md
- research/05_architecture/COMPONENT_ARCHITECTURE.md
- research/05_architecture/API_DESIGN.md
- research/05_architecture/AI_INTEGRATION.md
- research/04_problems/P01_TERMINOLOGY.md
- research/04_problems/P02_DATA_MIGRATION.md
- research/04_problems/P03_AI_INTEGRATION.md
- research/04_problems/P04_PHOTO_DOCUMENTATION.md
- app2/src/pages/MobileUploader.tsx
- app2/src/components/layout/MainLayout.tsx
- app2/src/components/layout/Sidebar.tsx
- app2/src/components/layout/Header.tsx

---
## FÁZE 1: Analýza a mapování výzkumu (2h)

### Task 1.1: Strukturované shrnutí výzkumu
- **Cíl:** Vytvořit stručné shrnutí klíčových zjištění (funkce, problémy, architektura).
- **Role:** Research agent
- **Vstupy:** FEATURE_MATRIX.md, IMPLEMENTATION_ROADMAP.md, SOLUTION_COMPARISON.md
- **Výstup (DoD):** 1–2 strany shrnutí v research/06_outputs/summary.md
- **Závislosti:** žádné
- **Náročnost:** 0.5h

### Task 1.2: Extrakce funkčních požadavků
- **Cíl:** Vypsat všechny funkční požadavky (58 funkcí) se stavem a prioritou.
- **Role:** PM agent
- **Vstupy:** FEATURE_MATRIX.md
- **Výstup (DoD):** Seznam funkcí s prioritou P1/P2/P3 v tabulce
- **Závislosti:** 1.1
- **Náročnost:** 0.5h

### Task 1.3: Traceability matrix (návrh)
- **Cíl:** Navrhnout kostru TRACEABILITY_MATRIX.md (výzkum → problémy → epiky → tasky).
- **Role:** PM agent
- **Vstupy:** FEATURE_MATRIX.md, SOLUTION_COMPARISON.md
- **Výstup (DoD):** Draft tabulek 1–4 v TRACEABILITY_MATRIX.md
- **Závislosti:** 1.1, 1.2
- **Náročnost:** 1h

---
## FÁZE 2: Architektura a plán (8h)

### Task 2.1: Validace cílové architektury
- **Cíl:** Ověřit, že DB, komponenty, API a AI návrh jsou konzistentní a proveditelné.
- **Role:** Architect agent
- **Vstupy:** DATABASE_SCHEMA.md, COMPONENT_ARCHITECTURE.md, API_DESIGN.md, AI_INTEGRATION.md
- **Výstup (DoD):** Schválený architektonický baseline + poznámky k rizikům
- **Závislosti:** 1.3
- **Náročnost:** 3h

### Task 2.2: Tech stack potvrzení
- **Cíl:** Potvrdit finální stack (Supabase, React 18 + TS, TanStack Query v5, shadcn/ui, Tailwind, Gemini 2.5-flash).
- **Role:** Architect agent
- **Vstupy:** SOLUTION_COMPARISON.md, IMPLEMENTATION_ROADMAP.md
- **Výstup (DoD):** Finální seznam technologií + verze
- **Závislosti:** 2.1
- **Náročnost:** 2h

### Task 2.3: Rozřezání na epiky a sprinty
- **Cíl:** Rozdělit práci do 10 epik napříč 3 sprinty podle P-01 až P-10.
- **Role:** PM agent
- **Vstupy:** IMPLEMENTATION_ROADMAP.md, SOLUTION_COMPARISON.md
- **Výstup (DoD):** Backlog v AGENT_TASKS.md a TRACEABILITY_MATRIX.md
- **Závislosti:** 2.1, 2.2
- **Náročnost:** 3h

---
## FÁZE 3: Sprint 1 – MVP Foundation (34h)

### Epic E-01: Terminologie (8h, P-01)
- **Task 3.1.1:** SQL migrace `clients` → `customers`, `orders` → `projects`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md, P01_TERMINOLOGY.md
  - **Výstup (DoD):** Tabulky přejmenovány, FK/PK/RLS aktualizovány, migrace skripty
  - **Závislosti:** 2.3
  - **Náročnost:** 2h
- **Task 3.1.2:** Regenerace Supabase TypeScript typů
  - **Role:** Engineer agent
  - **Vstupy:** Supabase CLI, DB po migraci
  - **Výstup (DoD):** Aktualizované typy v repu
  - **Závislosti:** 3.1.1
  - **Náročnost:** 1h
- **Task 3.1.3:** Find & Replace v kódu (~30 souborů)
  - **Role:** Engineer agent
  - **Vstupy:** Kódová báze, ref vyhledávání
  - **Výstup (DoD):** Všechny výskyty terminologie nahrazeny
  - **Závislosti:** 3.1.2
  - **Náročnost:** 3h
- **Task 3.1.4:** Aktualizace UI textů
  - **Role:** Engineer agent
  - **Vstupy:** UI copy, P01_TERMINOLOGY.md
  - **Výstup (DoD):** UI reflektuje novou terminologii
  - **Závislosti:** 3.1.3
  - **Náročnost:** 1h
- **Task 3.1.5:** Testování CRUD operací
  - **Role:** QA agent
  - **Vstupy:** Post-migrace app, test cases
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 3.1.4
  - **Náročnost:** 1h

### Epic E-02: Data Migration MVP (12h, P-02)
- **Task 3.2.1:** Vytvoření tabulky `employees` + RLS policies
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md, P02_DATA_MIGRATION.md
  - **Výstup (DoD):** Tabulka + RLS v produkci
  - **Závislosti:** 2.3
  - **Náročnost:** 2h
- **Task 3.2.2:** Vytvoření tabulky `work_logs` + RLS policies
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md, P02_DATA_MIGRATION.md
  - **Výstup (DoD):** Tabulka + RLS v produkci
  - **Závislosti:** 3.2.1
  - **Náročnost:** 2h
- **Task 3.2.3:** Vytvoření tabulky `project_photos` + RLS policies
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md, P04_PHOTO_DOCUMENTATION.md
  - **Výstup (DoD):** Tabulka + RLS v produkci
  - **Závislosti:** 3.2.2
  - **Náročnost:** 2h
- **Task 3.2.4:** Supabase Storage bucket `project-photos` + RLS
  - **Role:** Engineer agent
  - **Vstupy:** Supabase Storage config, P04_PHOTO_DOCUMENTATION.md
  - **Výstup (DoD):** Vytvořen bucket + přístupové politiky
  - **Závislosti:** 3.2.3
  - **Náročnost:** 1h
- **Task 3.2.5:** React Query hooks (`useEmployees`, `useWorkLogs`, `useProjectPhotos`)
  - **Role:** Engineer agent
  - **Vstupy:** TanStack Query patterns, API_DESIGN.md
  - **Výstup (DoD):** Hooky pokrývají CRUD, typované
  - **Závislosti:** 3.2.4
  - **Náročnost:** 3h
- **Task 3.2.6:** Testování insert/select/delete
  - **Role:** QA agent
  - **Vstupy:** App s novými tabulkami
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 3.2.5
  - **Náročnost:** 2h

### Epic E-04: Fotodokumentace (14h, P-04)
- **Task 3.4.1:** Instalace `exifreader` package
  - **Role:** Engineer agent
  - **Vstupy:** package.json, P04_PHOTO_DOCUMENTATION.md
  - **Výstup (DoD):** Balíček nainstalován, lockfile aktualizován
  - **Závislosti:** 2.3
  - **Náročnost:** 1h
- **Task 3.4.2:** Implementace `extractExifData()` funkce
  - **Role:** Engineer agent
  - **Vstupy:** exifreader docs, P04_PHOTO_DOCUMENTATION.md
  - **Výstup (DoD):** Funkce vrací GPS/čas, unit testy
  - **Závislosti:** 3.4.1
  - **Náročnost:** 1h
- **Task 3.4.3:** Port `MobileUploader` komponenty z App2
  - **Role:** Engineer agent
  - **Vstupy:** app2/src/pages/MobileUploader.tsx
  - **Výstup (DoD):** Komponenta integrovaná, build prochází
  - **Závislosti:** 3.4.2
  - **Náročnost:** 3h
- **Task 3.4.4:** Implementace `useUploadPhoto()` hook
  - **Role:** Engineer agent
  - **Vstupy:** API_DESIGN.md, Storage bucket
  - **Výstup (DoD):** Hook uploaduje na Storage + zapisuje do `project_photos`
  - **Závislosti:** 3.4.3
  - **Náročnost:** 2h
- **Task 3.4.5:** Vytvoření `PhotoGallery` komponenty
  - **Role:** Engineer agent
  - **Vstupy:** DESIGN v COMPONENT_ARCHITECTURE.md
  - **Výstup (DoD):** Galerie s náhledy, stavy loading/error
  - **Závislosti:** 3.4.4
  - **Náročnost:** 2h
- **Task 3.4.6:** Integrace lightbox (`yet-another-react-lightbox`)
  - **Role:** Engineer agent
  - **Vstupy:** NPM balíček, PhotoGallery
  - **Výstup (DoD):** Lightbox funguje (zoom, swipe)
  - **Závislosti:** 3.4.5
  - **Náročnost:** 2h
- **Task 3.4.7:** Testování upload workflow (kamera + galerie)
  - **Role:** QA agent
  - **Vstupy:** Mobilní zařízení, app build
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 3.4.6
  - **Náročnost:** 2h
- **Task 3.4.8:** Testování EXIF extraction a GPS dat
  - **Role:** QA agent
  - **Vstupy:** Fotky s EXIF, extractExifData
  - **Výstup (DoD):** Validováno, fallback funguje
  - **Závislosti:** 3.4.6
  - **Náročnost:** 1h

---
## FÁZE 4: Sprint 2 – Enhanced Features (48h)

### Epic E-06: Layout Unifikace (6h, P-06)
- **Task 4.6.1:** Port `MainLayout`, `Sidebar`, `Header` z App2
  - **Role:** Engineer agent
  - **Vstupy:** app2/src/components/layout/*
  - **Výstup (DoD):** Layout komponenty v App1, build prochází
  - **Závislosti:** 2.3
  - **Náročnost:** 1h
- **Task 4.6.2:** Aktualizace React Router (layout routes)
  - **Role:** Engineer agent
  - **Vstupy:** ROUTING v COMPONENT_ARCHITECTURE.md
  - **Výstup (DoD):** Routes používají nový layout
  - **Závislosti:** 4.6.1
  - **Náročnost:** 2h
- **Task 4.6.3:** Responsive sidebar (hamburger menu)
  - **Role:** Engineer agent
  - **Vstupy:** Tailwind breakpoints, UI guidelines
  - **Výstup (DoD):** Sidebar collapsible na mobile
  - **Závislosti:** 4.6.2
  - **Náročnost:** 2h
- **Task 4.6.4:** Testování navigace
  - **Role:** QA agent
  - **Vstupy:** App s novým layoutem
  - **Výstup (DoD):** Navigační scénáře projdou
  - **Závislosti:** 4.6.3
  - **Náročnost:** 1h

### Epic E-07: Standardizace formulářů (8h, P-07)
- **Task 4.7.1:** Vytvoření Zod schémat (`customer`, `project`, `service`)
  - **Role:** Engineer agent
  - **Vstupy:** DATA MODELS, P02_DATA_MIGRATION.md
  - **Výstup (DoD):** Schémata existují, validace pokrývá required/format
  - **Závislosti:** 2.3
  - **Náročnost:** 1h
- **Task 4.7.2:** Refaktoring `AddClientDialog` → `CustomerDialog` (Zod + RHF)
  - **Role:** Engineer agent
  - **Vstupy:** Stávající dialog, zod schémata
  - **Výstup (DoD):** Dialog používá RHF+Zod, typovaná data
  - **Závislosti:** 4.7.1
  - **Náročnost:** 2h
- **Task 4.7.3:** Refaktoring `AddOrderDialog` → `ProjectDialog` (Zod + RHF)
  - **Role:** Engineer agent
  - **Vstupy:** Stávající dialog, zod schémata
  - **Výstup (DoD):** Dialog používá RHF+Zod, typovaná data
  - **Závislosti:** 4.7.1
  - **Náročnost:** 2h
- **Task 4.7.4:** Vytvoření reusable `FormField` komponenty
  - **Role:** Engineer agent
  - **Vstupy:** UI patterns, shadcn/ui
  - **Výstup (DoD):** Komponenta s chybovými stavy, labely, helper textem
  - **Závislosti:** 4.7.2, 4.7.3
  - **Náročnost:** 2h
- **Task 4.7.5:** Testování validací
  - **Role:** QA agent
  - **Vstupy:** Dialogy s validací
  - **Výstup (DoD):** Test report, invalid inputs blokovány
  - **Závislosti:** 4.7.4
  - **Náročnost:** 1h

### Epic E-10: Responsivita (10h, P-10)
- **Task 4.10.1:** Responsive breakpoints (Tailwind config)
  - **Role:** Engineer agent
  - **Vstupy:** Tailwind config, design guidelines
  - **Výstup (DoD):** Breakpointy definované, dokumentované
  - **Závislosti:** 2.3
  - **Náročnost:** 2h
- **Task 4.10.2:** Responsive tabulky → karty na mobilu
  - **Role:** Engineer agent
  - **Vstupy:** UI komponenty tabulek
  - **Výstup (DoD):** Tabulky degradují na cards pod breakpointem
  - **Závislosti:** 4.10.1
  - **Náročnost:** 3h
- **Task 4.10.3:** Touch optimalizace
  - **Role:** Engineer agent
  - **Vstupy:** Mobilní UX guidelines
  - **Výstup (DoD):** Tap targets 44px, gestures fungují
  - **Závislosti:** 4.10.2
  - **Náročnost:** 2h
- **Task 4.10.4:** Testování na mobilu (iOS + Android)
  - **Role:** QA agent
  - **Vstupy:** Build, zařízení/emulátory
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 4.10.3
  - **Náročnost:** 3h

### Epic E-05: Data Model Fáze 2 (8h, P-05)
- **Task 4.5.1:** Vytvoření tabulky `customer_addresses`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 3.2.1
  - **Náročnost:** 2h
- **Task 4.5.2:** Vytvoření tabulky `project_assignments`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 4.5.1
  - **Náročnost:** 2h
- **Task 4.5.3:** Vytvoření tabulky `project_schedule`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 4.5.2
  - **Náročnost:** 2h
- **Task 4.5.4:** Migrace existujících adres
  - **Role:** Engineer agent
  - **Vstupy:** Data dump, migrace skripty
  - **Výstup (DoD):** Data migrována, validováno
  - **Závislosti:** 4.5.1
  - **Náročnost:** 1h
- **Task 4.5.5:** React Query hooks
  - **Role:** Engineer agent
  - **Vstupy:** API_DESIGN.md
  - **Výstup (DoD):** Hooky pro nové tabulky, typované
  - **Závislosti:** 4.5.3
  - **Náročnost:** 1h

### Epic E-03: AI Integrace (16h, P-03)
- **Task 4.3.1:** Vytvoření Edge Function `ai-chat`
  - **Role:** Engineer agent
  - **Vstupy:** AI_INTEGRATION.md
  - **Výstup (DoD):** Edge function nasazená, endpoint dostupný
  - **Závislosti:** 2.3
  - **Náročnost:** 2h
- **Task 4.3.2:** Implementace 8 AI tools
  - **Role:** Engineer agent
  - **Vstupy:** AI_INTEGRATION.md
  - **Výstup (DoD):** Tools: add_project_item, create_customer, create_project, search_projects, add_work_log, schedule_task, get_project_summary, search_customers
  - **Závislosti:** 4.3.1
  - **Náročnost:** 2h
- **Task 4.3.3:** System prompt definice
  - **Role:** Engineer agent
  - **Vstupy:** AI_INTEGRATION.md, P03_AI_INTEGRATION.md
  - **Výstup (DoD):** Prompt verzovaný, schválený
  - **Závislosti:** 4.3.2
  - **Náročnost:** 2h
- **Task 4.3.4:** Rate limiting implementace
  - **Role:** Engineer agent
  - **Vstupy:** Edge runtime, API_DESIGN.md
  - **Výstup (DoD):** Ochrana proti zneužití, testováno
  - **Závislosti:** 4.3.2
  - **Náročnost:** 2h
- **Task 4.3.5:** Audit log (activities tabulka)
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + zápisy z AI tools
  - **Závislosti:** 4.3.2
  - **Náročnost:** 2h
- **Task 4.3.6:** Klientský `useAI()` hook
  - **Role:** Engineer agent
  - **Vstupy:** React Query patterns
  - **Výstup (DoD):** Hook obsluhuje chat, streaming
  - **Závislosti:** 4.3.1
  - **Náročnost:** 2h
- **Task 4.3.7:** Aktualizace `AIAssistant` komponenty
  - **Role:** Engineer agent
  - **Vstupy:** UI návrh, useAI hook
  - **Výstup (DoD):** UI používá nový hook + tools
  - **Závislosti:** 4.3.6
  - **Náročnost:** 2h
- **Task 4.3.8:** Testování všech tools
  - **Role:** QA agent
  - **Vstupy:** Edge function, UI
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 4.3.7
  - **Náročnost:** 2h

---
## FÁZE 5: Sprint 3 – Production Ready (28h)

### Epic E-05: Data Model Fáze 3 (6h, P-05)
- **Task 5.5.1:** Vytvoření tabulky `shift_plans`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 4.5.3
  - **Náročnost:** 1h
- **Task 5.5.2:** Vytvoření tabulky `activities`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 4.5.3
  - **Náročnost:** 1h
- **Task 5.5.3:** Vytvoření tabulky `company`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 4.5.3
  - **Náročnost:** 1h
- **Task 5.5.4:** Vytvoření tabulky `user_roles`
  - **Role:** Engineer agent
  - **Vstupy:** DATABASE_SCHEMA.md
  - **Výstup (DoD):** Tabulka + RLS
  - **Závislosti:** 5.5.3
  - **Náročnost:** 1.5h
- **Task 5.5.5:** Triggers pro auto-logging aktivit
  - **Role:** Engineer agent
  - **Vstupy:** DB trigger patterns, activities tabulka
  - **Výstup (DoD):** Triggery zapisují audit
  - **Závislosti:** 5.5.2, 5.5.4
  - **Náročnost:** 1.5h

### Epic E-08: Autentizace a role (10h, P-08)
- **Task 5.8.1:** Aktualizace RLS policies (role-based)
  - **Role:** Engineer agent
  - **Vstupy:** Supabase RLS, user_roles
  - **Výstup (DoD):** RLS pokrývá role, testováno
  - **Závislosti:** 5.5.4
  - **Náročnost:** 2h
- **Task 5.8.2:** Frontend role checks (`useRole()` hook)
  - **Role:** Engineer agent
  - **Vstupy:** Auth context, RLS model
  - **Výstup (DoD):** Hook vrací role a permissiony
  - **Závislosti:** 5.8.1
  - **Náročnost:** 2h
- **Task 5.8.3:** Protected routes podle role
  - **Role:** Engineer agent
  - **Vstupy:** Router, useRole
  - **Výstup (DoD):** Ochrana cest pro admin/worker
  - **Závislosti:** 5.8.2
  - **Náročnost:** 2h
- **Task 5.8.4:** Admin panel (správa uživatelů)
  - **Role:** Engineer agent
  - **Vstupy:** UI design, RLS
  - **Výstup (DoD):** CRUD uživatelů + role assignment
  - **Závislosti:** 5.8.3
  - **Náročnost:** 2h
- **Task 5.8.5:** Testování permissions
  - **Role:** QA agent
  - **Vstupy:** App s rolemi
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 5.8.4
  - **Náročnost:** 2h

### Epic E-09: PDF generování (12h, P-09)
- **Task 5.9.1:** Instalace `@react-pdf/renderer`
  - **Role:** Engineer agent
  - **Vstupy:** package.json
  - **Výstup (DoD):** Balíček nainstalován, lockfile aktualizován
  - **Závislosti:** 2.3
  - **Náročnost:** 2h
- **Task 5.9.2:** Vytvoření PDF template pro nabídky
  - **Role:** Engineer agent
  - **Vstupy:** UI design, branding
  - **Výstup (DoD):** Template se statickými daty
  - **Závislosti:** 5.9.1
  - **Náročnost:** 2h
- **Task 5.9.3:** Implementace `generateQuotePDF()` funkce
  - **Role:** Engineer agent
  - **Vstupy:** Template, data models
  - **Výstup (DoD):** Funkce vrací PDF blob
  - **Závislosti:** 5.9.2
  - **Náročnost:** 2h
- **Task 5.9.4:** Edge Function pro email (Resend API)
  - **Role:** Engineer agent
  - **Vstupy:** Resend API, Edge runtime
  - **Výstup (DoD):** API endpoint odesílá email s PDF
  - **Závislosti:** 5.9.3
  - **Náročnost:** 2h
- **Task 5.9.5:** UI tlačítka (Export PDF, Send Email)
  - **Role:** Engineer agent
  - **Vstupy:** UI design
  - **Výstup (DoD):** Tlačítka funkční, loading stavy
  - **Závislosti:** 5.9.4
  - **Náročnost:** 2h
- **Task 5.9.6:** Testování PDF generování a email odesílání
  - **Role:** QA agent
  - **Vstupy:** PDF funkce, email endpoint
  - **Výstup (DoD):** Test report, žádné P1 bugy
  - **Závislosti:** 5.9.5
  - **Náročnost:** 2h

---
## FÁZE 6: Testování a evaluace (8h)

### Task 6.1: Definice metrik úspěchu
- **Cíl:** Definovat měřitelné metriky pro MVP/Enhanced/Production.
- **Role:** Evaluator agent
- **Vstupy:** AGENT_TASKS, feature list
- **Výstup (DoD):** Seznam metrik (CRUD, EXIF, AI tools, responzivita, RBAC, PDF)
- **Závislosti:** Sprint 1–3 dokončeny
- **Náročnost:** 1h

### Task 6.2: Příprava testovacích scénářů
- **Cíl:** Test plány pro funkční, zátěžové a regresní testy.
- **Role:** Evaluator agent
- **Vstupy:** DoD tasků, metriky
- **Výstup (DoD):** Test suite popisy
- **Závislosti:** 6.1
- **Náročnost:** 2h

### Task 6.3: Provedení testů
- **Cíl:** Spustit testy a zaznamenat výsledky.
- **Role:** QA agent
- **Vstupy:** Test plány, build
- **Výstup (DoD):** Test report s P1/P2/P3 klasifikací
- **Závislosti:** 6.2
- **Náročnost:** 3h

### Task 6.4: Test report + bugfix tasky
- **Cíl:** Předat bugy, vytvořit follow-up tasky.
- **Role:** QA agent
- **Vstupy:** Test report
- **Výstup (DoD):** Bug backlog s prioritou
- **Závislosti:** 6.3
- **Náročnost:** 2h

---
## FÁZE 7: Nasazení a provoz (6h)

### Task 7.1: Deployment pipeline
- **Cíl:** CI/CD pipeline pro build/test/deploy na Vercel/Netlify.
- **Role:** DevOps agent
- **Vstupy:** IMPLEMENTATION_ROADMAP.md
- **Výstup (DoD):** Pipeline v repu, passing build
- **Závislosti:** Sprint 3 hotový
- **Náročnost:** 2h

### Task 7.2: Monitoring a logging
- **Cíl:** Integrace Sentry, metrik (požadavky, latence, error rate), alerty.
- **Role:** DevOps agent
- **Vstupy:** Monitoring nástroje, API_DESIGN
- **Výstup (DoD):** Dashboard + alerting
- **Závislosti:** 7.1
- **Náročnost:** 2h

### Task 7.3: Smoke testing na produkci
- **Cíl:** Ověřit kritické flow po nasazení.
- **Role:** QA agent
- **Vstupy:** Production URL
- **Výstup (DoD):** Smoke test report, žádné P1 bugy
- **Závislosti:** 7.2
- **Náročnost:** 2h

---
## FÁZE 8: Dokumentace (4h)

### Task 8.1: Technická dokumentace
- **Cíl:** Popsat architekturu, moduly, API, deployment.
- **Role:** Architect agent
- **Vstupy:** Architektonické dokumenty, finální kód
- **Výstup (DoD):** Tech docs v /docs nebo research/06_outputs
- **Závislosti:** 2.1, Sprint 3
- **Náročnost:** 2h

### Task 8.2: Uživatelská dokumentace
- **Cíl:** Návod pro koncové uživatele (CRUD, fotky, AI, PDF).
- **Role:** Research agent
- **Vstupy:** UI, feature list
- **Výstup (DoD):** User guide (MD/Notion)
- **Závislosti:** 8.1
- **Náročnost:** 1h

### Task 8.3: Roadmapa v2+
- **Cíl:** Navrhnout rozšíření po MVP (vylepšení AI, mobilní app, další integrace).
- **Role:** PM agent
- **Vstupy:** Feature backlog, test report
- **Výstup (DoD):** Roadmapa v2+ s prioritami
- **Závislosti:** 8.2
- **Náročnost:** 1h

---
## Klíčové informace pro agenty
- **Tech stack:** Supabase (PostgreSQL, Auth, Storage, Edge Functions), React 18 + TypeScript, TanStack Query v5, shadcn/ui, Tailwind CSS, Google Gemini 2.5-flash
- **Cílový produkt:** Production-ready MVP sjednocené aplikace pro zahradnické/stavební firmy
- **Celková náročnost:** 110 hodin (~14 pracovních dní)
- **Prioritizace:** P1 (Kritická) → P2 (Vysoká) → P3 (Střední)
- **Závislosti:** P-01 blokuje P-02, P-02 blokuje P-03/P-04/P-05

## Formát tasků
Každý task má: Cíl, Role, Vstupy, Výstup (DoD), Závislosti, Náročnost.
