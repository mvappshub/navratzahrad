# Plán výzkumu pro sjednocení aplikací

## 1. ROZLOŽENÍ PROBLÉMU

Vytvořit dokument obsahující:

### 1.1 Inventarizace funkcí

- Kompletní seznam všech funkcí z App1, App2, App3
- Kategorizace podle funkčních domén (správa klientů, zakázky, finance, AI, fotodokumentace, atd.)
- Identifikace duplicitních funkcí napříč aplikacemi
- Identifikace unikátních funkcí každé aplikace

### 1.2 Analýza datových modelů

- Mapování všech entit a jejich vztahů z každé aplikace
- Identifikace překrývajících se entit (např. Client vs Customer, Order vs Project)
- Analýza datových typů a validací
- Identifikace chybějících vazeb nebo nekonzistencí

### 1.3 Technologická analýza

- Porovnání použitých technologií (Supabase vs mock data vs Google Gemini)
- Analýza UI komponent a jejich znovupoužitelnosti
- Identifikace architektonických vzorů (state management, routing, API komunikace)

## 2. INFORMAČNÍ MEZERY A JEJICH ŘEŠENÍ

### Mezera 1: Účel a cílová skupina aplikací

**Otázka**: Jaký je přesný účel každé aplikace a pro koho je určena?
**Interní řešení**: Na základě analýzy kódu:

- App1: CRM pro správu klientů a zakázek (obecné použití)
- App2: Systém pro zahradnické/stavební firmy (GreenKeep)
- App3: Jednoduchý nástroj pro správu zakázek s AI asistentem
**Předpoklad pro plán**: Cílová aplikace bude pro zahradnické/stavební firmy s komplexní správou projektů.

### Mezera 2: Priorita funkcí

**Otázka**: Které funkce jsou kritické a které nice-to-have?
**Interní řešení**: Prioritizace na základě komplexity a pokrytí:

- **Kritické (P1)**: Správa zakázek/projektů, klienti/zákazníci, základní rozpočtování
- **Vysoká (P2)**: Fotodokumentace, AI asistent, rozvrh/kalendář
- **Střední (P3)**: Zaměstnanci, pracovní výkazy, cenové nabídky
- **Nízká (P4)**: Pokročilé reporty, export dokumentů

### Mezera 3: Backend strategie

**Otázka**: Jaký backend použít pro sjednocenou aplikaci?
**Interní řešení**: Supabase z App1 je nejlepší volba:

- Má již hotové schéma databáze
- Podporuje real-time updates
- Má integraci s Edge Functions pro AI
- Je škálovatelný a moderní

### Mezera 4: AI integrace

**Otázka**: Která AI integrace je lepší - Supabase Edge Function nebo přímá Google Gemini?
**Interní řešení**: Kombinace obou:

- Google Gemini tool calling z App3 je pokročilejší
- Supabase Edge Function z App1 poskytuje bezpečnější API
- Řešení: Použít Supabase Edge Function s Google Gemini tool calling

## 3. STRATEGIE PROVEDENÍ

### Fáze 1: Sběr a kategorizace dat (2-3 dny)

**Krok 1.1**: Vytvoření Feature Matrix

- Vytvořit tabulku všech funkcí s kategoriemi
- Označit, ve které aplikaci je funkce implementována
- Ohodnotit kvalitu implementace (1-5)
- Přiřadit prioritu (P1-P4)

**Krok 1.2**: Vytvoření Data Model Comparison

- Vytvořit ER diagram pro každou aplikaci
- Vytvořit sjednocený ER diagram
- Identifikovat transformační pravidla

**Krok 1.3**: Vytvoření Component Inventory

- Seznam všech UI komponent z každé aplikace
- Kategorizace podle typu (forms, cards, tables, dialogs)
- Identifikace nejlepších implementací

### Fáze 2: Analýza a srovnání (3-4 dny)

**Krok 2.1**: Funkční analýza

- Pro každou kategorii funkcí vytvořit srovnávací dokument
- Identifikovat silné a slabé stránky každé implementace
- Doporučit nejlepší přístup pro sjednocenou aplikaci

**Krok 2.2**: Technická analýza

- Analýza state managementu (React Query usage, local state)
- Analýza routing strategií
- Analýza error handlingu a validací
- Analýza UI/UX vzorů

**Krok 2.3**: AI Capabilities Analysis

- Porovnání AI funkcí (App1 vs App3)
- Analýza tool calling mechanismů
- Identifikace možností rozšíření AI funkcí

### Fáze 3: Návrh sjednocené architektury (4-5 dní)

**Krok 3.1**: Definice cílové architektury

- Návrh struktury složek a souborů
- Definice naming conventions
- Návrh module boundaries

**Krok 3.2**: Návrh datového modelu

- Vytvoření finálního databázového schématu
- Definice migrační strategie
- Návrh API endpointů

