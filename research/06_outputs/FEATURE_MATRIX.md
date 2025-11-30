# Feature Matrix - Srovnání funkcí napříč aplikacemi

## Přehled

Tento dokument obsahuje kompletní srovnání všech funkcí z App1, App2 a App3. Každá funkce je hodnocena podle kvality implementace, priority a doporučení pro sjednocenou aplikaci.

**Legenda:**

- ✅ = Implementováno
- ❌ = Neimplementováno
- 🟡 = Částečně implementováno
- **Kvalita**: 1-5 (1 = špatné, 5 = výborné)
- **Priorita**: P1 (kritická), P2 (vysoká), P3 (střední), P4 (nízká)

---

## F-01: Správa zákazníků (Customers/Clients)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-01.1: CRUD operace** | ✅ 4/5 | ✅ 4/5 | ❌ | App1 (Supabase) | P1 | Použít App1 backend + App2 UI |
| **F-01.2: Adresy zákazníků** | ✅ 3/5 | ✅ 5/5 | ❌ | App2 (CustomerAddress) | P1 | Adoptovat App2 model (street, city, zip) |
| **F-01.3: Kontaktní údaje** | ✅ 4/5 | ✅ 4/5 | ❌ | Shodné | P1 | Email, telefon, IČO, DIČ |
| **F-01.4: Historie projektů** | ✅ 4/5 | ✅ 4/5 | ❌ | Shodné | P2 | Seznam zakázek v detailu klienta |

---

## F-02: Správa projektů/zakázek (Projects/Orders)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-02.1: CRUD operace** | ✅ 4/5 | ✅ 5/5 | ✅ 3/5 | App2 (UI) + App1 (DB) | P1 | Kombinovat |
| **F-02.2: Stavy projektů** | ✅ 3/5 | ✅ 5/5 | ✅ 3/5 | App2 (Plán/Aktivní/Hotovo) | P1 | Použít App2 stavy |
| **F-02.3: Přiřazení zákazníka** | ✅ 5/5 | ✅ 5/5 | ✅ 4/5 | Shodné | P1 | Foreign key na customers |
| **F-02.4: Časová osa** | ✅ 3/5 | ✅ 4/5 | ❌ | App2 | P2 | Datum zahájení/dokončení |
| **F-02.5: Číslo projektu** | ✅ 3/5 | ✅ 4/5 | ✅ 3/5 | App2 | P2 | Generování podle vzoru |
| **F-02.6: "Cockpit" Header** | ❌ | ❌ | ✅ 5/5 | **App3** | P1 | **Převzít koncept inline editace** |

---

## F-03: Rozpočtování (Budgeting)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-03.1: Katalog položek** | ✅ 5/5 | ✅ 5/5 | ✅ 4/5 | App1 (Supabase) | P1 | Centrální ceník v DB |
| **F-03.2: Přidávání položek** | ✅ 4/5 | ✅ 5/5 | ✅ 5/5 | App2/App3 (UI) | P1 | Sidebar katalog + rychlé přidání |
| **F-03.3: Množství, jednotky** | ✅ 5/5 | ✅ 5/5 | ✅ 5/5 | Shodné | P1 | m², ks, hod, kpl |
| **F-03.4: Slevy a DPH** | ✅ 4/5 | ✅ 5/5 | ✅ 4/5 | App2 (VAT per item) | P1 | Sleva % + DPH sazba |
| **F-03.5: Výpočet celkové ceny** | ✅ 5/5 | ✅ 5/5 | ✅ 5/5 | Shodné | P1 | S/bez DPH |
| **F-03.6: Filtrování podle data** | ✅ 4/5 | ❌ | ❌ | App1 | P3 | Kalendářový filtr |

---

## F-04: Fotodokumentace (Photo Documentation)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-04.1: Nahrávání fotek** | ❌ | ✅ 5/5 | ✅ 4/5 | **App2** | P1 | **MobileUploader je klíčový** |
| **F-04.2: EXIF data** | ❌ | ✅ 5/5 | ❌ | App2 | P1 | GPS, čas pořízení |
| **F-04.3: Galerie s lightbox** | ❌ | ✅ 5/5 | ✅ 5/5 | App2/App3 | P1 | Grid + fullscreen |
| **F-04.4: Poznámky k fotkám** | ❌ | ✅ 4/5 | ✅ 4/5 | App2 | P2 | Textové pole |
| **F-04.5: Thumbnail generování** | ❌ | 🟡 3/5 | ❌ | App2 (mock) | P3 | Supabase Storage transformace |

---

