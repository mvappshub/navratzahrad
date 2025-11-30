# P-02: Migrace dat z App2

## 1. Popis problému

**Co je problém?**
App2 (GreenKeep) obsahuje nejkomplexnější funkce a nejlepší UI/UX, ale používá pouze mock data. Všechna data jsou hardcodována v TypeScript souborech (`mock-data.ts`) a nejsou perzistentní.

**Proč je to problém?**

- App2 nemůže být použita v produkci bez reálného backendu
- Cenné funkce (zaměstnanci, pracovní výkazy, fotodokumentace) jsou nepoužitelné
- Nelze testovat s reálnými daty
- Chybí autentizace a autorizace

**Jaký je dopad?**

- **Vysoký**: Blokuje využití nejlepších funkcí App2
- **Priorita**: P1 (Kritická) - nutné pro MVP sjednocené aplikace

---

## 2. Současný stav

### Jak to řeší App1?

- **Backend**: Supabase (PostgreSQL databáze)
- **Tabulky**: `clients`, `orders`, `services`, `order_services`, `quotes`
- **Auth**: Supabase Auth (email/password)
- **Storage**: Supabase Storage (připraveno, ale nepoužito)
- **Kvalita**: Produkční, škálovatelné řešení

### Jak to řeší App2?

- **Backend**: Žádný (pouze mock data)
- **Mock data**: `lib/mock-data.ts` (~500 řádků)
- **Entity**: 14 TypeScript interfaces
  - `Company`, `User`, `Employee`, `Customer`, `CustomerAddress`
  - `Project`, `ProjectAssignment`, `PriceCatalogItem`, `ProjectPriceItem`
  - `ProjectScheduleItem`, `WorkLog`, `ShiftPlan`, `Photo`, `Activity`
- **Kvalita**: Pouze pro demo/prototyp

### Jak to řeší App3?

- **Backend**: Žádný (in-memory state)
- **Data**: Hardcodovaná v komponentě
- **Kvalita**: Pouze pro prototyp

---

## 3. Chybějící tabulky v App1

Porovnání App1 (Supabase) vs App2 (Mock data):

| Entita App2 | Existuje v App1? | Akce |
|-------------|------------------|------|
| `Company` | ❌ | **Vytvořit** - Informace o firmě (naše firma) |
| `User` | ✅ | Existuje (Supabase Auth) |
| `Employee` | ❌ | **Vytvořit** - Zaměstnanci firmy |
| `Customer` | ✅ | Existuje jako `clients` (přejmenovat na `customers`) |
| `CustomerAddress` | 🟡 | **Rozšířit** - `clients` má pouze 1 adresu, App2 má oddělenou tabulku |
| `Project` | ✅ | Existuje jako `orders` (přejmenovat na `projects`) |
| `ProjectAssignment` | ❌ | **Vytvořit** - Přiřazení zaměstnanců k projektům |
| `PriceCatalogItem` | ✅ | Existuje jako `services` |
| `ProjectPriceItem` | ✅ | Existuje jako `order_services` |
| `ProjectScheduleItem` | ❌ | **Vytvořit** - Plánované termíny projektu |
| `WorkLog` | ❌ | **Vytvořit** - Evidence odpracovaných hodin |
| `ShiftPlan` | ❌ | **Vytvořit** - Rozvrh směn zaměstnanců |
| `Photo` | ❌ | **Vytvořit** - Fotodokumentace projektů |
| `Activity` | ❌ | **Vytvořit** - Audit log aktivit |

**Shrnutí**:

- ✅ Existuje: 4 tabulky (s úpravami)
- ❌ Chybí: 10 tabulek

---

## 4. Možná řešení

### Řešení A: Kompletní migrace (všechny tabulky)

**Popis**: Vytvořit všechny chybějící tabulky v Supabase podle App2 modelu

**Pros**:

- ✅ Plná funkčnost App2 v produkci
- ✅ Žádná ztráta funkcí
- ✅ Konzistentní datový model
- ✅ Připraveno pro budoucí rozšíření

**Cons**:

- ❌ Vysoká náročnost (10 nových tabulek)
- ❌ Nutné vytvořit RLS policies pro všechny tabulky
- ❌ Nutné implementovat všechny CRUD operace

**Náročnost**: 20 hodin

- 8h: SQL migrace (tabulky, indexy, foreign keys)
- 6h: RLS policies
- 4h: TypeScript typy a hooks
- 2h: Testování

**Rizika**:

- Komplexní migrace může obsahovat chyby
- Nutné důkladné testování všech relací

---

### Řešení B: Postupná migrace (MVP first)

**Popis**: Vytvořit pouze kritické tabulky (P1), ostatní později

