-- P-08 Authentication & RBAC: user_roles, role helpers, RLS updates, admin RPCs
-- Rollback (manual):
--   DROP FUNCTION IF EXISTS admin_get_users();
--   DROP FUNCTION IF EXISTS admin_set_user_role(uuid,text);
--   DROP FUNCTION IF EXISTS is_admin();
--   DROP FUNCTION IF EXISTS is_manager_or_admin();
--   DROP FUNCTION IF EXISTS auth_role();
--   DROP TABLE IF EXISTS user_roles CASCADE;
--   Recreate dropped policies as needed.

-- ============================================================================
-- user_roles table
-- ============================================================================
create table if not exists user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'manager', 'employee')),
  created_at timestamptz not null default now()
);

create index if not exists idx_user_roles_role on user_roles(role);

alter table user_roles enable row level security;

-- helper to resolve current user's role (default employee)
create or replace function auth_role()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r text;
begin
  select role into r from user_roles where user_id = auth.uid();
  if r is null then
    return 'employee';
  end if;
  return r;
end;
$$;

create or replace function is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth_role() = 'admin';
$$;

create or replace function is_manager_or_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth_role() in ('admin', 'manager');
$$;

-- RLS on user_roles
do $$
begin
  if exists (select 1 from pg_policies where polname = 'Allow self read user_roles') then
    drop policy "Allow self read user_roles" on user_roles;
  end if;
  if exists (select 1 from pg_policies where polname = 'Allow self upsert user_roles') then
    drop policy "Allow self upsert user_roles" on user_roles;
  end if;
  if exists (select 1 from pg_policies where polname = 'Allow admin manage user_roles') then
    drop policy "Allow admin manage user_roles" on user_roles;
  end if;
end$$;

create policy "Allow self read user_roles"
  on user_roles for select
  to authenticated
  using (auth.uid() = user_id or is_admin());

create policy "Allow self upsert user_roles"
  on user_roles for insert
  to authenticated
  with check (auth.uid() = user_id and role in ('employee', 'manager'));

create policy "Allow admin manage user_roles"
  on user_roles for all
  to authenticated
  using (is_admin())
  with check (is_admin());

-- ============================================================================
-- Admin RPCs for managing roles and listing users (email + role)
-- ============================================================================
create or replace function admin_get_users()
returns table (id uuid, email text, role text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select u.id, u.email, coalesce(r.role, 'employee') as role
  from auth.users u
  left join user_roles r on r.user_id = u.id
  order by u.email;
end;
$$;

create or replace function admin_set_user_role(target_user uuid, target_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  if target_role not in ('admin', 'manager', 'employee') then
    raise exception 'Invalid role';
  end if;

  insert into user_roles (user_id, role)
  values (target_user, target_role)
  on conflict (user_id) do update set role = excluded.role;
end;
$$;

grant execute on function admin_get_users() to authenticated;
grant execute on function admin_set_user_role(uuid, text) to authenticated;

-- ============================================================================
-- RLS updates for core tables (role-based)
-- Drop permissive "Anyone can ..." policies from Phase 1
-- ============================================================================
do $$
begin
  if exists (select 1 from pg_policies where polname = 'Anyone can view clients') then
    drop policy "Anyone can view clients" on customers;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can create clients') then
    drop policy "Anyone can create clients" on customers;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can update clients') then
    drop policy "Anyone can update clients" on customers;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can delete clients') then
    drop policy "Anyone can delete clients" on customers;
  end if;

  if exists (select 1 from pg_policies where polname = 'Anyone can view orders') then
    drop policy "Anyone can view orders" on projects;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can create orders') then
    drop policy "Anyone can create orders" on projects;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can update orders') then
    drop policy "Anyone can update orders" on projects;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can delete orders') then
    drop policy "Anyone can delete orders" on projects;
  end if;

  if exists (select 1 from pg_policies where polname = 'Anyone can view services') then
    drop policy "Anyone can view services" on services;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can create services') then
    drop policy "Anyone can create services" on services;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can update services') then
    drop policy "Anyone can update services" on services;
  end if;
  if exists (select 1 from pg_policies where polname = 'Anyone can delete services') then
    drop policy "Anyone can delete services" on services;
  end if;
end$$;

-- Customers policies
create policy if not exists "customers_select_all"
  on customers for select
  to authenticated
  using (true);

create policy if not exists "customers_insert_admin_manager"
  on customers for insert
  to authenticated
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "customers_update_admin_manager"
  on customers for update
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "customers_delete_admin"
  on customers for delete
  to authenticated
  using (is_admin());

-- Projects policies
create policy if not exists "projects_select_all"
  on projects for select
  to authenticated
  using (true);

create policy if not exists "projects_insert_admin_manager"
  on projects for insert
  to authenticated
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "projects_update_admin_manager"
  on projects for update
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "projects_delete_admin"
  on projects for delete
  to authenticated
  using (is_admin());

-- Services policies
create policy if not exists "services_select_all"
  on services for select
  to authenticated
  using (true);

create policy if not exists "services_write_admin_manager"
  on services for all
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

-- Project services policies
create policy if not exists "project_services_select_all"
  on project_services for select
  to authenticated
  using (true);

create policy if not exists "project_services_write_admin_manager"
  on project_services for all
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

-- Work logs policies
create policy if not exists "work_logs_select_all"
  on work_logs for select
  to authenticated
  using (true);

create policy if not exists "work_logs_insert_staff"
  on work_logs for insert
  to authenticated
  with check (auth_role() in ('admin', 'manager', 'employee'));

create policy if not exists "work_logs_update_admin_manager"
  on work_logs for update
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "work_logs_delete_admin_manager"
  on work_logs for delete
  to authenticated
  using (auth_role() in ('admin', 'manager'));

-- Shift plans policies (override permissive defaults)
do $$
begin
  if exists (select 1 from pg_policies where polname = 'Allow authenticated read shift_plans') then
    drop policy "Allow authenticated read shift_plans" on shift_plans;
  end if;
  if exists (select 1 from pg_policies where polname = 'Allow authenticated write shift_plans') then
    drop policy "Allow authenticated write shift_plans" on shift_plans;
  end if;
end$$;

create policy if not exists "shift_plans_select_all"
  on shift_plans for select
  to authenticated
  using (true);

create policy if not exists "shift_plans_insert_admin_manager"
  on shift_plans for insert
  to authenticated
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "shift_plans_update_admin_manager"
  on shift_plans for update
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "shift_plans_delete_admin_manager"
  on shift_plans for delete
  to authenticated
  using (auth_role() in ('admin', 'manager'));

-- Company policies (remove public select)
do $$
begin
  if exists (select 1 from pg_policies where polname = 'Allow public read company') then
    drop policy "Allow public read company" on company;
  end if;
  if exists (select 1 from pg_policies where polname = 'Allow authenticated write company') then
    drop policy "Allow authenticated write company" on company;
  end if;
end$$;

create policy if not exists "company_select_authenticated"
  on company for select
  to authenticated
  using (true);

create policy if not exists "company_update_admin_manager"
  on company for update
  to authenticated
  using (auth_role() in ('admin', 'manager'))
  with check (auth_role() in ('admin', 'manager'));

create policy if not exists "company_insert_admin"
  on company for insert
  to authenticated
  with check (is_admin());
