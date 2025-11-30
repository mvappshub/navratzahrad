-- P-01 Terminology migration: clients/orders -> customers/projects

-- 1) Rename core tables
ALTER TABLE public.clients RENAME TO customers;
ALTER TABLE public.orders RENAME TO projects;
ALTER TABLE public.order_services RENAME TO project_services;

-- 2) Rename foreign key columns
ALTER TABLE public.projects RENAME COLUMN client_id TO customer_id;
ALTER TABLE public.project_services RENAME COLUMN order_id TO project_id;
ALTER TABLE public.quotes RENAME COLUMN order_id TO project_id;

-- 3) Rename numbering column
ALTER TABLE public.projects RENAME COLUMN order_number TO project_number;

-- 4) Rename triggers to align with new table names
ALTER TRIGGER update_orders_updated_at ON public.projects RENAME TO update_projects_updated_at;
ALTER TRIGGER update_clients_updated_at ON public.customers RENAME TO update_customers_updated_at;

-- 5) Notes: PostgreSQL automatically updates indexes/constraints sequences when renaming tables.

-- Rollback plan (manual):
-- ALTER TABLE public.customers RENAME TO clients;
-- ALTER TABLE public.projects RENAME TO orders;
-- ALTER TABLE public.project_services RENAME TO order_services;
-- ALTER TABLE public.orders RENAME COLUMN customer_id TO client_id;
-- ALTER TABLE public.order_services RENAME COLUMN project_id TO order_id;
-- ALTER TABLE public.quotes RENAME COLUMN project_id TO order_id;
-- ALTER TABLE public.orders RENAME COLUMN project_number TO order_number;
-- ALTER TRIGGER update_projects_updated_at ON public.orders RENAME TO update_orders_updated_at;
-- ALTER TRIGGER update_customers_updated_at ON public.clients RENAME TO update_clients_updated_at;