**MVP tabulky** (P1):

1. `employees` - Nutné pro přiřazení k projektům
2. `project_photos` - Klíčová funkce App2
3. `work_logs` - Evidence práce

**Odložené tabulky** (P2/P3):
4. `project_assignments` - Lze dočasně řešit přes work_logs
5. `project_schedule` - Nice-to-have
6. `shift_plans` - Nice-to-have
7. `activities` - Audit log (P4)
8. `company` - Lze hardcodovat v konfiguraci

**Pros**:

- ✅ Rychlejší time-to-market
- ✅ Menší riziko chyb
- ✅ Iterativní přístup
- ✅ Možnost testovat průběžně

**Cons**:

- ❌ Neúplná funkčnost App2
- ❌ Nutné později přidávat další tabulky
- ❌ Možné refaktoring při přidávání tabulek

**Náročnost**: 12 hodin (MVP)

- 5h: SQL migrace (3 tabulky)
- 4h: RLS policies
- 2h: TypeScript typy
- 1h: Testování

**Rizika**:

- Nutné plánovat budoucí rozšíření

---

### Řešení C: Hybridní přístup (Supabase + Mock)

**Popis**: Kritická data v Supabase, zbytek mock

**Pros**:

- ✅ Nejrychlejší implementace
- ✅ Minimální riziko

**Cons**:

- ❌ Nekonzistentní řešení
- ❌ Technický dluh
- ❌ Nelze použít v produkci

**Náročnost**: 6 hodin

**Rizika**:

- Nutné později kompletně přepsat

**Doporučení**: ❌ **Nedoporučujeme** - pouze dočasné řešení

---

## 5. Doporučené řešení

**Volba**: **Řešení B - Postupná migrace (MVP first)**

**Důvody**:

1. **Rychlost**: MVP za 12h vs 20h pro kompletní řešení
2. **Riziko**: Menší rozsah změn = menší riziko chyb
3. **Flexibilita**: Možnost upravit design na základě zpětné vazby
4. **Prioritizace**: Zaměření na P1 funkce

**Fáze implementace**:

- **Fáze 1** (MVP): `employees`, `project_photos`, `work_logs`
- **Fáze 2** (P2): `project_assignments`, `project_schedule`
- **Fáze 3** (P3): `shift_plans`, `activities`, `company`

---

## 6. Implementační plán - MVP (Fáze 1)

### Krok 1: Vytvoření tabulky `employees` (2h)

```sql
-- Tabulka zaměstnanců
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  hourly_rate DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pro rychlé vyhledávání
CREATE INDEX idx_employees_active ON employees(is_active);
CREATE INDEX idx_employees_email ON employees(email);

-- RLS policies
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees are viewable by authenticated users"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Employees are insertable by authenticated users"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Employees are updatable by authenticated users"
  ON employees FOR UPDATE
  TO authenticated
  USING (true);

-- Trigger pro updated_at
CREATE TRIGGER set_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### Krok 2: Vytvoření tabulky `project_photos` (2h)

```sql
-- Tabulka fotek projektů
CREATE TABLE project_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL, -- Cesta v Supabase Storage
  thumbnail_path TEXT, -- Cesta k thumbnailutato
  uploaded_by UUID REFERENCES auth.users(id),
  taken_at_device TIMESTAMPTZ, -- Čas z EXIF
  taken_at_server TIMESTAMPTZ DEFAULT now(), -- Čas uploadu
  gps_latitude DECIMAL(10,8),
  gps_longitude DECIMAL(11,8),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy
CREATE INDEX idx_project_photos_project ON project_photos(project_id);
CREATE INDEX idx_project_photos_taken_at ON project_photos(taken_at_server);

-- RLS policies
ALTER TABLE project_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Photos are viewable by authenticated users"
  ON project_photos FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Photos are insertable by authenticated users"
  ON project_photos FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Photos are deletable by uploader"
  ON project_photos FOR DELETE
  TO authenticated
  USING (uploaded_by = auth.uid());
```

### Krok 3: Vytvoření tabulky `work_logs` (2h)

```sql
-- Tabulka evidence práce
CREATE TABLE work_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  hours DECIMAL(5,2) NOT NULL CHECK (hours > 0 AND hours <= 24),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy
CREATE INDEX idx_work_logs_project ON work_logs(project_id);
CREATE INDEX idx_work_logs_employee ON work_logs(employee_id);
CREATE INDEX idx_work_logs_date ON work_logs(date);

-- RLS policies
ALTER TABLE work_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Work logs are viewable by authenticated users"
  ON work_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Work logs are insertable by authenticated users"
  ON work_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Work logs are updatable by authenticated users"
  ON work_logs FOR UPDATE
  TO authenticated
  USING (true);