**Krok 3.3**: Návrh komponentové architektury

- Definice shared komponent
- Návrh feature-specific komponent
- Definice props interfaces a type definitions

**Krok 3.4**: Návrh AI integrace

- Definice AI tools a jejich funkcí
- Návrh conversation flow
- Integrace s backend (Supabase Edge Functions)

## 4. DEFINOVÁNÍ PROBLÉMŮ A JEJICH ŘEŠENÍ

### Problém P-01: Duplicitní entity (Client vs Customer)

**Kategorie**: Datový model
**Priorita**: P1 (Kritická)
**Popis**: App1 používá "clients", App2 používá "customers" - obě reprezentují stejnou entitu
**Řešení**:

- Sjednotit na "customers" (více business-friendly)
- Vytvořit migrační skript pro přejmenování
- Definovat jednotné rozhraní Customer s všemi potřebnými poli z obou aplikací

### Problém P-02: Order vs Project terminologie

**Kategorie**: Datový model
**Priorita**: P1 (Kritická)
**Popis**: App1 používá "orders", App2 používá "projects", App3 používá "orders"
**Řešení**:

- Sjednotit na "projects" (lépe vystihuje dlouhodobější zakázky)
- Zachovat "order_number" jako "project_number"
- Vytvořit alias typy pro zpětnou kompatibilitu

### Problém P-03: Chybějící backend v App2

**Kategorie**: Architektura
**Priorita**: P1 (Kritická)
**Popis**: App2 má nejkomplexnější funkce, ale používá pouze mock data
**Řešení**:

- Rozšířit Supabase schéma z App1 o entity z App2
- Vytvořit migrace pro: employees, work_logs, shift_plans, photos, activities
- Implementovat Supabase queries pro všechny operace

### Problém P-04: Různé AI implementace

**Kategorie**: AI integrace
**Priorita**: P2 (Vysoká)
**Popis**: App1 má základní AI chat, App3 má pokročilý tool calling
**Řešení**:

- Portovat Google Gemini tool calling z App3 do Supabase Edge Function
- Rozšířit tools o funkce z App2 (work logs, photos, employees)
- Zachovat chat UI z App1 (lepší design)

### Problém P-05: Nekonzistentní UI komponenty

**Kategorie**: UI/UX
**Priorita**: P2 (Vysoká)
**Popis**: Všechny tři aplikace používají shadcn/ui, ale s různými customizacemi
**Řešení**:

- Vytvořit unified design system
- Standardizovat color palette (použít z App2 - má nejlepší barevné schéma)
- Sjednotit spacing, typography, border radius

### Problém P-06: Fotodokumentace

**Kategorie**: Funkce
**Priorita**: P2 (Vysoká)
**Popis**: App2 má fotodokumentaci s GPS a EXIF, App3 má galerii s lightbox
**Řešení**:

- Kombinovat obě implementace
- Použít Supabase Storage pro ukládání fotek
- Implementovat EXIF parsing a GPS tracking
- Použít lightbox UI z App3

### Problém P-07: Kalendář a rozvrh

**Kategorie**: Funkce
**Priorita**: P2 (Vysoká)
**Popis**: App2 má shift planning, App3 má task calendar
**Řešení**:

- Sjednotit do jednoho kalendářového view
- Rozlišit mezi tasks (úkoly projektu) a shifts (směny zaměstnanců)
- Použít react-day-picker z App1 jako základ

### Problém P-08: Rozpočtování a ceník

**Kategorie**: Funkce
**Priorita**: P1 (Kritická)
**Popis**: App1 má services catalog, App2 má price catalog, App3 má items
**Řešení**:

- Sjednotit na "catalog_items" s kategoriemi
- Podporovat různé jednotky (ks, m², hodina, měsíc)
- Implementovat quantity tracking z App1
- Přidat discount support z App2

### Problém P-09: Cenové nabídky (Quotes)

**Kategorie**: Funkce
**Priorita**: P3 (Střední)
**Popis**: Pouze App1 má quotes, ale chybí export do PDF
**Řešení**:

- Zachovat quotes systém z App1
- Přidat PDF export pomocí knihovny (např. jsPDF nebo react-pdf)
- Přidat email sending přes Supabase Edge Function

### Problém P-10: Pracovní výkazy

**Kategorie**: Funkce
**Priorita**: P3 (Střední)
**Popis**: Pouze App2 má work logs, ale není propojeno s projekty
**Řešení**:

- Implementovat work_logs tabulku v Supabase
- Propojit s projects a employees
- Vytvořit reporting view pro hodiny a náklady

## 5. KATEGORIZACE A PRIORITIZACE - ID SYSTÉM

### Funkční kategorie (F-XX)

**F-01: Správa zákazníků** (P1)

