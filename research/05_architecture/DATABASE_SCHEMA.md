# Unified Database Schema

## Přehled

Tento dokument obsahuje kompletní návrh sjednoceného databázového schématu pro aplikaci, které kombinuje nejlepší prvky z App1, App2 a App3.

**Základní rozhodnutí**:

- **Backend**: Supabase (PostgreSQL)
- **Terminologie**: Customer (ne Client), Project (ne Order)
- **Přístup**: Postupná migrace (3 fáze)

---

## Kompletní seznam tabulek

### Core tabulky (Fáze 1 - MVP)

1. `customers` - Zákazníci
2. `customer_addresses` - Adresy zákazníků
3. `projects` - Projekty/zakázky
4. `services` - Katalog služeb
5. `project_services` - Položky projektů
6. `quotes` - Cenové nabídky
7. `employees` - Zaměstnanci
8. `work_logs` - Evidence práce
9. `project_photos` - Fotodokumentace

### Extended tabulky (Fáze 2)

10. `project_assignments` - Přiřazení zaměstnanců
11. `project_schedule` - Plánování termínů

### Advanced tabulky (Fáze 3)

12. `shift_plans` - Rozvrh směn
13. `activities` - Audit log
14. `company` - Info o firmě
15. `user_roles` - Role uživatelů

---

## Detailní definice tabulek

### 1. customers

```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT,
  email TEXT,
  phone TEXT,
  ico TEXT,
  dic TEXT,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_ico ON customers(ico);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers are viewable by authenticated users"
  ON customers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Customers are manageable by authenticated users"
  ON customers FOR ALL TO authenticated USING (true);
```

---

### 2. customer_addresses

```sql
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

CREATE INDEX idx_customer_addresses_customer ON customer_addresses(customer_id);
CREATE INDEX idx_customer_addresses_type ON customer_addresses(type);

ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Addresses are viewable by authenticated users"
  ON customer_addresses FOR SELECT TO authenticated USING (true);

CREATE POLICY "Addresses are manageable by authenticated users"
  ON customer_addresses FOR ALL TO authenticated USING (true);
```

---

