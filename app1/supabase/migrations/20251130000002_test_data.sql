-- P-02 Test Data: Sample employees and work logs for testing CRUD operations
-- References: research/04_problems/P02_DATA_MIGRATION.md (lines 405-476)

-- =============================================================================
-- TEST 1: Create sample employees
-- =============================================================================

INSERT INTO employees (name, email, phone, hourly_rate, is_active)
VALUES
  ('Jan Novák', 'jan.novak@firma.cz', '+420 777 123 456', 350.00, true),
  ('Marie Svobodová', 'marie.svobodova@firma.cz', '+420 606 789 012', 400.00, true),
  ('Petr Dvořák', 'petr.dvorak@firma.cz', '+420 775 345 678', 320.00, true);

-- =============================================================================
-- TEST 2: Create sample work logs (for existing projects)
-- =============================================================================

INSERT INTO work_logs (project_id, employee_id, date, hours, description)
VALUES
  (
    (SELECT id FROM projects LIMIT 1),
    (SELECT id FROM employees WHERE email = 'jan.novak@firma.cz'),
    CURRENT_DATE,
    8.0,
    'Sekání trávy na zahradě'
  ),
  (
    (SELECT id FROM projects LIMIT 1),
    (SELECT id FROM employees WHERE email = 'marie.svobodova@firma.cz'),
    CURRENT_DATE - INTERVAL '1 day',
    6.5,
    'Úklid po sekání'
  ),
  (
    (SELECT id FROM projects LIMIT 1),
    (SELECT id FROM employees WHERE email = 'petr.dvorak@firma.cz'),
    CURRENT_DATE - INTERVAL '2 days',
    7.5,
    'Zalévání rostlin a úprava záhonů'
  );

-- =============================================================================
-- TEST 3: Verification query with JOIN (run manually to verify)
-- =============================================================================

-- This query is commented out to prevent execution during migration
-- Run it manually in Supabase SQL Editor to verify data integrity

/*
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
*/

-- =============================================================================
-- NOTES
-- =============================================================================

-- Project photos cannot be tested via SQL script (requires Storage upload)
-- Test photos through:
-- 1. UI using useUploadPhoto hook
-- 2. Supabase Dashboard > Storage > project-photos bucket