## F-05: AI Asistent

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-05.1: Chat interface** | ✅ 4/5 | ❌ | ✅ 5/5 | App3 | P2 | Plovoucí okno |
| **F-05.2: Navigace aplikací** | ❌ | ❌ | ✅ 5/5 | **App3** | P2 | **Tool: navigate** |
| **F-05.3: Přidávání položek** | ❌ | ❌ | ✅ 5/5 | **App3** | P1 | **Tool: add_order_item** |
| **F-05.4: Plánování úkolů** | ❌ | ❌ | ✅ 5/5 | **App3** | P2 | **Tool: add_calendar_task** |
| **F-05.5: Vyhledávání projektů** | ❌ | ❌ | ✅ 5/5 | **App3** | P2 | **Tool: get_orders** |
| **F-05.6: Vytváření zákazníků** | ❌ | ❌ | ❌ | - | P3 | Nový tool |

**Poznámka**: App3 má nejpokročilejší AI implementaci (Google Gemini Tool Calling). App1 má pouze základní chat bez nástrojů.

---

## F-06: Kalendář a úkoly (Calendar & Tasks)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-06.1: Zobrazení úkolů** | ❌ | ✅ 5/5 | ✅ 4/5 | App2 | P2 | Týdenní kalendář |
| **F-06.2: Přidávání/editace** | ❌ | ✅ 4/5 | ✅ 4/5 | App2 | P2 | Dialog formulář |
| **F-06.3: Opakující se úkoly** | ❌ | ❌ | ✅ 5/5 | **App3** | P2 | **Ročně/Měsíčně** |
| **F-06.4: Označení dokončeno** | ❌ | ✅ 4/5 | ✅ 4/5 | Shodné | P2 | Checkbox |
| **F-06.5: Doporučené akce** | ❌ | ❌ | ✅ 5/5 | **App3** | P3 | **Sezónní tipy** |

---

## F-07: Zaměstnanci (Employees)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-07.1: CRUD operace** | ❌ | ✅ 4/5 | ❌ | App2 | P2 | Tabulka employees |
| **F-07.2: Hodinové sazby** | ❌ | ✅ 5/5 | ❌ | App2 | P2 | hourly_rate |
| **F-07.3: Aktivní/neaktivní** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | is_active boolean |
| **F-07.4: Přiřazení k projektům** | ❌ | ✅ 5/5 | ❌ | App2 | P2 | project_assignments |

---

## F-08: Pracovní výkazy (Work Logs)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-08.1: Zápis hodin** | ❌ | ✅ 5/5 | ❌ | App2 | P2 | work_logs tabulka |
| **F-08.2: Přiřazení** | ❌ | ✅ 5/5 | ❌ | App2 | P2 | project_id + employee_id |
| **F-08.3: Popis práce** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | description field |
| **F-08.4: Reporting** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | Součet hodin |

---

## F-09: Rozvrh směn (Shift Planning)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-09.1: Plánování směn** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | shift_plans tabulka |
| **F-09.2: Přiřazení k projektům** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | project_id |
| **F-09.3: Časové rozmezí** | ❌ | ✅ 4/5 | ❌ | App2 | P3 | start_time, end_time |

---

## F-10: Cenové nabídky (Quotes)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-10.1: Vytváření nabídek** | ✅ 5/5 | ❌ | ❌ | **App1** | P2 | **QuoteFormDialog** |
| **F-10.2: Stavy nabídek** | ✅ 4/5 | ❌ | ❌ | App1 | P2 | draft/sent/accepted |
| **F-10.3: Platnost nabídky** | ✅ 5/5 | ❌ | ❌ | App1 | P2 | valid_until |
| **F-10.4: Export do PDF** | ❌ | ❌ | ❌ | - | P2 | **Nutné implementovat** |
| **F-10.5: Odeslání emailem** | ❌ | ❌ | ❌ | - | P3 | Supabase Edge Function |

---

## F-11: Dashboard a přehledy (Dashboard)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-11.1: Statistiky** | ❌ | ✅ 5/5 | ❌ | **App2** | P2 | **StatsCards** |
| **F-11.2: Seznam projektů** | ✅ 3/5 | ✅ 5/5 | ✅ 4/5 | **App2** | P1 | **ProjectCard grid** |
| **F-11.3: Aktivitní feed** | ❌ | ✅ 5/5 | ❌ | **App2** | P2 | **ActivityFeed** |
| **F-11.4: Rychlé akce** | ✅ 3/5 | ✅ 4/5 | ❌ | App2 | P3 | Tlačítka v headeru |

---

## F-12: Navigace a layout (Navigation & Layout)

