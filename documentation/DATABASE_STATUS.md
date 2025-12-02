# Supabase Databázový Přehled

## 1. Úvod

- Datum poslední aktualizace: 2025-12-02
- Projekt: navrat-zahrad (blkzkhwswxfjkfxarvzu)
- Region: eu-central-1
- PostgreSQL verze: 17.6.1.054

## 2. Implementované tabulky (10)

- **customers** – zákazníci; Columns: 8; RLS: enabled; Rows: 3 (seed)
- **projects** – zakázky/projekty; Columns: 11; RLS: enabled; Rows: 0 (kontrola nutná před testy)
- **project_services** – položky rozpočtu; Columns: 8; RLS: enabled; Rows: 0
- **services** – katalog služeb; Columns: 8; RLS: enabled; Rows: 5 (seed)
- **quotes** – nabídky; Columns: 9; RLS: enabled; Rows: 0
- **employees** – zaměstnanci; Columns: 9; RLS: enabled; Rows: 1
- **work_logs** – záznamy práce; Columns: 8; RLS: enabled; Rows: 0
- **project_photos** – fotodokumentace; Columns: 13; RLS: enabled; Rows: 0
- **project_assignments** – přiřazení zaměstnanců k projektům; Columns: 7; RLS: enabled; Rows: 0
- **user_roles** – role uživatelů; Columns: 3; RLS: enabled; Rows: 0

## 3. Neimplementované tabulky (plánované)

- **customer_addresses** (Phase 2) – migrace: `supabase/migrations/20251201000000_create_phase2_tables.sql`; důvod: migrace NEAPLIKOVÁNA
- **project_schedule** (Phase 2) – migrace: `supabase/migrations/20251201000000_create_phase2_tables.sql`; důvod: migrace NEAPLIKOVÁNA
- **shift_plans** (Phase 3) – migrace: `supabase/migrations/20251203000000_create_phase3_tables.sql`; důvod: migrace NEAPLIKOVÁNA
- **company** (Phase 3) – migrace: `supabase/migrations/20251203000000_create_phase3_tables.sql`; důvod: migrace NEAPLIKOVÁNA
- **activities** (Phase 3) – migrace: `supabase/migrations/20251202000000_create_activities_table.sql`; důvod: migrace NEAPLIKOVÁNA (audit logging chybí)

## 4. Aplikované migrace (dle `list_migrations`)

- 20251125004540_1609d63c-0678-4789-bc20-b8d58e8cce77.sql
- 20251129000000_rename_terminology.sql
- 20251130000000_create_mvp_tables.sql
- 20251130000001_create_storage_bucket.sql
- 20251130000002_test_data.sql
- 20251130021651_p02_migrations
- (Supabase systémová migrace) init schema – zaznamenána v `list_migrations`
- (Supabase systémová migrace) auth schema – zaznamenána v `list_migrations`
- (Supabase systémová migrace) storage schema – zaznamenána v `list_migrations`

## 5. Neaplikované migrace

- 20251201000000_create_phase2_tables.sql (částečně plánováno, v DB pouze `project_assignments`)
- 20251202000000_create_activities_table.sql
- 20251203000000_create_phase3_tables.sql
- 20251204000000_p08_authentication.sql
- 20251205000000_create_test_users.sql

## 6. Storage buckets

- `project-photos` – privátní bucket, RLS aktivní (ověřeno)

## 7. Edge Functions

- ai-chat – status: neznámý (nutné ověřit deployment)
- create-employee-user – status: neznámý
- send-quote-email – status: neznámý

## 8. Doporučení

- Aplikovat chybějící migrace ve správném pořadí: 20251201000000 → 20251202000000 → 20251203000000 → 20251204000000 → 20251205000000.
- Po migracích regenerovat TypeScript typy (`npx supabase gen types ... > src/integrations/supabase/types.ts`).
- Ověřit závislosti: `activities` vyžaduje triggery z Phase 3; `customer_addresses` předchází `projects.site_address_id`.
- Pro produkční ověření projít checklisty v `TESTING_P03.md`, `TESTING_P05_PHASE2.md`, `TESTING_P05_PHASE3.md`.

## 9. Jak aktualizovat tento dokument

- Použij Supabase MCP server nebo Supabase CLI: `supabase db list --project-id blkzkhwswxfjkfxarvzu`.
- Získej seznam migrací: `supabase migration list`.
- Zkontroluj tabulky a počty řádků v Supabase Dashboard > Database.
- Po ověření nahraď výše uvedené počty řádků aktuálními hodnotami.