### 3. projects

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  site_address_id UUID REFERENCES customer_addresses(id),
  status TEXT NOT NULL DEFAULT 'plan' CHECK (status IN ('plan', 'active', 'done', 'archived')),
  start_date DATE,
  end_date DATE,
  total_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_projects_customer ON projects(customer_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_start_date ON projects(start_date);
CREATE INDEX idx_projects_project_number ON projects(project_number);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Projects are viewable by authenticated users"
  ON projects FOR SELECT TO authenticated USING (true);

CREATE POLICY "Projects are manageable by authenticated users"
  ON projects FOR ALL TO authenticated USING (true);

-- Trigger pro auto-generování project_number
CREATE OR REPLACE FUNCTION generate_project_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.project_number IS NULL THEN
    NEW.project_number := 'PRJ-' || TO_CHAR(now(), 'YYYYMMDD') || '-' || LPAD(nextval('project_number_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE project_number_seq;

CREATE TRIGGER trigger_generate_project_number
  BEFORE INSERT ON projects
  FOR EACH ROW
  EXECUTE FUNCTION generate_project_number();
```

---

### 4. services (Katalog služeb)

```sql
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  unit_price DECIMAL(10,2) NOT NULL,
  unit TEXT DEFAULT 'ks',
  vat_rate DECIMAL(5,2) DEFAULT 21.00,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_is_active ON services(is_active);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services are viewable by authenticated users"
  ON services FOR SELECT TO authenticated USING (true);

CREATE POLICY "Services are manageable by authenticated users"
  ON services FOR ALL TO authenticated USING (true);
```

---

### 5. project_services

```sql
CREATE TABLE project_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
  unit TEXT DEFAULT 'ks',
  unit_price DECIMAL(10,2) NOT NULL,
  vat_rate DECIMAL(5,2) DEFAULT 21.00,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  total_price DECIMAL(12,2) GENERATED ALWAYS AS (
    quantity * unit_price * (1 - discount_percent / 100)
  ) STORED,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_project_services_project ON project_services(project_id);
CREATE INDEX idx_project_services_service ON project_services(service_id);

ALTER TABLE project_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project services are viewable by authenticated users"
  ON project_services FOR SELECT TO authenticated USING (true);

CREATE POLICY "Project services are manageable by authenticated users"
  ON project_services FOR ALL TO authenticated USING (true);

-- Trigger pro update total_amount v projects
CREATE OR REPLACE FUNCTION update_project_total()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE projects
  SET total_amount = (
    SELECT COALESCE(SUM(total_price), 0)
    FROM project_services
    WHERE project_id = COALESCE(NEW.project_id, OLD.project_id)
  )
  WHERE id = COALESCE(NEW.project_id, OLD.project_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_total
  AFTER INSERT OR UPDATE OR DELETE ON project_services
  FOR EACH ROW
  EXECUTE FUNCTION update_project_total();
```

---

### 6. quotes

```sql
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number TEXT UNIQUE NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  total_amount DECIMAL(12,2) NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'rejected')),
  valid_until DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_quotes_project ON quotes(project_id);
CREATE INDEX idx_quotes_status ON quotes(status);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Quotes are viewable by authenticated users"
  ON quotes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Quotes are manageable by authenticated users"
  ON quotes FOR ALL TO authenticated USING (true);
```

---

### 7. employees

```sql
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  hourly_rate DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_employees_user ON employees(user_id);
CREATE INDEX idx_employees_is_active ON employees(is_active);
CREATE INDEX idx_employees_email ON employees(email);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees are viewable by authenticated users"
  ON employees FOR SELECT TO authenticated USING (true);

CREATE POLICY "Employees are manageable by authenticated users"
  ON employees FOR ALL TO authenticated USING (true);
```

---

### 8. work_logs

```sql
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

CREATE INDEX idx_work_logs_project ON work_logs(project_id);
CREATE INDEX idx_work_logs_employee ON work_logs(employee_id);
CREATE INDEX idx_work_logs_date ON work_logs(date);

ALTER TABLE work_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Work logs are viewable by authenticated users"
  ON work_logs FOR SELECT TO authenticated USING (true);

CREATE POLICY "Work logs are manageable by authenticated users"
  ON work_logs FOR ALL TO authenticated USING (true);
```

---

### 9. project_photos

```sql
CREATE TABLE project_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  thumbnail_path TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  taken_at_device TIMESTAMPTZ,
  taken_at_server TIMESTAMPTZ DEFAULT now(),
  gps_latitude DECIMAL(10,8),
  gps_longitude DECIMAL(11,8),
  note TEXT,
  file_size_bytes INTEGER,
  mime_type TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_project_photos_project ON project_photos(project_id);
CREATE INDEX idx_project_photos_taken_at ON project_photos(taken_at_server);

ALTER TABLE project_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Photos are viewable by authenticated users"
  ON project_photos FOR SELECT TO authenticated USING (true);

CREATE POLICY "Photos are insertable by authenticated users"
  ON project_photos FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Photos are deletable by uploader"
  ON project_photos FOR DELETE TO authenticated
  USING (uploaded_by = auth.uid());
```

---

### 10-15. Fáze 2 a 3 tabulky

*(Definice v P-05 dokumentu)*

---

## ER Diagram - Kompletní schéma

```mermaid
erDiagram
    customers ||--o{ customer_addresses : "has"
    customers ||--o{ projects : "orders"
    
    customer_addresses ||--o{ projects : "site_address"
    
    projects ||--o{ project_services : "contains"
    projects ||--o{ project_photos : "documents"
    projects ||--o{ work_logs : "logs"
    projects ||--o{ project_schedule : "plans"
    projects ||--o{ project_assignments : "has"
    projects ||--o{ quotes : "generates"
    projects ||--o{ activities : "tracks"
    
    services ||--o{ project_services : "used_in"
    
    employees ||--o{ project_assignments : "assigned_to"
    employees ||--o{ work_logs : "reports"
    employees ||--o{ shift_plans : "scheduled_in"
    
    auth_users ||--o{ employees : "profile"
    auth_users ||--o{ user_roles : "has"
    
    company ||--o{ customers : "manages"
```

---

## Migrace strategie

### Krok 1: Přejmenování (P-01)

```sql
ALTER TABLE clients RENAME TO customers;
ALTER TABLE orders RENAME TO projects;
ALTER TABLE order_services RENAME TO project_services;
-- ... (viz P-01)
```

### Krok 2: MVP tabulky (P-02 Fáze 1)

```sql
CREATE TABLE employees (...);
CREATE TABLE work_logs (...);
CREATE TABLE project_photos (...);
```

### Krok 3: Extended (P-05 Fáze 2)

```sql
CREATE TABLE customer_addresses (...);
CREATE TABLE project_assignments (...);
CREATE TABLE project_schedule (...);
```

Poznámka k RLS (P-05 Fáze 2): všechny nové tabulky používají otevřené policies (`USING true` / `WITH CHECK true`) stejně jako stávající tabulky; zpřísnění RBAC proběhne v P-08 pro jednotnou strategii.

### Krok 4: Advanced (P-05 Fáze 3)

```sql
CREATE TABLE shift_plans (...);
CREATE TABLE activities (...);
CREATE TABLE company (...);
CREATE TABLE user_roles (...);
```

---

## Helper Functions

### update_updated_at_column

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplikovat na všechny tabulky s updated_at
CREATE TRIGGER set_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ... (opakovat pro všechny tabulky)
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Celkem tabulek** | 15 |
| **MVP tabulky** | 9 |
| **Fáze 2 tabulky** | 3 |
| **Fáze 3 tabulky** | 3 |
| **Foreign keys** | 20+ |
| **Indexy** | 40+ |
| **RLS policies** | 30+ |
| **Triggers** | 5+ |
