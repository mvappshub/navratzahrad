# App2 Datový Model (GreenKeep)

## Přehled

App2 používá TypeScript interfaces pro definici datového modelu. Aplikace je navržena jako multi-tenant (obsahuje `company_id`), což je důležitý rozdíl oproti App1. Model je mnohem komplexnější a pokrývá provozní potřeby realizační firmy.

## Entity

### `Company` & `User`

Základní entity pro multi-tenancy a autentizaci.

- **Company**: `id`, `name`, `ico`, `address`
- **User**: `id`, `company_id`, `role` ('admin' | 'manager' | 'tech')

### `Customer`

Rozšířená správa zákazníků.

- **PK**: `id`
- **Sloupce**: `name`, `ico`, `dic`, `email`, `phone`, `note`
- **Vztahy**: 1:N k `CustomerAddress`

### `CustomerAddress`

Oddělené adresy (fakturační vs. realizační).

- **PK**: `id`
- **FK**: `customer_id`
- **Sloupce**: `type` ('billing' | 'site'), `street`, `city`, `zip`, `gps`

### `Project` (Zakázka)

Centrální entita.

- **PK**: `id`
- **FK**: `customer_id`, `site_address_id`
- **Sloupce**: `status` ('plan' | 'active' | 'done' | 'archived'), `start_date`, `end_date`

### `Employee` & `ProjectAssignment`

Správa zaměstnanců a jejich přiřazení.

- **Employee**: `id`, `user_id` (link na login), `hourly_rate`
- **ProjectAssignment**: Vazba M:N mezi Project a Employee

### `ProjectPriceItem` (Rozpočet)

Položky rozpočtu zakázky.

- **PK**: `id`
- **FK**: `project_id`, `catalog_item_id` (volitelné)
- **Sloupce**: `name`, `quantity`, `unit_price`, `vat_rate`, `discount_percent`
- **Poznámka**: Obsahuje vypočítané hodnoty (`line_total_no_vat`, `line_total_vat`).

### `Photo`

Fotodokumentace.

- **PK**: `id`
- **FK**: `project_id`, `uploaded_by`
- **Sloupce**: `storage_path`, `gps`, `source` ('mobile' | 'web'), `note`

### `WorkLog` & `ShiftPlan`

Evidence práce a plánování.

- **WorkLog**: Zpětný zápis (`hours`, `description`)
- **ShiftPlan**: Plánování do budoucna (`time_from`, `time_to`)

## ER Diagram

```mermaid
erDiagram
    Company ||--o{ User : "employs"
    Company ||--o{ Customer : "manages"
    Company ||--o{ Project : "owns"
    
    Customer ||--o{ CustomerAddress : "has"
    Customer ||--o{ Project : "orders"
    
    Project ||--o{ ProjectPriceItem : "contains"
    Project ||--o{ ProjectAssignment : "has"
    Project ||--o{ Photo : "documents"
    Project ||--o{ WorkLog : "logs"
    Project ||--o{ ProjectScheduleItem : "plans"

    Employee ||--o{ ProjectAssignment : "assigned_to"
    Employee ||--o{ WorkLog : "reports"
    Employee ||--o{ ShiftPlan : "scheduled_in"

    Project {
        string id PK
        string status
        string name
    }

    Customer {
        string id PK
        string name
        string ico
    }

    ProjectPriceItem {
        string id PK
        string name
        decimal unit_price
        decimal quantity
        decimal vat_rate
    }

    Photo {
        string id PK
        string storage_path
        string gps_lat
        string gps_lon
    }
```

## Poznámky k designu

- **Silné stránky**:
  - **Multi-tenancy**: Připraveno pro SaaS (více firem).
  - **Adresy**: Oddělení `CustomerAddress` je best practice (klient má sídlo jinde než je stavba).
  - **GPS**: Podpora pro geolokaci u adres a fotek.
  - **DPH**: Explicitní práce s `vat_rate` a `line_total_vat`.
- **Slabé stránky**:
  - Chybí vazba na externí ceník (pouze volitelné `catalog_item_id`), což je ale možná záměr pro flexibilitu.
  - `ProjectScheduleItem` ukládá `assigned_employees` jako pole stringů (array), což není ideální pro relační integritu (lepší by byla vazební tabulka).
