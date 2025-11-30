# P-05: Rozšíření datového modelu

## 1. Popis problému

**Co je problém?**
App1 Supabase databáze chybí tabulky z App2, které jsou nutné pro plnou funkčnost:

- `employees` - Zaměstnanci
- `work_logs` - Evidence odpracovaných hodin
- `project_schedule` - Plánování termínů
- `project_assignments` - Přiřazení zaměstnanců k projektům
- `activities` - Audit log
- `company` - Informace o firmě

**Proč je to problém?**

- Bez těchto tabulek nelze implementovat funkce z App2
- Chybí klíčové entity pro provozní firmu
- Nelze evidovat práci zaměstnanců

**Jaký je dopad?**

- **Vysoký**: Blokuje implementaci P2/P3 funkcí
- **Priorita**: P1 (Kritická) - nutné pro MVP

---

## 2. Současný stav

### App1 Supabase schéma

**Existující tabulky** (5):

- `customers` (dříve `clients`)
- `projects` (dříve `orders`)
- `services` (ceník)
- `project_services` (dříve `order_services`)
- `quotes` (cenové nabídky)

### App2 TypeScript model

**Chybějící entity** (10):

1. `Company` - Info o firmě
2. `Employee` - Zaměstnanci
3. `CustomerAddress` - Oddělené adresy
4. `ProjectAssignment` - M:N vazba projekt-zaměstnanec
5. `ProjectScheduleItem` - Plánované termíny
6. `WorkLog` - Evidence hodin
7. `ShiftPlan` - Rozvrh směn
8. `Photo` - Fotodokumentace (řešeno v P-04)
9. `Activity` - Audit log
10. `PriceCatalogItem` - Rozšířený ceník (částečně existuje jako `services`)

---

## 3. Analýza priority

### Kritické (P1) - MVP

1. **employees** - Nutné pro přiřazení k projektům a work logs
2. **work_logs** - Evidence práce (klíčová funkce)
3. **project_photos** - Fotodokumentace (řešeno v P-04)

### Vysoká (P2)

4. **project_assignments** - Přiřazení zaměstnanců k projektům
5. **project_schedule** - Plánování termínů
6. **customer_addresses** - Oddělené adresy (billing vs site)

### Střední (P3)

7. **shift_plans** - Rozvrh směn
8. **activities** - Audit log
9. **company** - Info o firmě (lze hardcodovat)

---

## 4. Doporučené řešení

**Volba**: **Postupná migrace podle priority**

**Fáze 1 (MVP)**: `employees`, `work_logs` (již v P-02)
**Fáze 2**: `project_assignments`, `project_schedule`, `customer_addresses`
**Fáze 3**: `shift_plans`, `activities`, `company`

---

## 5. Implementační plán - Fáze 2 (8h)

### Krok 1: Tabulka `project_assignments` (2h)

```sql
-- M:N vazba mezi projekty a zaměstnanci
CREATE TABLE project_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role TEXT, -- např. "Vedoucí", "Pracovník", "Specialista"
  assigned_at TIMESTAMPTZ DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  UNIQUE(project_id, employee_id) -- Zaměstnanec může být na projektu jen jednou
);

-- Indexy
CREATE INDEX idx_project_assignments_project ON project_assignments(project_id);
CREATE INDEX idx_project_assignments_employee ON project_assignments(employee_id);

-- RLS policies
ALTER TABLE project_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Assignments are viewable by authenticated users"
  ON project_assignments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Assignments are manageable by authenticated users"
  ON project_assignments FOR ALL
  TO authenticated
  USING (true);
```

**React Query hook**:

```typescript
export function useProjectAssignments(projectId: string) {
  return useQuery({
    queryKey: ['project_assignments', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_assignments')
        .select(`
          *,
          employee:employees(id, name, email, hourly_rate)
        `)
        .eq('project_id', projectId);
      if (error) throw error;
      return data;
    }
  });
}
```

---

### Krok 2: Tabulka `project_schedule` (2h)

