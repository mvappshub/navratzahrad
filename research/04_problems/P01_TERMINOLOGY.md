# P-01: Sjednocení terminologie

## 1. Popis problému

**Co je problém?**
Napříč třemi aplikacemi se používají různé termíny pro stejné entity:

- **Zákazník**: App1 používá "Client", App2 a App3 používají "Customer"
- **Zakázka/Projekt**: App1 a App3 používají "Order", App2 používá "Project"

**Proč je to problém?**

- Nekonzistentní terminologie ztěžuje pochopení kódu
- Komplikuje sjednocení datového modelu
- Může vést k chybám při migraci dat
- Zhoršuje uživatelskou zkušenost (UI texty)

**Jaký je dopad?**

- **Vysoký**: Ovlivňuje celou aplikaci (DB, API, UI, dokumentaci)
- **Priorita**: P1 (Kritická) - musí být vyřešeno před implementací

---

## 2. Současný stav

### Jak to řeší App1?

- **Databáze**: Tabulka `clients`, tabulka `orders`
- **TypeScript typy**: `Client`, `Order`
- **UI**: "Klient", "Zakázka"
- **Počet výskytů**:
  - "client" (lowercase): ~50 výskytů v kódu
  - "Client" (type): ~20 výskytů
  - "order" (lowercase): ~80 výskytů
  - "Order" (type): ~30 výskytů

### Jak to řeší App2?

- **TypeScript typy**: `Customer`, `Project`
- **UI**: "Odběratel", "Zakázka"
- **Mock data**: `mockCustomers`, `mockProjects`
- **Počet výskytů**:
  - "customer": ~40 výskytů
  - "Customer" (type): ~15 výskytů
  - "project": ~100 výskytů
  - "Project" (type): ~35 výskytů

### Jak to řeší App3?

- **TypeScript typy**: `Order` (obsahuje customer info inline)
- **UI**: "Zákazník", "Zakázka"
- **In-memory state**: `orders` array
- **Poznámka**: App3 nemá samostatnou entitu pro zákazníka

---

## 3. Možná řešení

### Řešení A: "Customer" + "Project"

**Popis**: Sjednotit na terminologii z App2

**Pros**:

- ✅ "Customer" je business-friendly termín (běžně používaný v B2B)
- ✅ "Project" lépe vystihuje dlouhodobější zakázky (stavební/zahradnické práce)
- ✅ App2 má nejlepší UI/UX, zachováme konzistenci
- ✅ Většina (2/3) aplikací už používá "Customer"

**Cons**:

- ❌ Nutné přejmenovat všechny tabulky v App1 Supabase
- ❌ Breaking change pro existující data v App1
- ❌ Nutné aktualizovat všechny TypeScript typy v App1

**Náročnost**: 8 hodin

- 2h: Vytvoření migračních SQL scriptů
- 3h: Aktualizace TypeScript typů a importů
- 2h: Aktualizace UI textů
- 1h: Testování

**Rizika**:

- Ztráta dat při chybné migraci
- Nutnost downtime při aplikaci migrace

---

### Řešení B: "Client" + "Order"

**Popis**: Sjednotit na terminologii z App1

**Pros**:

- ✅ Žádné změny v App1 databázi (nejméně rizikové)
- ✅ "Order" je kratší a běžně používaný termín
- ✅ Menší rozsah změn (pouze App2 mock data)

**Cons**:

- ❌ "Client" zní méně profesionálně než "Customer"
- ❌ "Order" evokuje spíše e-commerce než dlouhodobé projekty
- ❌ Jde proti best practices App2 (která má nejlepší UX)
- ❌ Nutné změnit všechny UI texty v App2

**Náročnost**: 6 hodin

- 3h: Aktualizace TypeScript typů v App2
- 2h: Aktualizace UI textů v App2
- 1h: Testování

**Rizika**:

- Nižší UX kvalita (méně vhodné termíny)

---

### Řešení C: Hybridní přístup (aliasy)

**Popis**: Vytvořit TypeScript aliasy pro oba termíny

```typescript
// Primární typy
export type Customer = { ... };
export type Project = { ... };

// Aliasy pro zpětnou kompatibilitu
export type Client = Customer;
export type Order = Project;
```

**Pros**:

- ✅ Zpětná kompatibilita s App1 kódem
- ✅ Postupná migrace možná
- ✅ Menší riziko chyb

**Cons**:

- ❌ Neřeší problém v databázi (tabulky musí mít jeden název)
- ❌ Zvyšuje komplexitu kódu
- ❌ Pouze dočasné řešení

**Náročnost**: 4 hodiny

- 2h: Vytvoření aliasů
- 2h: Dokumentace

**Rizika**:

- Technický dluh (aliasy by měly být později odstraněny)

---

## 4. Doporučené řešení

**Volba**: **Řešení A - "Customer" + "Project"**

**Důvody**:

1. **Business value**: Termíny lépe odpovídají doméně (zahradnické/stavební firmy)
2. **Konzistence s best practices**: App2 má nejlepší UX, měli bychom následovat její konvence
3. **Dlouhodobá udržitelnost**: Čisté řešení bez technického dluhu
4. **Soulad s většinou**: 2 ze 3 aplikací už používají "Customer"

