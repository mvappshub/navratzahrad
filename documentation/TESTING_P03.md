# ⚠️ NEIMPLEMENTOVÁNO

Tento testovací dokument popisuje testy pro **AI Integration (P-03)**, která vyžaduje tabulku `activities`.

**Aktuální stav:**
- ❌ Tabulka `activities` NEEXISTUJE v databázi
- ❌ Triggery pro automatické logování NEJSOU aplikovány
- ⚠️ Edge Function `ai-chat` může existovat, ale audit logging nefunguje

**Před spuštěním těchto testů:**
1. Aplikujte migraci: `supabase/migrations/20251202000000_create_activities_table.sql`
2. Aplikujte migraci: `supabase/migrations/20251203000000_create_phase3_tables.sql` (obsahuje triggery)
3. Regenerujte TypeScript typy

**Pro aktuální stav databáze viz:** `DATABASE_STATUS.md`

---

# TESTING_P03 - AI Integration

## Database Tests
- ⚠️ Tyto testy nelze spustit, dokud není aplikována migrace pro `activities` tabulku.
- [ ] Activities table exists with correct schema (id, user_id, type, project_id, customer_id, employee_id, payload, created_at)
- [ ] RLS policies allow authenticated SELECT/INSERT
- [ ] Indexes exist on user_id, type, project_id, created_at

## Edge Function Tests
- [ ] ai-chat function deploys successfully (`supabase functions deploy ai-chat`)
- [ ] Function returns 401 without Authorization header
- [ ] Function returns 429 after 10 requests in 1 minute (rate limiting)
- [ ] GEMINI_API_KEY environment variable set in Supabase Dashboard

## Tool Tests (8 scenarios)
1. [ ] add_project_item: "Přidej do rozpočtu sekání trávy, 100 m², 15 Kč/m²" → creates project_services row, updates project total_amount
2. [ ] create_customer: "Vytvoř nového zákazníka Jan Novák, email jan@example.com, telefon 123456789" → creates customers row
3. [ ] create_project: "Vytvoř projekt Zahrada Novák pro zákazníka Jan Novák" → finds/creates customer, creates projects row with auto-generated project_number
4. [ ] search_projects: "Najdi všechny projekty pro zákazníka Novák" → returns projects array with customer JOIN
5. [ ] add_work_log: "Zapiš 8 hodin práce na projekt [ID] pro zaměstnance Petr Svoboda" → finds employee, creates work_logs row with today's date
6. [ ] schedule_task: "Naplánuj vertikutaci na 15. května" → creates project_schedule row with scheduled_date
7. [ ] get_project_summary: "Jaký je přehled projektu [ID]?" → returns summary with total_amount, work hours, photo count
8. [ ] search_customers: "Najdi zákazníky s příjmením Novák" → returns customers array filtered by name

## Audit Log Tests
- [ ] Each tool execution creates activities row with type='ai_action'
- [ ] Activities payload contains tool name, args, result
- [ ] Activities user_id matches authenticated user

## Client Integration Tests
- [ ] useAI hook maintains message history across multiple turns
- [ ] AIAssistant component displays user/model messages correctly
- [ ] Query invalidation triggers after actionPerformed=true (projects/customers lists refresh)
- [ ] Context passed correctly (projectId/customerId from props)
- [ ] Error toast shown on API failure

## End-to-End Tests
- [ ] Multi-turn conversation: "Vytvoř zákazníka X" → "Vytvoř pro něj projekt Y" → "Přidej položku Z" (uses context from previous turns)
- [ ] AI asks for missing info: "Přidej sekání trávy" → AI asks for quantity/price
- [ ] Rate limiting recovers after 1 minute

## Performance Tests
- [ ] Average response time < 3s for simple queries
- [ ] Average response time < 5s for tool calls
- [ ] No memory leaks in rate limiter Map (entries expire)

## Security Tests
- [ ] GEMINI_API_KEY not exposed in client-side code
- [ ] RLS policies prevent unauthorized activities access
- [ ] Tool execution respects RLS (can't modify other users' data)

## Regression Tests
- [ ] Existing CRUD operations still work (customers, projects, services)
- [ ] Photo upload still works (P-04)
- [ ] Forms still validate (P-07)
- [ ] Layout navigation still works (P-06)