```sql
-- Plánované termíny projektu
CREATE TABLE project_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_date DATE NOT NULL,
  time_from TIME,
  time_to TIME,
  assigned_employees UUID[], -- Array of employee IDs
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy
CREATE INDEX idx_project_schedule_project ON project_schedule(project_id);
CREATE INDEX idx_project_schedule_date ON project_schedule(scheduled_date);
CREATE INDEX idx_project_schedule_completed ON project_schedule(is_completed);

-- RLS policies
ALTER TABLE project_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schedule is viewable by authenticated users"
  ON project_schedule FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Schedule is manageable by authenticated users"
  ON project_schedule FOR ALL
  TO authenticated
  USING (true);

-- Trigger pro updated_at
CREATE TRIGGER set_project_schedule_updated_at
  BEFORE UPDATE ON project_schedule
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**React Query hook**:

```typescript
export function useProjectSchedule(projectId: string) {
  return useQuery({
    queryKey: ['project_schedule', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_schedule')
        .select('*')
        .eq('project_id', projectId)
        .order('scheduled_date', { ascending: true });
      if (error) throw error;
      return data;
    }
  });
}
```

---

### Krok 3: Tabulka `customer_addresses` (2h)

```sql
-- Oddělené adresy zákazníků
CREATE TABLE customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('billing', 'site')),
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  zip TEXT NOT NULL,
  country TEXT DEFAULT 'CZ',
  gps_latitude DECIMAL(10,8),
  gps_longitude DECIMAL(11,8),
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexy
CREATE INDEX idx_customer_addresses_customer ON customer_addresses(customer_id);
CREATE INDEX idx_customer_addresses_type ON customer_addresses(type);

-- RLS policies
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Addresses are viewable by authenticated users"
  ON customer_addresses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Addresses are manageable by authenticated users"
  ON customer_addresses FOR ALL
  TO authenticated
  USING (true);

-- Trigger
CREATE TRIGGER set_customer_addresses_updated_at
  BEFORE UPDATE ON customer_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**Migrace existujících dat**:

```sql
-- Přesunout adresy z customers.address do customer_addresses
INSERT INTO customer_addresses (customer_id, type, street, city, zip, is_primary)
SELECT 
  id,
  'billing',
  address, -- Předpokládáme, že address obsahuje celou adresu
  '', -- Nutné parsovat
  '',
  true
FROM customers
WHERE address IS NOT NULL AND address != '';
```

**React Query hook**:

```typescript
export function useCustomerAddresses(customerId: string) {
  return useQuery({
    queryKey: ['customer_addresses', customerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customer_addresses')
        .select('*')
        .eq('customer_id', customerId)
        .order('is_primary', { ascending: false });
      if (error) throw error;
      return data;
    }
  });
}
```

---

### Krok 4: Aktualizace `projects` tabulky (1h)

```sql
-- Přidat sloupec pro site address
ALTER TABLE projects
ADD COLUMN site_address_id UUID REFERENCES customer_addresses(id);

-- Index
CREATE INDEX idx_projects_site_address ON projects(site_address_id);
```

---

### Krok 5: Testování (1h)

**Test cases**:

1. ✅ Přiřadit zaměstnance k projektu
2. ✅ Naplánovat termín
3. ✅ Vytvořit billing a site adresu
4. ✅ Ověřit foreign keys
5. ✅ Ověřit cascade delete
6. ✅ Ověřit unique constraints

---

## 6. Implementační plán - Fáze 3 (6h)

### Krok 1: Tabulka `shift_plans` (2h)

```sql
CREATE TABLE shift_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  shift_start TIME NOT NULL,
  shift_end TIME NOT NULL,
  break_minutes INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_shift_plans_employee ON shift_plans(employee_id);
CREATE INDEX idx_shift_plans_date ON shift_plans(date);
CREATE INDEX idx_shift_plans_project ON shift_plans(project_id);

ALTER TABLE shift_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Shift plans are viewable by authenticated users"
  ON shift_plans FOR SELECT TO authenticated USING (true);

CREATE POLICY "Shift plans are manageable by authenticated users"
  ON shift_plans FOR ALL TO authenticated USING (true);
```

