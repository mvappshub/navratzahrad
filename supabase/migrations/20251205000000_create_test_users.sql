-- Testovací uživatelé pro autentizaci
-- Hesla jsou hashována pomocí bcrypt

-- Admin uživatel
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@greenkeep.cz',
  crypt('admin123', gen_salt('bf')),
  now(),
  now(),
  now()
)
ON CONFLICT (email) DO NOTHING;

-- Nastavit admin roli
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'admin@greenkeep.cz'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- Manager uživatel
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'manager@greenkeep.cz',
  crypt('manager123', gen_salt('bf')),
  now(),
  now(),
  now()
)
ON CONFLICT (email) DO NOTHING;

-- Nastavit manager roli
INSERT INTO user_roles (user_id, role)
SELECT id, 'manager'
FROM auth.users
WHERE email = 'manager@greenkeep.cz'
ON CONFLICT (user_id) DO UPDATE SET role = 'manager';

-- Employee uživatel
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'employee@greenkeep.cz',
  crypt('employee123', gen_salt('bf')),
  now(),
  now(),
  now()
)
ON CONFLICT (email) DO NOTHING;

-- Nastavit employee roli
INSERT INTO user_roles (user_id, role)
SELECT id, 'employee'
FROM auth.users
WHERE email = 'employee@greenkeep.cz'
ON CONFLICT (user_id) DO UPDATE SET role = 'employee';
