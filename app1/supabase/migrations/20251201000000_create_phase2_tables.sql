-- P-05 Phase 2: Addresses, Assignments, Schedule, Projects.site_address
-- Rollback (manual if needed):
-- DROP TABLE IF EXISTS project_schedule CASCADE;
-- DROP TABLE IF EXISTS project_assignments CASCADE;
-- DROP TABLE IF EXISTS customer_addresses CASCADE;
-- ALTER TABLE projects DROP COLUMN IF EXISTS site_address_id;

-- 1) customer_addresses
CREATE TABLE customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('billing', 'site')),
  street text NOT NULL,
  city text NOT NULL DEFAULT '',
  zip text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT 'CZ',
  gps_latitude decimal,
  gps_longitude decimal,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_customer_addresses_customer ON customer_addresses(customer_id);
CREATE INDEX idx_customer_addresses_type ON customer_addresses(type);

ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read customer_addresses"
  ON customer_addresses FOR SELECT
  USING (true);

CREATE POLICY "Allow authenticated write customer_addresses"
  ON customer_addresses FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE TRIGGER set_customer_addresses_updated_at
  BEFORE UPDATE ON customer_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 2) project_assignments
CREATE TABLE project_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role text,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  assigned_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_project_assignments_project_employee
  ON project_assignments(project_id, employee_id);
CREATE INDEX idx_project_assignments_project ON project_assignments(project_id);
CREATE INDEX idx_project_assignments_employee ON project_assignments(employee_id);

ALTER TABLE project_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read project_assignments"
  ON project_assignments FOR SELECT
  USING (true);

CREATE POLICY "Allow authenticated write project_assignments"
  ON project_assignments FOR ALL
  USING (true)
  WITH CHECK (true);

-- 3) project_schedule
CREATE TABLE project_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  scheduled_date date NOT NULL,
  time_from time,
  time_to time,
  assigned_employees uuid[] DEFAULT '{}',
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_project_schedule_project ON project_schedule(project_id);
CREATE INDEX idx_project_schedule_date ON project_schedule(scheduled_date);
CREATE INDEX idx_project_schedule_completed ON project_schedule(is_completed);

ALTER TABLE project_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read project_schedule"
  ON project_schedule FOR SELECT
  USING (true);

CREATE POLICY "Allow authenticated write project_schedule"
  ON project_schedule FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE TRIGGER set_project_schedule_updated_at
  BEFORE UPDATE ON project_schedule
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4) Extend projects table
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS site_address_id uuid REFERENCES customer_addresses(id);

CREATE INDEX idx_projects_site_address ON projects(site_address_id);

-- 5) Data migration: customers.address -> customer_addresses
INSERT INTO customer_addresses (id, customer_id, type, street, city, zip, country, is_primary, created_at, updated_at)
SELECT
  gen_random_uuid(),
  c.id,
  'billing'::text,
  c.address,
  ''::text,
  ''::text,
  'CZ'::text,
  true,
  now(),
  now()
FROM customers c
WHERE c.address IS NOT NULL
  AND c.address <> '';