---

### Krok 2: Tabulka `activities` (2h)

```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  type TEXT NOT NULL, -- 'photo_uploaded', 'project_created', 'work_logged', etc.
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  payload JSONB, -- Flexibilní data pro různé typy aktivit
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_activities_type ON activities(type);
CREATE INDEX idx_activities_project ON activities(project_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Activities are viewable by authenticated users"
  ON activities FOR SELECT TO authenticated USING (true);

CREATE POLICY "Activities are insertable by authenticated users"
  ON activities FOR INSERT TO authenticated WITH CHECK (true);
```

**Trigger pro automatické logování**:

```sql
-- Automaticky logovat vytvoření projektu
CREATE OR REPLACE FUNCTION log_project_created()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO activities (user_id, type, project_id, payload)
  VALUES (
    auth.uid(),
    'project_created',
    NEW.id,
    jsonb_build_object('project_name', NEW.name)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_project_created
  AFTER INSERT ON projects
  FOR EACH ROW
  EXECUTE FUNCTION log_project_created();
```

---

### Krok 3: Tabulka `company` (1h)

```sql
CREATE TABLE company (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  street TEXT,
  city TEXT,
  zip TEXT,
  country TEXT DEFAULT 'CZ',
  ico TEXT,
  dic TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Pouze jedna firma v systému
CREATE UNIQUE INDEX idx_company_singleton ON company ((true));

ALTER TABLE company ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Company is viewable by all"
  ON company FOR SELECT TO public USING (true);

CREATE POLICY "Company is manageable by authenticated users"
  ON company FOR ALL TO authenticated USING (true);

-- Vložit výchozí firmu
INSERT INTO company (name, ico, dic)
VALUES ('Návrat Zahrad', 'TODO', 'TODO');
```

---

### Krok 4: Testování (1h)

---

## 7. ER Diagram - Kompletní schéma

```mermaid
erDiagram
    customers ||--o{ customer_addresses : "has"
    customers ||--o{ projects : "orders"
    
    projects ||--o{ project_services : "contains"
    projects ||--o{ project_photos : "documents"
    projects ||--o{ work_logs : "logs"
    projects ||--o{ project_schedule : "plans"
    projects ||--o{ project_assignments : "has"
    projects ||--o{ quotes : "generates"
    projects ||--o{ activities : "tracks"
    projects }o--|| customer_addresses : "site_address"
    
    services ||--o{ project_services : "used_in"
    
    employees ||--o{ project_assignments : "assigned_to"
    employees ||--o{ work_logs : "reports"
    employees ||--o{ shift_plans : "scheduled_in"
    
    company ||--o{ customers : "manages"
```

---

## 8. Závislosti

**Závisí na**:

- P-01 (Terminology) - používá nové názvy tabulek
- P-02 (Data Migration) - rozšiřuje MVP tabulky

**Blokuje**:

- Implementaci všech P2/P3 funkcí
- Kompletní funkčnost sjednocené aplikace

---

## 9. Migrace dat

### Z App1

- ✅ Žádná migrace nutná (tabulky zůstávají)
- 🟡 Možná migrace `customers.address` → `customer_addresses`

### Z App2

- ❌ Žádná reálná data (pouze mock)
- ✅ Struktura je vzorem pro nové tabulky

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Postupná migrace (3 fáze) |
| **Náročnost Fáze 1** | 0h (součást P-02) |
| **Náročnost Fáze 2** | 8 hodin |
| **Náročnost Fáze 3** | 6 hodin |
| **Náročnost celkem** | 14 hodin |
| **Priorita** | P1 (Kritická) |
| **Riziko** | Nízké (standardní SQL) |
| **Dopad** | Vysoký (umožňuje všechny funkce) |
| **Závislosti** | P-01, P-02 |
| **Nové tabulky Fáze 2** | 3 (assignments, schedule, addresses) |
| **Nové tabulky Fáze 3** | 3 (shifts, activities, company) |
