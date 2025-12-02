# P-02 Testing Checklist

References: research/04_problems/P02_DATA_MIGRATION.md (lines 405-476)

## ✅ Stav implementace

**Tabulky z P-02 jsou IMPLEMENTOVANÉ v databázi:**
- ✅ `employees` - existuje, RLS aktivní, 1 řádek
- ✅ `work_logs` - existuje, RLS aktivní, 0 řádků
- ✅ `project_photos` - existuje, RLS aktivní, 0 řádků

**Migrace aplikována:** 20251130021651 (p02_migrations)

Tyto testy lze spustit bez dalších úprav databáze.

---

## Příprava

1. ✅ SQL migrace již aplikovány (p02_migrations)
2. ✅ Regeneruj TypeScript typy: `npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src/integrations/supabase/types.ts`
3. ✅ Restartuj dev server: `npm run dev`

Pokud potřebujete znovu aplikovat migrace, použijte Supabase Dashboard nebo CLI.

## SQL testy (Supabase Dashboard > SQL Editor)

### Test 1: Employees CRUD

- [ ] Vytvoř zaměstnance (INSERT)

```sql
INSERT INTO employees (name, email, phone, hourly_rate, is_active)
VALUES ('Test User', 'test@test.cz', '+420 123 456 789', 300.00, true);
```

- [ ] Načti seznam zaměstnanců (SELECT)

```sql
SELECT * FROM employees WHERE is_active = true ORDER BY name;
```

- [ ] Aktualizuj hodinovou sazbu (UPDATE)

```sql
UPDATE employees SET hourly_rate = 350.00 WHERE email = 'test@test.cz';
```

- [ ] Deaktivuj zaměstnance (UPDATE is_active = false)

```sql
UPDATE employees SET is_active = false WHERE email = 'test@test.cz';
```

- [ ] Ověř trigger updated_at (kontrola timestamp)

```sql
SELECT name, created_at, updated_at FROM employees WHERE email = 'test@test.cz';
-- updated_at should be newer than created_at after UPDATE
```

### Test 2: Work Logs CRUD

- [ ] Vytvoř work log pro existující projekt + zaměstnance

```sql
INSERT INTO work_logs (project_id, employee_id, date, hours, description)
VALUES (
  (SELECT id FROM projects LIMIT 1),
  (SELECT id FROM employees WHERE email = 'jan.novak@firma.cz'),
  CURRENT_DATE,
  8.0,
  'Test work log'
);
```

- [ ] Načti work logy s JOIN na employees (ověř relaci)

```sql
SELECT
  wl.date,
  wl.hours,
  wl.description,
  e.name as employee_name,
  p.title as project_name
FROM work_logs wl
JOIN employees e ON wl.employee_id = e.id
JOIN projects p ON wl.project_id = p.id
ORDER BY wl.date DESC;
```

- [ ] Aktualizuj počet hodin

```sql
UPDATE work_logs SET hours = 7.5
WHERE description = 'Test work log';
```

- [ ] Smaž work log

```sql
DELETE FROM work_logs WHERE description = 'Test work log';
```

- [ ] Ověř CASCADE delete (smaž projekt, work logy zmizí)

```sql
-- WARNING: This will delete project and all related work logs!
-- Only test with a test project
DELETE FROM projects WHERE id = 'test-project-id';
-- Verify work logs are also deleted
SELECT * FROM work_logs WHERE project_id = 'test-project-id';
-- Should return 0 rows
```

- [ ] Ověř RESTRICT delete (nelze smazat zaměstnance s work logy)

```sql
-- This should FAIL with foreign key constraint error
DELETE FROM employees WHERE email = 'jan.novak@firma.cz';
-- Expected error: violates foreign key constraint
```

### Test 3: Project Photos metadata

- [ ] Vytvoř záznam v project_photos (bez Storage upload)

```sql
INSERT INTO project_photos (project_id, storage_path, note, file_size_bytes, mime_type)
VALUES (
  (SELECT id FROM projects LIMIT 1),
  'test/photo.jpg',
  'Test photo',
  1024000,
  'image/jpeg'
);
```

- [ ] Načti fotky projektu

```sql
SELECT * FROM project_photos
WHERE project_id = (SELECT id FROM projects LIMIT 1)
ORDER BY taken_at_server DESC;
```

- [ ] Smaž fotku

```sql
DELETE FROM project_photos WHERE storage_path = 'test/photo.jpg';
```

- [ ] Ověř CASCADE delete (smaž projekt, fotky zmizí)

```sql
-- WARNING: This will delete project and all related photos!
-- Only test with a test project
DELETE FROM projects WHERE id = 'test-project-id';
-- Verify photos are also deleted
SELECT * FROM project_photos WHERE project_id = 'test-project-id';
-- Should return 0 rows
```

