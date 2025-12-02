-- Migration: Create activities table for AI audit logging
-- References: research/04_problems/P05_DATA_MODEL_EXTENSION.md, research/05_architecture/DATABASE_SCHEMA.md
-- Rollback: DROP TABLE IF EXISTS activities CASCADE;

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  type text not null,
  project_id uuid references projects (id) on delete set null,
  customer_id uuid references customers (id) on delete set null,
  employee_id uuid references employees (id) on delete set null,
  payload jsonb,
  created_at timestamptz not null default now()
);

comment on table activities is 'Audit log for user and AI actions (minimal version for P-03)';

create index if not exists idx_activities_user on activities (user_id);
create index if not exists idx_activities_type on activities (type);
create index if not exists idx_activities_project on activities (project_id);
create index if not exists idx_activities_created_at on activities (created_at desc);

alter table activities enable row level security;

create policy "Allow authenticated users to select activities"
  on activities for select
  to authenticated
  using (true);

create policy "Allow authenticated users to insert activities"
  on activities for insert
  to authenticated
  with check (true);

-- Note: Automatic triggers for broader activity logging are deferred to P-05 Phase 3.
