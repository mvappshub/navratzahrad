-- ============================================================================
-- P-02 CONSOLIDATED MIGRATION SCRIPT
-- ============================================================================
-- Instructions:
-- 1. Open Supabase Dashboard: https://supabase.com/dashboard/project/bdaksvebilntrsmammtg
-- 2. Navigate to: SQL Editor
-- 3. Copy and paste this entire file
-- 4. Click "Run" to apply all migrations
-- ============================================================================

-- =============================================================================
-- MIGRATION 1: Create MVP tables (employees, work_logs, project_photos)
-- =============================================================================

-- TABLE: employees
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  hourly_rate DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Indexes for employees
CREATE INDEX IF NOT EXISTS idx_employees_user ON employees(user_id);
CREATE INDEX IF NOT EXISTS idx_employees_is_active ON employees(is_active);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);

-- RLS Policies for employees
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view employees" ON employees;
CREATE POLICY "Authenticated users can view employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert employees" ON employees;
CREATE POLICY "Authenticated users can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update employees" ON employees;
CREATE POLICY "Authenticated users can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete employees" ON employees;
CREATE POLICY "Authenticated users can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (true);

-- Trigger for employees.updated_at
DROP TRIGGER IF EXISTS set_employees_updated_at ON employees;
CREATE TRIGGER set_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- TABLE: work_logs
CREATE TABLE IF NOT EXISTS work_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  hours DECIMAL(5,2) NOT NULL CHECK (hours > 0 AND hours <= 24),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Indexes for work_logs
CREATE INDEX IF NOT EXISTS idx_work_logs_project ON work_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_work_logs_employee ON work_logs(employee_id);
CREATE INDEX IF NOT EXISTS idx_work_logs_date ON work_logs(date);

-- RLS Policies for work_logs
ALTER TABLE work_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view work logs" ON work_logs;
CREATE POLICY "Authenticated users can view work logs"
  ON work_logs FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert work logs" ON work_logs;
CREATE POLICY "Authenticated users can insert work logs"
  ON work_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update work logs" ON work_logs;
CREATE POLICY "Authenticated users can update work logs"
  ON work_logs FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete work logs" ON work_logs;
CREATE POLICY "Authenticated users can delete work logs"
  ON work_logs FOR DELETE
  TO authenticated
  USING (true);

-- Trigger for work_logs.updated_at
DROP TRIGGER IF EXISTS set_work_logs_updated_at ON work_logs;
CREATE TRIGGER set_work_logs_updated_at
  BEFORE UPDATE ON work_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- TABLE: project_photos
CREATE TABLE IF NOT EXISTS project_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  thumbnail_path TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  taken_at_device TIMESTAMPTZ,
  taken_at_server TIMESTAMPTZ DEFAULT now() NOT NULL,
  gps_latitude DECIMAL(10,8),
  gps_longitude DECIMAL(11,8),
  note TEXT,
  file_size_bytes INTEGER,
  mime_type TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Indexes for project_photos
CREATE INDEX IF NOT EXISTS idx_project_photos_project ON project_photos(project_id);
CREATE INDEX IF NOT EXISTS idx_project_photos_taken_at ON project_photos(taken_at_server);

-- RLS Policies for project_photos
ALTER TABLE project_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view project photos" ON project_photos;
CREATE POLICY "Authenticated users can view project photos"
  ON project_photos FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert project photos" ON project_photos;
CREATE POLICY "Authenticated users can insert project photos"
  ON project_photos FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can delete own photos" ON project_photos;
CREATE POLICY "Users can delete own photos"
  ON project_photos FOR DELETE
  TO authenticated
  USING (uploaded_by = auth.uid());

-- =============================================================================
-- MIGRATION 2: Create Storage bucket for project photos
-- =============================================================================

-- Create storage bucket (only if it doesn't exist)
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-photos', 'project-photos', false)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies for storage.objects
DROP POLICY IF EXISTS "Authenticated users can view photos" ON storage.objects;
CREATE POLICY "Authenticated users can view photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'project-photos');

DROP POLICY IF EXISTS "Authenticated users can upload photos" ON storage.objects;
CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'project-photos');

DROP POLICY IF EXISTS "Users can delete own photos" ON storage.objects;
CREATE POLICY "Users can delete own photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'project-photos' AND owner = auth.uid());

-- =============================================================================
-- MIGRATION 3: Insert test data
-- =============================================================================

-- Test employees
INSERT INTO employees (name, email, phone, hourly_rate, is_active)
VALUES
  ('Jan Novák', 'jan.novak@firma.cz', '+420 777 123 456', 350.00, true),
  ('Marie Svobodová', 'marie.svobodova@firma.cz', '+420 606 789 012', 400.00, true),
  ('Petr Dvořák', 'petr.dvorak@firma.cz', '+420 775 345 678', 320.00, true)
ON CONFLICT (email) DO NOTHING;

-- Test work logs (only if projects exist)
INSERT INTO work_logs (project_id, employee_id, date, hours, description)
SELECT
  p.id,
  e.id,
  CURRENT_DATE,
  8.0,
  'Sekání trávy na zahradě'
FROM projects p
CROSS JOIN employees e
WHERE e.email = 'jan.novak@firma.cz'
LIMIT 1;

INSERT INTO work_logs (project_id, employee_id, date, hours, description)
SELECT
  p.id,
  e.id,
  CURRENT_DATE - INTERVAL '1 day',
  6.5,
  'Úklid po sekání'
FROM projects p
CROSS JOIN employees e
WHERE e.email = 'marie.svobodova@firma.cz'
LIMIT 1;

INSERT INTO work_logs (project_id, employee_id, date, hours, description)
SELECT
  p.id,
  e.id,
  CURRENT_DATE - INTERVAL '2 days',
  7.5,
  'Zalévání rostlin a úprava záhonů'
FROM projects p
CROSS JOIN employees e
WHERE e.email = 'petr.dvorak@firma.cz'
LIMIT 1;

-- =============================================================================
-- VERIFICATION QUERIES (optional - run separately to verify)
-- =============================================================================

/*
-- Check employees
SELECT * FROM employees ORDER BY name;

-- Check work logs with JOIN
SELECT
  wl.date,
  wl.hours,
  wl.description,
  e.name as employee_name,
  e.hourly_rate,
  p.title as project_name
FROM work_logs wl
JOIN employees e ON wl.employee_id = e.id
JOIN projects p ON wl.project_id = p.id
ORDER BY wl.date DESC;

-- Check project_photos table
SELECT * FROM project_photos LIMIT 10;

-- Check storage bucket
SELECT * FROM storage.buckets WHERE id = 'project-photos';
*/

-- =============================================================================
-- ✅ MIGRATIONS COMPLETE
-- =============================================================================
