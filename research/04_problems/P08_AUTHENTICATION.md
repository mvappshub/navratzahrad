# P-08: Autentizace a role

## 1. Popis problému

**Co je problém?**
App1 má Supabase Auth, ale chybí role-based access control (RBAC). Všichni uživatelé mají stejná práva.

**Proč je to problém?**

- Nelze rozlišit admina, managera, zaměstnance
- Bezpečnostní riziko (každý může vše)
- Chybí omezení přístupu k citlivým datům

**Jaký je dopad?**

- **Střední**: Bezpečnost, ale ne kritické pro MVP
- **Priorita**: P3 (Střední) - důležité pro produkci

---

## 2. Doporučené řešení

**Volba**: **Implementovat RBAC pomocí Supabase RLS**

**Náročnost**: 10 hodin

- 3h: Vytvoření tabulky `user_roles`
- 4h: Aktualizace RLS policies
- 2h: Frontend role checks
- 1h: Testování

**Implementace**:

```sql
-- Tabulka pro role
CREATE TABLE user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id),
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'employee')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS policy příklad
CREATE POLICY "Only admins can delete customers"
  ON customers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | RBAC s Supabase RLS |
| **Náročnost** | 10 hodin |
| **Priorita** | P3 (Střední) |
| **Riziko** | Střední (bezpečnost) |
| **Dopad** | Vysoký (produkce) |