**Kompromis**: Vyšší náročnost migrace je akceptovatelná vzhledem k dlouhodobým výhodám

---

## 5. Implementační plán

### Krok 1: Příprava migračních scriptů (2h)

```sql
-- 1. Přejmenování tabulky clients na customers
ALTER TABLE clients RENAME TO customers;

-- 2. Přejmenování sloupců s foreign keys
ALTER TABLE orders RENAME COLUMN client_id TO customer_id;

-- 3. Přejmenování tabulky orders na projects
ALTER TABLE orders RENAME TO projects;

-- 4. Přejmenování sloupců
ALTER TABLE order_services RENAME TO project_services;
ALTER TABLE project_services RENAME COLUMN order_id TO project_id;

ALTER TABLE quotes RENAME COLUMN order_id TO project_id;

-- 5. Update sequences a constraints
-- (automaticky se přejmenují s tabulkami)
```

### Krok 2: Aktualizace Supabase typů (1h)

```bash
# Regenerovat TypeScript typy z Supabase
npx supabase gen types typescript --project-id <project-id> > src/integrations/supabase/types.ts
```

### Krok 3: Find & Replace v kódu (3h)

**Soubory k aktualizaci** (~30 souborů):

- `src/pages/*.tsx` (Index, ClientDetail → CustomerDetail, OrderDetail → ProjectDetail)
- `src/components/*.tsx` (ClientCard → CustomerCard, OrderCard → ProjectCard, atd.)
- `src/integrations/supabase/types.ts` (automaticky z kroku 2)

**Příkazy**:

```bash
# V App1
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i 's/Client/Customer/g'
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i 's/client/customer/g'
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i 's/Order/Project/g'
find src -type f -name "*.tsx" -o -name "*.ts" | xargs sed -i 's/order/project/g'
```

**Manuální kontrola**:

- Zkontrolovat, že "order" v kontextu "order_by" nebo "ordering" nebylo změněno
- Zkontrolovat UI texty ("Klient" → "Zákazník", "Zakázka" → "Projekt")

### Krok 4: Aktualizace UI textů (2h)

| Starý text | Nový text |
|------------|-----------|
| "Klient" | "Zákazník" |
| "Klienti" | "Zákazníci" |
| "Zakázka" | "Projekt" |
| "Zakázky" | "Projekty" |
| "Přidat klienta" | "Přidat zákazníka" |
| "Detail zakázky" | "Detail projektu" |

### Krok 5: Testování (1h)

- [ ] Ověřit, že aplikace se builduje bez chyb
- [ ] Ověřit, že všechny stránky se načítají
- [ ] Ověřit CRUD operace pro zákazníky
- [ ] Ověřit CRUD operace pro projekty
- [ ] Ověřit, že foreign keys fungují správně

---

## 6. Závislosti

**Závisí na**: Žádné (první problém k řešení)

**Blokuje**:

- P-02 (Data Migration) - musí používat nové názvy tabulek
- P-05 (Data Model Extension) - musí používat nové názvy
- Všechny ostatní problémy (používají terminologii)

---

## 7. Testování

### Automatické testy

```bash
# TypeScript type check
npm run type-check

# Build test
npm run build
```

### Manuální testy

1. **Zákazníci**:
   - Vytvořit nového zákazníka
   - Upravit zákazníka
   - Zobrazit detail zákazníka
   - Zobrazit projekty zákazníka

2. **Projekty**:
   - Vytvořit nový projekt
   - Přiřadit zákazníka k projektu
   - Zobrazit detail projektu
   - Přidat položky do projektu

3. **Relace**:
   - Ověřit, že smazání zákazníka s projekty je blokováno (nebo kaskádové)
   - Ověřit, že foreign keys fungují

---

## 8. Rollback plán

V případě problémů:

```sql
-- Vrátit změny
ALTER TABLE customers RENAME TO clients;
ALTER TABLE projects RENAME TO orders;
ALTER TABLE project_services RENAME TO order_services;
ALTER TABLE project_services RENAME COLUMN project_id TO order_id;
ALTER TABLE quotes RENAME COLUMN project_id TO order_id;
ALTER TABLE projects RENAME COLUMN customer_id TO client_id;
```

---

## 9. Dokumentace

Po dokončení aktualizovat:

- [ ] `README.md` - aktualizovat terminologii
- [ ] `DATA_MODEL_COMPARISON.md` - aktualizovat názvy entit
- [ ] `FEATURE_MATRIX.md` - aktualizovat odkazy na funkce
- [ ] Vytvořit `MIGRATION_LOG.md` - zaznamenat provedené změny

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Customer + Project |
| **Náročnost** | 8 hodin |
| **Priorita** | P1 (Kritická) |
| **Riziko** | Střední (mitigováno rollback plánem) |
| **Dopad** | Vysoký (celá aplikace) |
| **Závislosti** | Žádné |
| **Blokuje** | P-02, P-05, všechny ostatní |