### Test 4: RLS Policies

- [ ] Ověř SELECT policy (authenticated users vidí data)

```sql
-- Run this in Supabase SQL Editor (authenticated context)
SELECT * FROM employees;
SELECT * FROM work_logs;
SELECT * FROM project_photos;
-- All should return data
```

- [ ] Ověř INSERT policy (authenticated users mohou vytvářet)

```sql
-- Should succeed for authenticated users
INSERT INTO employees (name, email) VALUES ('RLS Test', 'rls@test.cz');
```

- [ ] Ověř DELETE policy pro fotky (pouze uploader)

```sql
-- This test requires actual auth.uid() context
-- Test via UI using useDeletePhoto hook
```

## React Query hooks testy (Browser Console)

### Test 5: useEmployees

```typescript
// V komponentě:
const { data: employees, isLoading } = useEmployees();
console.log("Employees:", employees);
```

- [ ] Data se načtou
- [ ] isLoading funguje
- [ ] Cache funguje (druhé volání je instant)

### Test 6: useCreateEmployee

```typescript
const createEmployee = useCreateEmployee();
createEmployee.mutate({
  name: "Test User",
  email: "test@test.cz",
  hourly_rate: 300,
});
```

- [ ] Zaměstnanec se vytvoří
- [ ] Toast notifikace se zobrazí
- [ ] Seznam se automaticky aktualizuje (invalidation)

### Test 7: useWorkLogs

```typescript
const { data: workLogs } = useWorkLogs(projectId);
console.log("Work logs:", workLogs);
```

- [ ] Data obsahují JOIN s employees (employee.name)
- [ ] Řazení podle date DESC funguje

### Test 8: useProjectPhotos

```typescript
const { data: photos } = useProjectPhotos(projectId);
console.log("Photos:", photos);
```

- [ ] Každá fotka má `url` property (Storage public URL)
- [ ] URL je validní (lze otevřít v browseru)

### Test 9: useUploadPhoto

```typescript
const uploadPhoto = useUploadPhoto();
uploadPhoto.mutate({
  file: selectedFile,
  projectId: "xxx",
  metadata: { note: "Test fotka" },
});
```

- [ ] Soubor se nahraje do Storage
- [ ] DB záznam se vytvoří
- [ ] file_size_bytes a mime_type jsou správně
- [ ] Seznam fotek se aktualizuje

## Storage testy (Supabase Dashboard > Storage)

### Test 10: Storage bucket

- [ ] Bucket `project-photos` existuje
- [ ] Bucket je private (public = false)
- [ ] RLS policies jsou aktivní

### Test 11: Upload/Delete

- [ ] Upload fotky přes UI (useUploadPhoto)
- [ ] Fotka je viditelná v Storage bucketu
- [ ] Struktura: `{projectId}/{timestamp}_{random}.jpg`
- [ ] Smazání fotky (useDeletePhoto) odstraní i Storage soubor

## Závěrečné ověření

- [ ] Všechny 3 tabulky existují v DB
- [ ] RLS policies fungují
- [ ] Foreign keys fungují (CASCADE/RESTRICT)
- [ ] Indexy jsou vytvořeny
- [ ] Triggery fungují (updated_at)
- [ ] React Query hooks fungují
- [ ] Storage bucket funguje
- [ ] TypeScript typy jsou aktuální

## Známé limitace (budou řešeny v dalších fázích)

- ❌ EXIF extraction není implementována (P-04)
- ❌ Thumbnail generování není implementováno (P-04)
- ❌ UI komponenty pro employees/work_logs/photos nejsou vytvořeny (P-06, P-07)
- ❌ Optimistic updates nejsou implementovány (budoucí enhancement)

## Troubleshooting

### TypeScript chyby po regeneraci typů

Pokud se objeví TypeScript chyby typu `Property 'employees' does not exist on type 'Tables'`:

1. Ověř, že migrace byly aplikovány: zkontroluj Supabase Dashboard > Database
2. Znovu spusť: `npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src/integrations/supabase/types.ts`
3. Restartuj TypeScript server v editoru (VS Code: Cmd+Shift+P > "TypeScript: Restart TS Server")

### RLS policy chyby

Pokud se objeví chyby typu "new row violates row-level security policy":

1. Ověř, že jsi přihlášený uživatel (auth.uid() není null)
2. Zkontroluj RLS policies v Supabase Dashboard > Authentication > Policies
3. Ověř, že policies jsou povoleny (ENABLE ROW LEVEL SECURITY)

### Storage upload chyby

Pokud upload selže s chybou "Bucket not found" nebo "Access denied":

1. Ověř, že bucket existuje: Supabase Dashboard > Storage
2. Zkontroluj RLS policies na storage.objects
3. Ověř, že bucket name je přesně `project-photos` (ne `project_photos`)