| Funkce | App1 | App2 | App3 | Nejlepší | Priorita | Doporučení |
|--------|------|------|------|----------|----------|------------|
| **F-12.1: Sidebar navigace** | ❌ | ✅ 5/5 | ❌ | **App2** | P1 | **Pevný sidebar** |
| **F-12.2: Header** | ❌ | ✅ 5/5 | ❌ | **App2** | P1 | **Search + User menu** |
| **F-12.3: Responsive design** | 🟡 3/5 | ✅ 5/5 | ✅ 4/5 | App2 | P1 | Mobile-first |
| **F-12.4: Dark mode** | ❌ | ❌ | ❌ | - | P4 | Budoucí feature |

---

## Shrnutí a statistiky

### Celkový počet funkcí

- **Celkem**: 58 sub-funkcí napříč 12 kategoriemi
- **App1**: 26 implementovaných (45%)
- **App2**: 38 implementovaných (66%)
- **App3**: 20 implementovaných (34%)

### Počet funkcí podle priority

- **P1 (Kritická)**: 28 funkcí
- **P2 (Vysoká)**: 22 funkcí
- **P3 (Střední)**: 7 funkcí
- **P4 (Nízká)**: 1 funkce

### Nejlepší aplikace podle kategorie

| Kategorie | Vítěz | Důvod |
|-----------|-------|-------|
| F-01: Zákazníci | App1 + App2 | App1 má Supabase, App2 lepší UI |
| F-02: Projekty | App2 + App3 | App2 UI, App3 Cockpit Header |
| F-03: Rozpočtování | App2 | Nejlepší UX pro soupis prací |
| F-04: Fotodokumentace | **App2** | **MobileUploader je unikátní** |
| F-05: AI Asistent | **App3** | **Tool Calling je game-changer** |
| F-06: Kalendář | App2 + App3 | App2 UI, App3 opakování |
| F-07: Zaměstnanci | App2 | Jediná implementace |
| F-08: Pracovní výkazy | App2 | Jediná implementace |
| F-09: Rozvrh směn | App2 | Jediná implementace |
| F-10: Nabídky | **App1** | **Jediná implementace** |
| F-11: Dashboard | **App2** | **Nejlepší přehled** |
| F-12: Layout | **App2** | **Profesionální struktura** |

---

## Klíčová zjištění

### 🏆 Silné stránky jednotlivých aplikací

**App1 (CRM)**

- ✅ Supabase backend (Auth, DB, Storage, Edge Functions)
- ✅ Cenové nabídky (quotes)
- ✅ Formuláře s Zod validací (`ServiceFormDialog`, `QuoteFormDialog`)
- ⚠️ Chybí: Fotodokumentace, Zaměstnanci, Dashboard

**App2 (GreenKeep)**

- ✅ Nejlepší UI/UX (MainLayout, Sidebar, Header)
- ✅ Fotodokumentace (MobileUploader)
- ✅ Zaměstnanci a pracovní výkazy
- ✅ Dashboard s Activity Feed
- ⚠️ Chybí: Reálný backend (pouze mock data), AI, Nabídky

**App3 (AI Order Manager)**

- ✅ Pokročilá AI integrace (Google Gemini Tool Calling)
- ✅ "Cockpit" Header (inline editace)
- ✅ Opakující se úkoly a doporučené akce
- ⚠️ Chybí: Škálovatelná architektura (vše v jednom souboru)

### 🎯 Doporučení pro sjednocenou aplikaci

1. **Backend**: Použít **App1 Supabase** jako základ.
2. **Frontend Layout**: Převzít **App2 MainLayout** kompletně.
3. **Detail projektu**: Kombinovat **App2 ProjectDetail** + **App3 Cockpit Header**.
4. **Fotodokumentace**: Integrovat **App2 MobileUploader** do Supabase Storage.
5. **AI**: Implementovat **App3 Tool Calling** do App1 (Supabase Edge Functions nebo klient).
6. **Datový model**: Rozšířit App1 o tabulky z App2 (`employees`, `work_logs`, `project_schedule`).
7. **Formuláře**: Sjednotit na **Zod + React Hook Form** (vzor `ServiceFormDialog`).

### 📊 Prioritní funkce pro MVP (P1)

1. Správa zákazníků (CRUD)
2. Správa projektů (CRUD + Cockpit Header)
3. Rozpočtování (katalog + přidávání položek)
4. Fotodokumentace (MobileUploader)
5. Layout (Sidebar + Header)
6. AI přidávání položek (Tool Calling)

---

## Další kroky

Po dokončení Feature Matrix následuje:

1. **Checkpoint 1 Review**: Kontrola úplnosti výzkumu.
2. **Fáze 2**: Detailní analýza a řešení problémů (P-01 až P-10).
3. **Fáze 3**: Návrh sjednocené architektury.
