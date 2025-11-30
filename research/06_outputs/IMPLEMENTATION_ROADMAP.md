# Final Implementation Roadmap

## Přehled

Tento dokument obsahuje finální implementační plán pro sjednocenou aplikaci.

**Celková náročnost**: 110 hodin (~14 pracovních dní)  
**Přístup**: 3 sprinty (MVP → Enhanced → Production)

---

## Sprint 1: MVP Foundation (34h = 4.5 dne)

### Cíl

Funkční aplikace s core features: Zákazníci, Projekty, Fotodokumentace, Evidence práce

### Úkoly

#### Week 1: Day 1-2 (P-01: Terminologie, 8h)

- [ ] Backup produkční databáze
- [ ] SQL migrace: `clients` → `customers`, `orders` → `projects`
- [ ] Regenerace Supabase TypeScript typů
- [ ] Find & Replace v kódu (30 souborů)
- [ ] Aktualizace UI textů
- [ ] Testování CRUD operací
- [ ] Deploy migrace

#### Week 1: Day 2-3 (P-02: Data Migration MVP, 12h)

- [ ] Vytvoření tabulky `employees`
- [ ] Vytvoření tabulky `work_logs`
- [ ] Vytvoření tabulky `project_photos`
- [ ] RLS policies pro všechny 3 tabulky
- [ ] Supabase Storage bucket `project-photos`
- [ ] React Query hooks (`useEmployees`, `useWorkLogs`, `useProjectPhotos`)
- [ ] Testování insert/select/delete

#### Week 1: Day 4-5 (P-04: Fotodokumentace, 14h)

- [ ] Instalace `exifreader` package
- [ ] Implementace `extractExifData()` funkce
- [ ] Port `MobileUploader` komponenty z App2
- [ ] Implementace `useUploadPhoto()` hook
- [ ] Vytvoření `PhotoGallery` komponenty
- [ ] Integrace lightbox (`yet-another-react-lightbox`)
- [ ] Testování upload workflow (kamera + galerie)
- [ ] Testování EXIF extraction
- [ ] Testování GPS data

**Sprint 1 Deliverables**:

- ✅ Sjednocená terminologie
- ✅ 3 nové tabulky (employees, work_logs, project_photos)
- ✅ Funkční fotodokumentace s EXIF a GPS
- ✅ Mobilní upload workflow

---

## Sprint 2: Enhanced Features (48h = 6 dní)

### Cíl

Profesionální aplikace s AI, lepším layoutem a UX

### Úkoly

#### Week 2: Day 6 (P-06: Layout, 6h)

- [ ] Port `MainLayout`, `Sidebar`, `Header` z App2
- [ ] Aktualizace React Router (layout routes)
- [ ] Aktualizace navigačních odkazů
- [ ] Responsive sidebar (hamburger menu na mobilu)
- [ ] Testování navigace

#### Week 2: Day 7 (P-07: Formuláře, 8h)

- [ ] Vytvoření Zod schémat (`customer`, `project`, `service`)
- [ ] Refaktoring `AddClientDialog` → `CustomerDialog` (Zod + RHF)
- [ ] Refaktoring `AddOrderDialog` → `ProjectDialog` (Zod + RHF)
- [ ] Vytvoření reusable `FormField` komponenty
- [ ] Testování validací

#### Week 2: Day 8-9 (P-10: Responsivita, 10h)

- [ ] Responsive breakpoints (Tailwind config)
- [ ] Responsive sidebar → hamburger menu
- [ ] Responsive tabulky → cards na mobilu
- [ ] Touch optimalizace (větší touch targets)
- [ ] Testování na mobilu (iOS + Android)
- [ ] Testování na tabletu

#### Week 2: Day 9-10 (P-05: Data Model Fáze 2, 8h)

- [ ] Vytvoření tabulky `customer_addresses`
- [ ] Vytvoření tabulky `project_assignments`
- [ ] Vytvoření tabulky `project_schedule`
- [ ] Migrace existujících adres z `customers.address`
- [ ] Aktualizace `projects` tabulky (`site_address_id`)
- [ ] React Query hooks
- [ ] Testování

#### Week 2-3: Day 10-12 (P-03: AI Integrace, 16h)

- [ ] Vytvoření Edge Function `ai-chat`
- [ ] Implementace 8 AI tools
- [ ] System prompt definice
- [ ] Rate limiting implementace
- [ ] Audit log (activities tabulka)
- [ ] Klientský `useAI()` hook
- [ ] Aktualizace `AIAssistant` komponenty
- [ ] Testování všech tools
- [ ] Testování rate limiting

