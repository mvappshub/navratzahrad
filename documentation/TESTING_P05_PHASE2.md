# ⚠️ NEIMPLEMENTOVÁNO

Tento testovací dokument popisuje testy pro **P-05 Phase 2**, která zahrnuje tabulky `customer_addresses`, `project_assignments` a `project_schedule`.

**Aktuální stav:**
- ❌ Tabulka `customer_addresses` NEEXISTUJE v databázi
- ❌ Tabulka `project_schedule` NEEXISTUJE v databázi
- ✅ Tabulka `project_assignments` EXISTUJE (částečně implementována)
- ❌ Sloupec `projects.site_address_id` NEEXISTUJE

**Před spuštěním těchto testů:**
1. Aplikujte migraci: `supabase/migrations/20251201000000_create_phase2_tables.sql`
2. Regenerujte TypeScript typy
3. Vytvořte React Query hooks pro nové tabulky

**Pro aktuální stav databáze viz:** `DATABASE_STATUS.md`

---

# P-05 Phase 2 Testing Checklist

## 1. Database Migration Verification
- ⚠️ Pouze `project_assignments` je implementována, ostatní tabulky chybí.
- [ ] Migration applies without errors (`supabase db push` / `supabase migration up`)
- [ ] Tables created:
  - [ ] `customer_addresses` (chybí)
  - [x] `project_assignments` (existuje)
  - [ ] `project_schedule` (chybí)
- [ ] Column added: `projects.site_address_id`
- [ ] Indexes created (addresses x2, assignments x2, schedule x3, projects x1)
- [ ] RLS enabled on all new tables with authenticated policies
- [ ] Triggers created: `customer_addresses` updated_at, `project_schedule` updated_at
- [ ] Unique constraint on `(project_id, employee_id)` works
- [ ] Address type CHECK enforces `billing/site`

## 2. Data Migration Verification
- [ ] `customers.address` values migrated into `customer_addresses`
- [ ] Counts match between source and destination
- [ ] Migrated rows have `type='billing'` and `is_primary=true`
- [ ] Sample addresses match original text values
- [ ] Null/empty addresses skipped

## 3. Foreign Key Constraints
- [ ] customer_addresses.customer_id → customers (cascade delete)
- [ ] project_assignments.project_id → projects (cascade delete)
- [ ] project_assignments.employee_id → employees (cascade delete)
- [ ] project_schedule.project_id → projects (cascade delete)
- [ ] projects.site_address_id → customer_addresses (nullable, no cascade)
- [ ] project_assignments.assigned_by → auth.users (nullable)

## 4. RLS Policy Testing
- [ ] Authenticated user can SELECT all three tables
- [ ] Authenticated user can INSERT/UPDATE/DELETE all three tables
- [ ] Unauthenticated (anon) user blocked

## 5. React Query Hooks - customer_addresses
- [ ] `useCustomerAddresses(customerId)` returns addresses ordered with primary first
- [ ] `useCreateCustomerAddress()` creates and invalidates cache
- [ ] `useUpdateCustomerAddress()` updates and shows toast
- [ ] `useDeleteCustomerAddress()` deletes and invalidates cache
- [ ] Disabled when customerId is falsy

## 6. React Query Hooks - project_assignments
- [ ] `useProjectAssignments(projectId)` returns assignments with employee JOIN
- [ ] Create mutation works; duplicate assignment surfaces friendly error
- [ ] Update mutation changes role
- [ ] Delete mutation removes assignment

## 7. React Query Hooks - project_schedule
- [ ] `useProjectSchedule(projectId)` orders by scheduled_date ASC
- [ ] Create mutation inserts item
- [ ] Update mutation edits fields (title/date/times/status)
- [ ] Complete mutation sets is_completed + completed_at
- [ ] Delete mutation removes item

## 8. TypeScript Types
- [ ] Regenerate types (`npx supabase gen types typescript ...`)
- [ ] Types exist for customer_addresses, project_assignments, project_schedule
- [ ] projects includes site_address_id
- [ ] Hooks compile without TS errors

## 9. Integration Testing
- [ ] Create customer → create address → assign to project.site_address_id
- [ ] Create project → assign employee → verify assignment present
- [ ] Create project → add schedule item → verify listing
- [ ] Delete project cascades assignments + schedule
- [ ] Delete employee cascades assignments

## 10. Edge Cases
- [ ] Customer with no addresses returns empty array
- [ ] Project with no assignments/schedule returns empty arrays
- [ ] Schedule item with null time_from/time_to allowed
- [ ] Empty assigned_employees array allowed
- [ ] Address without GPS allowed
- [ ] Multiple primary addresses prevented at app level

## 11. Performance
- [ ] JOIN query (assignments) responds <500ms for sample data
- [ ] Indexes used on project_id, customer_id, scheduled_date (EXPLAIN)

## 12. Regression Testing
- [ ] P-01 to P-10 features unaffected
- [ ] Forms and customer address field still work (legacy column intact)
- [ ] Photo upload/EXIF unaffected