- F-01.1: CRUD operace pro zákazníky
- F-01.2: Adresy zákazníků (fakturační, realizační)
- F-01.3: Kontaktní údaje a poznámky
- F-01.4: Historie projektů zákazníka

**F-02: Správa projektů/zakázek** (P1)

- F-02.1: CRUD operace pro projekty
- F-02.2: Stavy projektů (plán, aktivní, hotovo, archiv)
- F-02.3: Přiřazení zákazníka a adresy realizace
- F-02.4: Časová osa projektu (start, end dates)
- F-02.5: Číslo projektu (auto-generování)

**F-03: Rozpočtování** (P1)

- F-03.1: Katalog položek (služby, materiály)
- F-03.2: Přidávání položek do projektu
- F-03.3: Množství, jednotky, ceny
- F-03.4: Slevy a DPH
- F-03.5: Výpočet celkové ceny
- F-03.6: Filtrování položek podle data (měsíční view)

**F-04: Fotodokumentace** (P2)

- F-04.1: Nahrávání fotek (web, mobile)
- F-04.2: EXIF data (datum, GPS)
- F-04.3: Galerie s lightbox
- F-04.4: Poznámky k fotkám
- F-04.5: Thumbnail generování

**F-05: AI Asistent** (P2)

- F-05.1: Chat interface
- F-05.2: Navigace aplikací
- F-05.3: Přidávání položek do rozpočtu
- F-05.4: Plánování úkolů
- F-05.5: Vyhledávání projektů
- F-05.6: Vytváření zákazníků

**F-06: Kalendář a úkoly** (P2)

- F-06.1: Zobrazení úkolů v kalendáři
- F-06.2: Přidávání/editace úkolů
- F-06.3: Opakující se úkoly
- F-06.4: Označení jako dokončeno

**F-07: Zaměstnanci** (P3)

- F-07.1: CRUD operace pro zaměstnance
- F-07.2: Hodinové sazby
- F-07.3: Aktivní/neaktivní status
- F-07.4: Přiřazení k projektům

**F-08: Pracovní výkazy** (P3)

- F-08.1: Zápis odpracovaných hodin
- F-08.2: Přiřazení k projektu a zaměstnanci
- F-08.3: Popis práce
- F-08.4: Reporting (hodiny, náklady)

**F-09: Rozvrh směn** (P3)

- F-09.1: Plánování směn zaměstnanců
- F-09.2: Přiřazení k projektům
- F-09.3: Časové rozmezí směn

**F-10: Cenové nabídky** (P3)

- F-10.1: Vytváření nabídek z projektu
- F-10.2: Stavy nabídek (draft, sent, accepted, rejected)
- F-10.3: Platnost nabídky
- F-10.4: Export do PDF
- F-10.5: Odeslání emailem

**F-11: Dashboard a přehledy** (P2)

- F-11.1: Statistiky (aktivní projekty, fotky, hodiny)
- F-11.2: Seznam projektů s filtry
- F-11.3: Aktivitní feed
- F-11.4: Rychlé akce

**F-12: Navigace a layout** (P1)

- F-12.1: Sidebar navigace
- F-12.2: Header s breadcrumbs
- F-12.3: Responsive design
- F-12.4: Dark mode support

### Technické kategorie (T-XX)

**T-01: Databáze a backend** (P1)

- T-01.1: Supabase setup a konfigurace
- T-01.2: Databázové schéma (migrace)
- T-01.3: Row Level Security policies
- T-01.4: Triggers a functions

**T-02: API a data fetching** (P1)

- T-02.1: React Query setup
- T-02.2: Custom hooks pro data fetching
- T-02.3: Optimistic updates
- T-02.4: Error handling

**T-03: Autentizace a autorizace** (P2)

- T-03.1: Supabase Auth setup
- T-03.2: Login/logout flow
- T-03.3: Role-based access control
- T-03.4: Protected routes

**T-04: File storage** (P2)

- T-04.1: Supabase Storage setup
- T-04.2: Upload fotek
- T-04.3: Thumbnail generování
- T-04.4: EXIF parsing

**T-05: AI integrace** (P2)

- T-05.1: Supabase Edge Function pro AI
- T-05.2: Google Gemini API integrace
- T-05.3: Tool calling implementation
- T-05.4: Conversation history management

**T-06: UI komponenty** (P1)

- T-06.1: shadcn/ui setup
- T-06.2: Custom theme konfigurace
- T-06.3: Shared komponenty
- T-06.4: Form handling (react-hook-form + zod)

**T-07: Routing** (P1)

- T-07.1: React Router setup
- T-07.2: Route definitions
- T-07.3: URL state management
- T-07.4: 404 handling

**T-08: State management** (P2)

- T-08.1: React Query pro server state
- T-08.2: React Context pro global UI state
- T-08.3: URL state pro filters
- T-08.4: Local storage pro preferences

