# Analýza funkcí App2 (GreenKeep)

## Přehled

App2 (GreenKeep) je projektový manažer s důrazem na UI/UX, plánování a evidenci práce. Je postaven na Reactu a `shadcn/ui`, ale v současnosti používá pouze mock data. Jeho silnou stránkou je propracovaný frontend a specifické funkce pro realizační firmy (rozpočty, harmonogram, fotodokumentace).

## 1. Dashboard a Aktivita (F-06)

### Funkce

- **Rychlé statistiky**: Aktivní zakázky, fotky za týden, odpracované hodiny.
- **Activity Feed**: Časová osa aktivit (nahrání fotky, zápis práce, úprava nabídky).
- **Seznam zakázek**: Přehled s filtry a stavy (Plán, Aktivní, Hotovo).

### Implementace

- **Komponenty**: `Dashboard`, `ActivityFeed`, `StatsCards`.
- **Data**: Mock data (`mockActivities`, `mockProjects`).
- **Kvalita**: 5/5 (Vynikající UI, animace `animate-fade-in`).
- **Priorita**: P2 (Dashboard je skvělý pro přehled, ale není kritický pro základní funkčnost).

## 2. Detail zakázky a Rozpočet (F-02, F-03)

### Funkce

- **Soupis prací**: Detailní položkový rozpočet.
  - Oddělené sekce pro Realizátora a Investora.
  - Výpočet DPH (21%).
  - Katalog služeb v postranním panelu (Drag & Drop feel).
- **Galerie**: Grid zobrazení fotek s datem pořízení.
- **Evidence hodin**: Seznam odpracovaných hodin zaměstnanců na zakázce.

### Implementace

- **Komponenty**: `ProjectDetail` (používá Tabs pro přepínání pohledů).
- **Data**: `ProjectPriceItem`, `Photo`, `WorkLog`.
- **Kvalita**: 5/5 (Komplexní a přehledné UI).
- **Priorita**: P1 (Kritická funkčnost pro sjednocenou aplikaci).

### Poznámky

- Logika výpočtu cen (s DPH/bez DPH) je implementována přímo v komponentě.
- Katalog služeb je implementován lépe než v App1 (rychlé přidávání tlačítkem +).

## 3. Plánování a Harmonogram (F-07)

### Funkce

- **Týdenní kalendář**: Zobrazení směn a úkolů v týdenním pohledu.
- **Přiřazování zaměstnanců**: K úkolům lze přiřadit zaměstnance.
- **Navigace**: Posun po týdnech.

### Implementace

- **Komponenty**: `Schedule`, `TabsContent value="schedule"` v `ProjectDetail`.
- **Data**: `ProjectScheduleItem`, `ShiftPlan`.
- **Kvalita**: 4/5 (Visuálně pěkné, ale chybí drag & drop interakce).
- **Priorita**: P2.

## 4. Mobilní Uploader (F-08)

### Funkce

- **Dedikované mobilní UI**: Zjednodušené rozhraní pro telefony.
- **Workflow**: Výběr zakázky -> Vyfotit -> Náhled -> Odeslat.
- **Simulace kamery**: UI prvky pro focení (spoušť, mřížka).

### Implementace

- **Komponenty**: `MobileUploader`.
- **Kvalita**: 5/5 (Perfektní UX pro terénní pracovníky).
- **Priorita**: P1 (Klíčová funkce pro sběr dat z terénu).

## 5. Správa entit (F-01, F-09)

### Funkce

- **Odběratelé**: Adresář klientů s počtem zakázek a kontakty.
- **Zaměstnanci**: Seznam s hodinovou sazbou a stavem (Aktivní/Neaktivní).
- **Statistiky**: Průměr odpracovaných hodin na zaměstnance.

### Implementace

- **Komponenty**: `Customers`, `Employees`.
- **Data**: `Customer`, `Employee`.
- **Kvalita**: 4/5.
- **Priorita**: P2.

## 6. UI/UX a Layout (F-12)

### Funkce

- **Sidebar navigace**: Pevný postranní panel s aktivními stavy.
- **Header**: Vyhledávání, notifikace, uživatelské menu.
- **Design System**: Konzistentní použití barev (Primary, Muted, Destructive) a typografie.

### Implementace

- **Komponenty**: `MainLayout`, `Sidebar`, `Header`.
- **Kvalita**: 5/5.
- **Priorita**: P1 (Tento layout by měl být základem pro sjednocenou aplikaci).

## Shrnutí kvality kódu

| Komponenta | Kvalita | Poznámky |
|------------|---------|----------|
| ProjectDetail | 5/5 | Velmi komplexní, ale přehledný kód. |
| MobileUploader | 5/5 | Skvělé oddělení stavů (view state pattern). |
| Layout (Sidebar) | 5/5 | Profesionální struktura navigace. |
| Types | 5/5 | Detailní TypeScript definice, které chybí v App1 (pro FE logiku). |

## Doporučení pro sjednocení

1. **Adoptovat Layout z App2**: Použít `MainLayout`, `Sidebar` a `Header` jako základ.
2. **Použít ProjectDetail jako vzor**: Nahradit `OrderDetail` z App1 tímto designem, ale napojit na Supabase data.
3. **Integrovat MobileUploader**: Přenést tuto komponentu a napojit na Supabase Storage.
4. **Rozšířit datový model App1**: Přidat tabulky pro `employees`, `work_logs`, `project_schedule` podle typů z App2.