-- Trigger pro updated_at
CREATE TRIGGER set_work_logs_updated_at
  BEFORE UPDATE ON work_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### Krok 4: Vytvoření helper function (30min)

```sql
-- Helper function pro update_updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Krok 5: Regenerace TypeScript typů (30min)

```bash
# Vygenerovat nové typy z Supabase
npx supabase gen types typescript --project-id <project-id> > src/integrations/supabase/types.ts
```

### Krok 6: Vytvoření React Query hooks (3h)

```typescript
// src/hooks/useEmployees.ts
export function useEmployees() {
  return useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('is_active', true)
        .order('name');
      if (error) throw error;
      return data;
    },
  });
}

// src/hooks/useProjectPhotos.ts
export function useProjectPhotos(projectId: string) {
  return useQuery({
    queryKey: ['project_photos', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('taken_at_server', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// src/hooks/useWorkLogs.ts
export function useWorkLogs(projectId: string) {
  return useQuery({
    queryKey: ['work_logs', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('work_logs')
        .select(`
          *,
          employee:employees(name)
        `)
        .eq('project_id', projectId)
        .order('date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
```

### Krok 7: Testování (2h)

- [ ] Vytvořit testovací zaměstnance
- [ ] Nahrát testovací fotku
- [ ] Vytvořit testovací work log
- [ ] Ověřit foreign keys
- [ ] Ověřit RLS policies
- [ ] Ověřit cascade delete

---

## 7. Závislosti

**Závisí na**:

- P-01 (Terminology) - musí být dokončeno před migrací (názvy tabulek)

**Blokuje**:

- P-04 (Photo Documentation) - potřebuje `project_photos` tabulku
- P-05 (Data Model Extension) - rozšiřuje tento model
- Implementaci App2 funkcí v sjednocené aplikaci

---

## 8. Testování

### SQL testy

```sql
-- Test 1: Vytvoření zaměstnance
INSERT INTO employees (name, email, hourly_rate)
VALUES ('Jan Novák', 'jan@example.com', 350.00);

-- Test 2: Vytvoření work logu
INSERT INTO work_logs (project_id, employee_id, date, hours, description)
VALUES (
  (SELECT id FROM projects LIMIT 1),
  (SELECT id FROM employees WHERE email = 'jan@example.com'),
  CURRENT_DATE,
  8.0,
  'Sekání trávy'
);

-- Test 3: Dotaz s JOIN
SELECT 
  wl.date,
  wl.hours,
  e.name as employee_name,
  p.name as project_name
FROM work_logs wl
JOIN employees e ON wl.employee_id = e.id
JOIN projects p ON wl.project_id = p.id;
```

### Aplikační testy

1. **Employees**:
   - Vytvořit zaměstnance
   - Upravit hodinovou sazbu
   - Deaktivovat zaměstnance

2. **Photos**:
   - Nahrát fotku
   - Zobrazit galerii
   - Smazat fotku

3. **Work Logs**:
   - Zapsat hodiny
   - Zobrazit součet hodin na projektu
   - Filtrovat podle zaměstnance

---

## 9. Fáze 2 a 3 (Budoucí rozšíření)

### Fáze 2: Project Management (8h)

```sql
-- Přiřazení zaměstnanců k projektům
CREATE TABLE project_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role TEXT, -- např. "Vedoucí", "Pracovník"
  assigned_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(project_id, employee_id)
);

-- Plánované termíny
CREATE TABLE project_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_from TIME,
  time_to TIME,
  description TEXT,
  assigned_employees UUID[] -- Array of employee IDs
);
```

### Fáze 3: Advanced Features (6h)

```sql
-- Rozvrh směn
CREATE TABLE shift_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  shift_start TIME NOT NULL,
  shift_end TIME NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL
);

-- Audit log
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  type TEXT NOT NULL, -- 'photo_uploaded', 'work_logged', etc.
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Informace o firmě
CREATE TABLE company (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  street TEXT,
  city TEXT,
  zip TEXT,
  ico TEXT,
  dic TEXT,
  logo_url TEXT
);
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Postupná migrace (MVP first) |
| **Náročnost MVP** | 12 hodin |
| **Náročnost celkem** | 26 hodin (MVP + Fáze 2 + Fáze 3) |
| **Priorita** | P1 (Kritická) |
| **Riziko** | Nízké (MVP), Střední (kompletní) |
| **Dopad** | Vysoký (umožňuje App2 funkce) |
| **Závislosti** | P-01 (Terminology) |
| **Blokuje** | P-04, P-05 |
| **MVP tabulky** | `employees`, `project_photos`, `work_logs` |