**T-09: Testing** (P4)

- T-09.1: Unit tests setup
- T-09.2: Integration tests
- T-09.3: E2E tests

**T-10: Deployment** (P3)

- T-10.1: Build konfigurace
- T-10.2: Environment variables
- T-10.3: CI/CD pipeline
- T-10.4: Hosting setup

### Okrajové případy (E-XX)

Každý identifikovaný okrajový případ (E-XX) musí být explicitně analyzován. Během výzkumu bude ke každému E-XX přiřazena vazba na konkrétní funkční požadavky (F-XX) a technické úkoly (T-XX), které zajistí jeho ošetření. Cílem je zajistit, aby žádný okrajový případ nezůstal bez navrženého řešení v cílové architektuře.

**E-01: Prázdné stavy**

- E-01.1: Žádní zákazníci
- E-01.2: Žádné projekty
- E-01.3: Žádné položky v rozpočtu
- E-01.4: Žádné fotky

**E-02: Chybové stavy**

- E-02.1: Selhání načtení dat
- E-02.2: Selhání uložení
- E-02.3: Síťové chyby
- E-02.4: Validační chyby

**E-03: Datové limity**

- E-03.1: Maximální velikost fotky
- E-03.2: Maximální počet položek v rozpočtu
- E-03.3: Délka textových polí
- E-03.4: Formát číselných hodnot

**E-04: Konfliktní operace**

- E-04.1: Smazání zákazníka s projekty
- E-04.2: Smazání projektu s fotkami
- E-04.3: Smazání zaměstnance s výkazy
- E-04.4: Změna ceny položky v katalogu

**E-05: Offline režim**

- E-05.1: Detekce offline stavu
- E-05.2: Zobrazení upozornění
- E-05.3: Omezení funkcí
- E-05.4: Synchronizace po obnovení spojení

**E-06: Mobilní zařízení**

- E-06.1: Touch interactions
- E-06.2: Responsive layout
- E-06.3: Nahrávání fotek z kamery
- E-06.4: GPS tracking

**E-07: Výkonnostní limity**

- E-07.1: Velké množství projektů (>1000)
- E-07.2: Velké množství fotek (>10000)
- E-07.3: Dlouhé seznamy položek
- E-07.4: Komplexní filtry

**E-08: Bezpečnost**

- E-08.1: SQL injection prevence
- E-08.2: XSS prevence
- E-08.3: CSRF protection
- E-08.4: Rate limiting

## 6. KRITÉRIA ÚSPĚCHU

### Úplnost výzkumu

- ✅ Všechny funkce ze všech tří aplikací jsou zdokumentovány
- ✅ Všechny datové modely jsou zmapovány a porovnány
- ✅ Všechny technické přístupy jsou analyzovány
- ✅ Všechny problémy jsou identifikovány a mají navržené řešení

### Kvalita analýzy

- ✅ Každá funkce má přiřazenou prioritu (P1-P4)
- ✅ Každý problém má ID (P-XX), kategorii a řešení
- ✅ Každá funkce má ID (F-XX) a technická implementace má ID (T-XX)
- ✅ Okrajové případy jsou identifikovány (E-XX)

### Akčnost plánu

- ✅ Plán obsahuje konkrétní kroky, ne jen obecné popisy
- ✅ Každý krok má odhadovanou časovou náročnost
- ✅ Kroky jsou seřazeny logicky s ohledem na závislosti
- ✅ Plán je dostatečně detailní pro zahájení implementace

### Dokumentace

- ✅ Všechny dokumenty jsou v Markdown formátu
- ✅ Dokumenty obsahují diagramy (ER diagramy, flow charts)
- ✅ Dokumenty jsou strukturované a snadno čitelné
- ✅ Dokumenty obsahují odkazy na relevantní soubory v kódu

### Sjednocení

- ✅ Definována jednotná terminologie
- ✅ Definován jednotný datový model
- ✅ Definována jednotná architektura
- ✅ Definovány migrační strategie

## 7. VÝSTUPY VÝZKUMU

Výzkum vytvoří následující dokumenty:

1. **FEATURE_MATRIX.md** - Tabulka všech funkcí s hodnocením a prioritami
2. **DATA_MODEL_UNIFIED.md** - Sjednocený datový model s ER diagramem
3. **COMPONENT_INVENTORY.md** - Seznam všech komponent s doporučeními
4. **ARCHITECTURE_PROPOSAL.md** - Návrh cílové architektury
5. **MIGRATION_STRATEGY.md** - Strategie migrace dat a kódu
6. **AI_INTEGRATION_DESIGN.md** - Detailní návrh AI integrace
7. **PROBLEMS_AND_SOLUTIONS.md** - Kompletní seznam problémů a řešení
8. **IMPLEMENTATION_ROADMAP.md** - Roadmap implementace s časovými odhady
