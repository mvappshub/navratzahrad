# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/abdbf538-fa14-4725-b5ff-81c709fbbc4a

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/abdbf538-fa14-4725-b5ff-81c709fbbc4a) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- AI - Google Gemini 2.0 Flash (via Supabase Edge Function `ai-chat`)
- Audit logging - `activities` table (⚠️ PLÁNOVÁNO - tabulka neexistuje v DB)
- Rate limiting - 10 AI requests/minute per user

## AI Assistant

GreenKeep AI běží na Google Gemini 2.0 Flash a pomáhá spravovat zákazníky, projekty, práce a harmonogramy.

- ⚠️ Tabulka `activities` není v aktuální databázi; audit log je zatím plánovaná funkcionalita.
- Architecture: Supabase Edge Function (`supabase/functions/ai-chat`) + React hook (`src/hooks/useAI`) + UI (`src/components/AIAssistant.tsx`)
- Features: čeština, kontext projektu/zákazníka, audit log (activities) ⚠️ plánováno, rate limiting (10 req/min)
- Capabilities: vytváří zákazníky/projekty, přidává položky rozpočtu, zapisuje práci, plánuje úkoly, vyhledává data

## AI Tools

1. add_project_item – `Přidej sekání trávy 100 m² za 15 Kč/m²`
2. create_customer – `Vytvoř zákazníka Jan Novák`
3. create_project – `Vytvoř projekt Zahrada Novák`
4. search_projects – `Najdi projekty pro Nováka`
5. add_work_log – `Zapiš 8 hodin práce`
6. schedule_task – `Naplánuj vertikutaci na 15. května`
7. get_project_summary – `Jaký je přehled projektu?`
8. search_customers – `Najdi zákazníky Novák`

## Phase 3 Additions (P-05)

- ⚠️ UPOZORNĚNÍ: Následující funkce jsou PLÁNOVANÉ, ale NEIMPLEMENTOVANÉ v aktuální databázi.
- Shift planning via `shift_plans` (směnové plány zaměstnanců) - neimplementováno
- Company singleton via `company` (firemní údaje pro nabídky/faktury) - neimplementováno
- Automatic activity logging (triggery pro projekty, zákazníky a work logy) - neimplementováno
- Migration: `supabase/migrations/20251203000000_create_phase3_tables.sql` (⚠️ NEAPLIKOVÁNA)

## Environment Setup

- GEMINI_API_KEY musí být nastaven v Supabase Dashboard > Project Settings > Edge Functions > Secrets
- Klíč získáš na https://aistudio.google.com/apikey
- Edge funkce používá `SUPABASE_URL` + `SUPABASE_ANON_KEY` a předaný uživatelský JWT (service role není potřeba); nastav je jako Edge Function secrets, pokud nejsou předvyplněné
- Nasazení AI funkce: `supabase functions deploy ai-chat`
- Nastavení secretu: `supabase secrets set GEMINI_API_KEY=<key>`

## Aktuální stav databáze

- Implementované tabulky: customers, projects, project_services, services, quotes, employees, work_logs, project_photos, project_assignments, user_roles
- Detailní přehled: `DATABASE_STATUS.md`

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/abdbf538-fa14-4725-b5ff-81c709fbbc4a) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