**Sprint 2 Deliverables**:

- ✅ Profesionální layout (App2 MainLayout)
- ✅ Standardizované formuláře (Zod + RHF)
- ✅ Mobilní responsivita
- ✅ 3 nové tabulky (addresses, assignments, schedule)
- ✅ AI asistent s 8 tools

---

## Sprint 3: Production Ready (28h = 3.5 dne)

### Cíl

Produkční aplikace s pokročilými funkcemi

### Úkoly

#### Week 3: Day 13 (P-05: Data Model Fáze 3, 6h)

- [ ] Vytvoření tabulky `shift_plans`
- [ ] Vytvoření tabulky `activities`
- [ ] Vytvoření tabulky `company`
- [ ] Vytvoření tabulky `user_roles`
- [ ] Triggers pro auto-logging aktivit
- [ ] React Query hooks
- [ ] Testování

#### Week 3: Day 13-14 (P-08: Autentizace, 10h)

- [ ] Vytvoření tabulky `user_roles`
- [ ] Aktualizace RLS policies (role-based)
- [ ] Frontend role checks (`useRole()` hook)
- [ ] Protected routes podle role
- [ ] Admin panel (správa uživatelů)
- [ ] Testování permissions

#### Week 3: Day 15-16 (P-09: PDF, 12h)

- [ ] Instalace `@react-pdf/renderer`
- [ ] Vytvoření PDF template pro nabídky
- [ ] Implementace `generateQuotePDF()` funkce
- [ ] Edge Function pro email (Resend API)
- [ ] UI tlačítka (Export PDF, Send Email)
- [ ] Testování PDF generování
- [ ] Testování email odesílání

**Sprint 3 Deliverables**:

- ✅ 4 nové tabulky (shifts, activities, company, user_roles)
- ✅ Role-based access control
- ✅ PDF export nabídek
- ✅ Email odesílání

---

## Deployment Checklist

### Pre-deployment

- [ ] Environment variables nastaveny (Supabase Dashboard)
- [ ] Database backup
- [ ] RLS policies otestovány
- [ ] Edge Functions deployed
- [ ] Storage buckets nakonfigurovány

### Deployment

- [ ] Build aplikace (`npm run build`)
- [ ] Deploy na hosting (Vercel/Netlify)
- [ ] Smoke testing na produkci
- [ ] Monitoring setup (Sentry)

### Post-deployment

- [ ] User acceptance testing
- [ ] Performance monitoring
- [ ] Bug tracking
- [ ] Dokumentace pro uživatele

---

## Rizika a mitigace

### Kritická rizika

1. **Ztráta dat při migraci** (P-01)
   - Mitigace: Backup + rollback plán + testování na kopii

2. **AI latence** (P-03)
   - Mitigace: Streaming responses + caching

3. **RLS policy chyby** (P-08)
   - Mitigace: Penetration testing + code review

---

## Success Metrics

### MVP (Sprint 1)

- ✅ Všechny CRUD operace fungují
- ✅ Fotky se nahrávají s EXIF daty
- ✅ Evidence práce funguje

### Enhanced (Sprint 2)

- ✅ AI asistent funguje (všech 8 tools)
- ✅ Aplikace je responzivní (mobil + tablet)
- ✅ Layout je profesionální

### Production (Sprint 3)

- ✅ RBAC funguje
- ✅ PDF export funguje
- ✅ Email odesílání funguje

---

## Časový plán

| Sprint | Týden | Dny | Hodiny | Deliverables |
|--------|-------|-----|--------|--------------|
| Sprint 1 | 1 | 1-5 | 34h | MVP |
| Sprint 2 | 2-3 | 6-12 | 48h | Enhanced |
| Sprint 3 | 3-4 | 13-16 | 28h | Production |
| **Total** | **3-4** | **16** | **110h** | **Full App** |

**Poznámka**: Při 7h/den = ~16 pracovních dní = ~3 týdny

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Celková náročnost** | 110 hodin |
| **Počet sprintů** | 3 |
| **Počet úkolů** | 10 problémů |
| **Nové tabulky** | 15 |
| **Nové komponenty** | 30+ |
| **AI tools** | 8 |
| **Časový rámec** | 3-4 týdny |
