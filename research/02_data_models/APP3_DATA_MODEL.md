# App3 Datový Model (AI Order Manager)

## Přehled

App3 používá jednoduchý in-memory datový model definovaný pomocí TypeScript interfaces. Data jsou uložena v lokálním stavu (`useState`) a inicializována konstantou `INITIAL_ORDERS`. Model je optimalizován pro rychlé prototypování a AI interakci.

## Entity

### `Order`

Hlavní entita, která v sobě agreguje všechna data (včetně klienta).

- **PK**: `id` (string 'ORD-XXX')
- **Sloupce**:
  - `clientName`, `companyName`, `address`, `email`, `phone` (Klient je součástí objednávky, není normalizován)
  - `status` ('Aktivní' | 'Dokončeno' | 'Plán')
  - `thumbnail` (URL obrázku)

### `OrderItem`

Položka rozpočtu.

- **PK**: `id` (string)
- **Sloupce**: `description`, `unit`, `price`, `quantity`, `area`
- **Vztah**: Vnořeno v `Order.items`

### `OrderTask`

Úkol v kalendáři.

- **PK**: `id` (string)
- **Sloupce**: `title`, `date` (YYYY-MM-DD), `completed` (boolean), `recurrence` ('none' | 'monthly' | 'yearly')
- **Vztah**: Vnořeno v `Order.tasks`

### `OrderPhoto`

Fotografie.

- **PK**: `id` (string)
- **Sloupce**: `url`, `timestamp`, `note`
- **Vztah**: Vnořeno v `Order.photos`

## ER Diagram

```mermaid
erDiagram
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ OrderTask : "schedules"
    Order ||--o{ OrderPhoto : "documents"

    Order {
        string id PK
        string clientName
        string status
        string address
    }

    OrderItem {
        string id PK
        string description
        number price
        number quantity
    }

    OrderTask {
        string id PK
        string title
        string date
        boolean completed
    }

    OrderPhoto {
        string id PK
        string url
        string note
    }
```

## Poznámky k designu

- **Silné stránky**:
  - Jednoduchost pro AI (AI vidí celý kontext objednávky v jednom JSON objektu).
  - `recurrence` u úkolů je užitečná vlastnost pro zahradnické práce (sezónní údržba).
- **Slabé stránky**:
  - **Denormalizace**: Klient není samostatná entita. Pokud má klient více zakázek, jeho data se duplikují.
  - **Chybí backend**: Data se neukládají.
  - **Chybí ceník**: Ceník je jen konstanta v kódu, položky objednávky na něj nemají vazbu (jen kopírují hodnoty).
