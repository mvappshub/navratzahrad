-- P-05 Phase 3: Shift plans, company singleton, activities triggers
-- Rollback (manual):
--   DROP TRIGGER IF EXISTS trigger_log_project_created ON projects;
--   DROP TRIGGER IF EXISTS trigger_log_customer_created ON customers;
--   DROP TRIGGER IF EXISTS trigger_log_work_logged ON work_logs;
--   DROP FUNCTION IF EXISTS log_project_created();
--   DROP FUNCTION IF EXISTS log_customer_created();
--   DROP FUNCTION IF EXISTS log_work_logged();
--   DROP TABLE IF EXISTS shift_plans CASCADE;
--   DROP TABLE IF EXISTS company CASCADE;

-- =============================================================================
-- TABLE: shift_plans
-- =============================================================================
create table if not exists shift_plans (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  date date not null,
  shift_start time not null,
  shift_end time not null,
  break_minutes integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shift_plans_employee on shift_plans(employee_id);
create index if not exists idx_shift_plans_date on shift_plans(date);
create index if not exists idx_shift_plans_project on shift_plans(project_id);

alter table shift_plans enable row level security;

create policy if not exists "Allow authenticated read shift_plans"
  on shift_plans for select
  to authenticated
  using (true);

create policy if not exists "Allow authenticated write shift_plans"
  on shift_plans for all
  to authenticated
  using (true)
  with check (true);

drop trigger if exists set_shift_plans_updated_at on shift_plans;
create trigger set_shift_plans_updated_at
  before update on shift_plans
  for each row
  execute function update_updated_at_column();

-- =============================================================================
-- TABLE: company (singleton)
-- =============================================================================
create table if not exists company (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  street text,
  city text,
  zip text,
  country text default 'CZ',
  ico text,
  dic text,
  phone text,
  email text,
  website text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_company_singleton on company ((true));

alter table company enable row level security;

create policy if not exists "Allow public read company"
  on company for select
  to public
  using (true);

create policy if not exists "Allow authenticated write company"
  on company for all
  to authenticated
  using (true)
  with check (true);

drop trigger if exists set_company_updated_at on company;
create trigger set_company_updated_at
  before update on company
  for each row
  execute function update_updated_at_column();

insert into company (name, ico, dic)
values ('Návrat Zahrad', 'TODO', 'TODO')
on conflict do nothing;

-- =============================================================================
-- ACTIVITIES TRIGGERS (audit log)
-- =============================================================================
create or replace function log_project_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into activities (user_id, type, project_id, payload)
  values (auth.uid(), 'project_created', new.id, jsonb_build_object('project_name', new.title));
  return new;
end;
$$;

create or replace function log_customer_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into activities (user_id, type, customer_id, payload)
  values (auth.uid(), 'customer_created', new.id, jsonb_build_object('customer_name', new.name));
  return new;
end;
$$;

create or replace function log_work_logged()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into activities (user_id, type, project_id, employee_id, payload)
  values (
    auth.uid(),
    'work_logged',
    new.project_id,
    new.employee_id,
    jsonb_build_object('hours', new.hours, 'date', new.date)
  );
  return new;
end;
$$;

drop trigger if exists trigger_log_project_created on projects;
create trigger trigger_log_project_created
  after insert on projects
  for each row
  execute function log_project_created();

drop trigger if exists trigger_log_customer_created on customers;
create trigger trigger_log_customer_created
  after insert on customers
  for each row
  execute function log_customer_created();

drop trigger if exists trigger_log_work_logged on work_logs;
create trigger trigger_log_work_logged
  after insert on work_logs
  for each row
  execute function log_work_logged();
