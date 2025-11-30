# App1 Datový Model (CRM)

## Přehled

App1 používá relační databázi PostgreSQL hostovanou na Supabase. Model je zaměřen na správu zákazníků, zakázek a cenových nabídek.

## Tabulky

### `clients`

Centrální tabulka pro zákazníky.

- **PK**: `id` (UUID)
- **Sloupce**: `name` (NOT NULL), `email`, `phone`, `address`, `company`
- **Vztahy**: 1:N k `orders`

### `orders`

Hlavní entita pro zakázky.

- **PK**: `id` (UUID)
- **FK**: `client_id` -> `clients.id` (CASCADE)
- **Sloupce**:
  - `order_number` (UNIQUE, NOT NULL)
  - `title` (NOT NULL), `description`
  - `status` (ENUM: 'nova', 'v_reseni', 'ceka_na_zakaznika', 'hotovo', 'zruseno')
  - `priority` (ENUM: 'low', 'medium', 'high')
  - `total_amount`, `due_date`
- **Vztahy**:
  - 1:N k `order_services`
  - 1:N k `quotes`

### `services`

Katalog služeb (ceník).

- **PK**: `id` (UUID)
- **Sloupce**: `name` (NOT NULL), `description`, `unit_price` (NOT NULL), `unit` (default 'ks'), `category`

### `order_services`

Vazební tabulka pro položky zakázky (M:N mezi orders a services, ale s extra daty).

- **PK**: `id` (UUID)
- **FK**: `order_id` -> `orders.id` (CASCADE)
- **FK**: `service_id` -> `services.id` (CASCADE)
- **Sloupce**: `quantity` (default 1), `unit_price`, `total_price`, `notes`
- **Poznámka**: Ukládá snapshot ceny (`unit_price`) v době přidání.

### `quotes`

Cenové nabídky vázané na zakázku.

- **PK**: `id` (UUID)
- **FK**: `order_id` -> `orders.id` (CASCADE)
- **Sloupce**:
  - `quote_number` (UNIQUE, NOT NULL)
  - `total_amount` (NOT NULL)
  - `status` (ENUM: 'draft', 'sent', 'accepted', 'rejected')
  - `valid_until`, `notes`

## ER Diagram

```mermaid
erDiagram
    clients ||--o{ orders : "has"
    orders ||--o{ order_services : "contains"
    services ||--o{ order_services : "used_in"
    orders ||--o{ quotes : "generates"

    clients {
        uuid id PK
        string name
        string email
        string phone
        string company
    }

    orders {
        uuid id PK
        uuid client_id FK
        string order_number
        string status
        string priority
        decimal total_amount
    }

    services {
        uuid id PK
        string name
        decimal unit_price
        string unit
        string category
    }

    order_services {
        uuid id PK
        uuid order_id FK
        uuid service_id FK
        decimal quantity
        decimal unit_price
        decimal total_price
    }

    quotes {
        uuid id PK
        uuid order_id FK
        string quote_number
        decimal total_amount
        string status
    }
```

## Poznámky k designu

- **Silné stránky**:
  - Správné použití UUID.
  - Snapshotování cen v `order_services` (změna ceníku neovlivní existující zakázky).
  - Kaskádové mazání (smazání klienta smaže zakázky).
- **Slabé stránky**:
  - Chybí tabulka pro zaměstnance/uživatele (zatím řešeno jen přes Auth users, ale bez profilu).
  - Chybí fotodokumentace.
  - `status` a `priority` jsou TEXT s CHECK constraintem místo nativního ENUM typu (což je v Supabase ok, ale méně striktní).
