# P-05 Phase 3 Testing Checklist

Shift plans, company singleton, and activities triggers.

## 1) Database Verification (Supabase Dashboard)
- [ ] `shift_plans` exists with columns: id, employee_id, project_id, date, shift_start, shift_end, break_minutes, notes, created_at, updated_at
- [ ] `company` exists with columns: id, name, street, city, zip, country, ico, dic, phone, email, website, logo_url, created_at, updated_at
- [ ] Indexes: idx_shift_plans_employee, idx_shift_plans_date, idx_shift_plans_project, idx_company_singleton
- [ ] RLS: shift_plans (authenticated SELECT/ALL), company (public SELECT, authenticated ALL)
- [ ] Triggers: set_shift_plans_updated_at, set_company_updated_at, trigger_log_project_created, trigger_log_customer_created, trigger_log_work_logged
- [ ] Default company row exists (`Návrat Zahrad`)
- [ ] Singleton check: inserting a second company row fails (unique constraint)

## 2) React Query Hooks Testing
- [ ] useShiftPlans() returns empty list or test data
- [ ] useCreateShiftPlan() creates a shift and invalidates cache
- [ ] useUpdateShiftPlan() updates a shift and shows toast
- [ ] useDeleteShiftPlan() removes a shift
- [ ] useCompany() returns the default company
- [ ] useUpdateCompany() updates company data
- [ ] useActivities() returns activity feed (including auto-logged events)

## 3) Triggers Testing
- [ ] Create project → activities contains type `project_created` with project_id and payload.project_name
- [ ] Create customer → activities contains type `customer_created`
- [ ] Add work log → activities contains type `work_logged` with employee_id, hours, date
- [ ] user_id in activities matches auth.uid()

## 4) Edge Cases
- [ ] Shift overlap allowed (no constraint) and handled in UI
- [ ] Shift without project_id works (nullable FK)
- [ ] Company singleton: second insert fails
- [ ] Activities payload contains expected JSON fields (project_name, customer_name, hours)

## 5) Integration Testing
- [ ] useShiftPlans(employeeId) filters by employee
- [ ] useActivities({ projectId }) filters by project
- [ ] useShiftPlans returns embedded employee/project objects
- [ ] useActivities returns embedded user/project/customer/employee objects

## 6) Regression Testing
- [ ] Existing tables/hooks (customers, projects, employees, work_logs, project_photos, etc.) still work
- [ ] Phase 2 hooks (customer_addresses, project_assignments, project_schedule) still work
- [ ] P-03 AI chat still works (activities schema intact)

## 7) Performance
- [ ] useActivities(limit 50) responds quickly (<500ms)
- [ ] useShiftPlans with filters is performant
- [ ] Activity triggers do not add significant latency to inserts
