# ⚠️ ARCHIVNÍ DOKUMENT

Tento dokument popisuje deployment instrukce pro P-02, které byly **již aplikovány** v databázi projektu "navrat-zahrad" (blkzkhwswxfjkfxarvzu).

**Aktuální stav:**
- ✅ Tabulky `employees`, `work_logs`, `project_photos` existují
- ✅ Storage bucket `project-photos` existuje
- ✅ RLS policies jsou aktivní
- ✅ TypeScript typy jsou vygenerovány

**Pro aktuální stav databáze viz:** `DATABASE_STATUS.md`

---

# P-02 Deployment Instructions

## Quick Deployment (3 kroky)

### Krok 1: Aplikuj SQL migrace ⚡

1. Otevři Supabase Dashboard:
   ```
   https://supabase.com/dashboard/project/bdaksvebilntrsmammtg/sql/new
   ```

2. Otevři soubor: `APPLY_P02_MIGRATIONS.sql`

3. Zkopíruj **celý obsah** souboru

4. Vlož do Supabase SQL Editoru

5. Klikni **"Run"** (nebo Ctrl+Enter)

6. Počkej na úspěšné dokončení (zelená checkmark)

### Krok 2: Regeneruj TypeScript typy 🔄

V terminálu (složka `app1`):

```bash
npx supabase login
# (pokud ještě nejsi přihlášený)

npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src/integrations/supabase/types.ts
```

**Alternativně** (pokud CLI nefunguje):
- Typy budou vygenerovány automaticky při prvním buildu
- Nebo použij existující typy (zatím bez employees, work_logs, project_photos)

### Krok 3: Restartuj dev server 🔄

```bash
# Zastav současný server (Ctrl+C)
npm run dev
```

---

## Ověření úspěšného nasazení ✅

### 1. Zkontroluj databázové tabulky

Supabase Dashboard > Database > Tables:
- [ ] `employees` existuje (8 sloupců)
- [ ] `work_logs` existuje (8 sloupců)
- [ ] `project_photos` existuje (13 sloupců)

### 2. Zkontroluj testovací data

SQL Editor (spusť dotaz):
```sql
SELECT * FROM employees;
-- Měl by vrátit 3 zaměstnance (Jan, Marie, Petr)

SELECT * FROM work_logs;
-- Měl by vrátit 3 work logy
```

### 3. Zkontroluj Storage bucket

Supabase Dashboard > Storage:
- [ ] Bucket `project-photos` existuje
- [ ] Public = false (🔒 privátní)

### 4. Zkontroluj TypeScript typy

Otevři `src/integrations/supabase/types.ts` a zkontroluj:
```typescript
// Měly by existovat tyto typy:
Tables<'employees'>
Tables<'work_logs'>
Tables<'project_photos'>
```

### 5. Zkontroluj React Query hooks

V browseru (F12 Console):
```javascript
// Testuj import hooks (v dev tools)
import { useEmployees } from './hooks/useEmployees';
// Neměla by být TypeScript chyba
```

---

## Troubleshooting 🔧

### Chyba: "relation employees does not exist"

**Příčina**: Migrace nebyly aplikovány

**Řešení**:
1. Zkontroluj, že jsi spustil `APPLY_P02_MIGRATIONS.sql` v Supabase SQL Editoru
2. Ověř, že skript dokončil bez chyb
3. Zkontroluj tabulky v Dashboard > Database

### Chyba: "Property 'employees' does not exist on type 'Tables'"

**Příčina**: TypeScript typy nejsou aktuální

**Řešení**:
1. Znovu spusť: `npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src/integrations/supabase/types.ts`
2. Restartuj TypeScript server v editoru (VS Code: Cmd+Shift+P > "TypeScript: Restart TS Server")
3. Restartuj dev server

### Chyba: "Bucket not found" při uploadu fotky

**Příčina**: Storage bucket nebyl vytvořen

**Řešení**:
1. Zkontroluj Dashboard > Storage
2. Pokud bucket neexistuje, spusť část 2 migračního skriptu (`APPLY_P02_MIGRATIONS.sql` řádky 152-176)

### Chyba: "Your account does not have the necessary privileges"

**Příčina**: Supabase CLI není autentizován

**Řešení**:
```bash
npx supabase login
# Otevře browser pro autentizaci
```

### Dev server nejde restartovat

**Řešení**:
```bash
# Zastav všechny procesy
# Windows: Ctrl+C v terminálu
# Nebo Task Manager > Node.js proces > End Task

# Vyčisti cache a restartuj
npm run dev
```

---

## Co se změnilo? 📝

Tyto změny byly již aplikovány (migrace 20251130021651 - p02_migrations).

### Databáze
- ✅ Přidány 3 nové tabulky: `employees`, `work_logs`, `project_photos`
- ✅ Vytvořeno 11 RLS policies
- ✅ Vytvořeno 5 indexů
- ✅ Vytvořeny 2 triggery (updated_at)
- ✅ Vložena testovací data (3 employees, 3 work logs)

### Storage
- ✅ Vytvořen bucket `project-photos` (privátní)
- ✅ Vytvořeny 3 RLS policies pro storage.objects

### Frontend
- ✅ Nakonfigurován React Query (QueryClientProvider v main.tsx)
- ✅ Vytvořeno 12 React Query hooks:
  - `useEmployees`, `useEmployee`, `useCreateEmployee`, `useUpdateEmployee`, `useDeleteEmployee`
  - `useWorkLogs`, `useCreateWorkLog`, `useUpdateWorkLog`, `useDeleteWorkLog`
  - `useProjectPhotos`, `useUploadPhoto`, `useDeletePhoto`

### TypeScript typy
- ✅ Přidány typy pro 3 nové tabulky
- ✅ Dokumentace pro regeneraci typů

---

## Další kroky 🚀

Po úspěšném nasazení:

1. **Testuj podle checklistu**: `TESTING_P02.md`
2. **Vytvoř UI komponenty** pro employees, work_logs, photos (P-06, P-07)
3. **Implementuj EXIF extraction** (P-04)
4. **Přidej thumbnail generování** (P-04)

---

**P-02 Fáze 1 (MVP) deployment guide** | Generated for project `bdaksvebilntrsmammtg`
