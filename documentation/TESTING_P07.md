# P-07 Form Validation & UX Checklist

## ✅ Stav implementace

**P-07 Form Validation je IMPLEMENTOVÁNO:**
- ✅ Všechny potřebné tabulky existují (customers, projects, services)
- ✅ Zod schemas jsou definovány v `src/schemas/`
- ✅ React Hook Form dialogy jsou implementovány

Tyto testy lze spustit bez dalších úprav.

---

Use this list to validate the standardized Zod + React Hook Form dialogs.

## Schema Validation
- Customer schema: required `name`, email format errors, phone regex, max lengths, optional fields trimmed.
- Project schema: required `name` and `customer_id`, UUID validation, status enum (`plan/active/done/archived`), date range (`end_date` after `start_date`), priority enum.
- Service schema: required `name/unit/unit_price`, number coercion, max lengths, optional description/category.

## AddCustomerDialog
- Dialog opens/closes and resets on close.
- Required `name` shows validation on blur/submit.
- Invalid email/phone rejected with Czech messages.
- Successful creation inserts customer, shows success toast, resets form.
- Loading state prevents double submit; Supabase error surfaces toast.

## EditCustomerDialog
- Form pre-populated from selected customer (including address).
- Validation errors display under fields.
- Successful update persists changes and closes dialog.
- Loading state and error handling mirror add dialog.

## AddProjectDialog
- Customers dropdown lists all customers.
- Required `name`/`customer_id` enforced; status/priority enums validated.
- Date validation blocks `end_date` before `start_date`.
- Successful creation inserts with name/description/status/priority/start/end; form resets and closes.
- Project number handled by database trigger (no client generation).

## ServiceFormDialog
- Imports schema from `src/schemas/service`.
- Create/edit flows still work; required fields validated; number coercion works.

## Integration Checks
- New customer appears in Customers list; edits reflect in detail page.
- New project appears in Projects list with selected customer.
- Dropdowns reflect latest customers after creations.

## Validation Edge Cases
- Empty submit shows all required errors.
- Invalid email/phone/UUID blocked.
- End date before start date blocked with message.
- Overlong text fields rejected; negative prices rejected.

## UI/UX
- Error messages in Czech and under fields.
- Inputs keep consistent sizing (`h-8`, `text-xs`).
- Loading states disable controls to prevent re-submit.
- Dialogs close only on successful operations.
