# Srovnání Datových Modelů a Návrh Sjednocení

## Přehled

Tento dokument porovnává datové modely App1 (CRM), App2 (GreenKeep) a App3 (AI Manager) a navrhuje sjednocené schéma pro finální aplikaci.

## Mapování Entit

| Sjednocená Entita | App1 (Supabase) | App2 (Types) | App3 (In-Memory) | Poznámka |
|-------------------|-----------------|--------------|------------------|----------|
| **Customer** | `clients` | `Customer` | (součást `Order`) | Použít model App2 (s `CustomerAddress`), ale zachovat vazbu na Supabase. |
| **Project** | `orders` | `Project` | `Order` | Přejmenovat `orders` na `projects`. Převzít stavy z App2. |
| **ProjectItem** | `order_services` | `ProjectPriceItem` | `OrderItem` | Rozpočet. Převzít logiku DPH z App2. |
| **ServiceCatalog** | `services` | `PriceCatalogItem` | `CATALOG_ITEMS` | Ceník. Zachovat Supabase tabulku `services`. |
| **Employee** | - | `Employee` | - | **Nová tabulka**. Nutné pro přiřazování práce. |
| **WorkLog** | - | `WorkLog` | - | **Nová tabulka**. Evidence práce. |
| **Photo** | - | `Photo` | `OrderPhoto` | **Nová tabulka**. Klíčová funkce. |
| **ProjectTask** | - | `ProjectScheduleItem` | `OrderTask` | **Nová tabulka**. Plánování. |
| **Quote** | `quotes` | (součást `Activity`) | - | Zachovat z App1, ale rozšířit o logiku z App2 (PDF export). |

## Analýza Rozdílů

### 1. Zákazníci vs. Klienti

- **App1**: Jednoduchá tabulka `clients`.
- **App2**: `Customer` + `CustomerAddress` (fakturační vs. realizační adresa).
- **Rozhodnutí**: Adoptovat model App2. Zákazník může mít více adres (sídlo firmy vs. zahrada).

### 2. Zakázky vs. Projekty

- **App1**: `orders` s `order_number`.
- **App2**: `Project` s daty zahájení/ukončení a stavy (Plan, Active, Done).
- **Rozhodnutí**: Přejmenovat na `projects`. Přidat `start_date`, `end_date` a `status` enum z App2. Zachovat `order_number` pro variabilní symboly.

### 3. Rozpočet a Ceny

- **App1**: `order_services` ukládá `unit_price` a `total_price`.
- **App2**: `ProjectPriceItem` explicitně řeší DPH (`vat_rate`, `line_total_vat`).
- **Rozhodnutí**: Přidat podporu DPH do databáze.

### 4. Chybějící entity v App1

App1 je čisté CRM, chybí mu provozní data:

- **Fotky**: Nutné vytvořit tabulku `project_photos` napojenou na Supabase Storage.
- **Lidé**: Nutné vytvořit `employees` a `work_logs` pro sledování nákladů.
- **Plán**: Nutné vytvořit `project_tasks` pro kalendář.

## Návrh Sjednoceného Schématu (Draft)

```mermaid
erDiagram
    customers ||--o{ customer_addresses : "has"
    customers ||--o{ projects : "orders"
    
    projects ||--o{ project_items : "contains"
    projects ||--o{ project_tasks : "plans"
    projects ||--o{ project_photos : "documents"
    projects ||--o{ quotes : "generates"
    projects ||--o{ work_logs : "tracks"

    employees ||--o{ work_logs : "reports"
    employees ||--o{ project_assignments : "assigned_to"
    
    service_catalog ||--o{ project_items : "defines"

    customers {
        uuid id PK
        string name
        string ico
        string dic
        string email
        string phone
    }

    projects {
        uuid id PK
        uuid customer_id FK
        string name
        string status
        date start_date
        date end_date
    }

    project_items {
        uuid id PK
        uuid project_id FK
        string name
        decimal quantity
        decimal unit_price
        decimal vat_rate
    }
```

## Doporučení pro migraci

1. **Přejmenování**: `clients` -> `customers`, `orders` -> `projects`.
2. **Rozšíření**: Přidat sloupce pro DPH a adresy.
3. **Nové tabulky**: Vytvořit migrační skript pro `employees`, `photos`, `work_logs`.
4. **AI Integrace**: AI bude pracovat nad tímto sjednoceným schématem (ne nad in-memory daty z App3).
