# Autentizace a správa rolí

## 1. Úvod
Tento dokument popisuje systém autentizace a rolí v aplikaci GreenKeep. Systém rozlišuje tři úrovně přístupu: Admin, Manager a Employee.

## 2. Přihlášení do systému
- **URL:** `/login`
- **Metoda:** Email a heslo
- **Zapomenuté heslo:** Kontaktujte administrátora pro reset hesla.

## 3. Role a oprávnění

### Admin
- **Oprávnění:** Plný přístup ke všem funkcím systému.
- **Specifické funkce:**
  - Vytváření a správa uživatelů (včetně zaměstnanců).
  - Změna rolí uživatelů v Admin panelu.
  - Přístup ke všem datům.
- **Doporučený počet:** Maximálně 3 osoby.

### Manager
- **Oprávnění:** Pokročilý přístup pro řízení projektů a zakázek.
- **Funkce:**
  - Správa projektů, zákazníků a kalendáře.
  - Editace dat.
- **Omezení:**
  - Nemůže vytvářet nové uživatele.
  - Nemůže měnit role ostatním uživatelům.
  - Nemá přístup do Admin panelu.

### Employee (Zaměstnanec)
- **Oprávnění:** Omezený přístup určený pro práci v terénu.
- **Funkce:**
  - Pouze nahrávání fotografií k projektům.
  - Výběr projektu ze seznamu.
- **Omezení:**
  - Nemá přístup k seznamu zákazníků, detailům projektů (kromě názvu), kalendáři ani nastavení.
  - Vidí pouze zjednodušené rozhraní.

## 4. Správa zaměstnanců (pro adminy)

### Vytvoření nového zaměstnance
1. Přejděte na stránku **Zaměstnanci**.
2. Klikněte na tlačítko **+ Nový zaměstnanec**.
3. Vyplňte údaje o zaměstnanci (jméno, telefon, sazba).
4. Pokud má mít zaměstnanec přístup do aplikace:
   - Zaškrtněte **Vytvořit uživatelský účet**.
   - Vyplňte **Přihlašovací email** a **Heslo** (min. 6 znaků).
5. Klikněte na **Vytvořit zaměstnance**.

> **Poznámka:** Účet je vytvořen s automaticky potvrzeným emailem, takže se zaměstnanec může ihned přihlásit. Výchozí role je "employee".

### Editace zaměstnance
1. V seznamu zaměstnanců klikněte na tlačítko **Upravit** (ikona tužky).
2. Upravte kontaktní údaje nebo sazbu.
3. Uložte změny.

> **Upozornění:** Přihlašovací údaje (email/heslo) nelze v tomto dialogu měnit. Pro správu uživatelských účtů použijte Admin panel.

### Smazání zaměstnance
1. Klikněte na tlačítko **Smazat** (ikona koše).
2. Potvrďte akci.

> **Důležité:** Pokud má zaměstnanec propojený uživatelský účet, smazáním zaměstnance se tento účet **NESMAŽE**. Uživatel se stále bude moci přihlásit, ale nebude spárován se zaměstnaneckým profilem. Pro úplné odstranění přístupu je nutné smazat/zablokovat uživatele v Supabase dashboardu nebo Admin panelu (pokud je implementováno mazání uživatelů).

## 5. Změna rolí (Admin panel)
1. Přejděte do sekce **Admin** v hlavním menu.
2. V seznamu uživatelů vyhledejte příslušný email.
3. V rozbalovacím menu změňte roli (např. z "employee" na "manager").
4. Změna se projeví okamžitě (uživatel může potřebovat obnovit stránku).

## 6. Testovací přihlašovací údaje (Development)

⚠️ UPOZORNĚNÍ: Ověřte, že tito uživatelé existují v databázi před použitím. Tabulka `user_roles` existuje, ale testovací uživatelé mohou chybět.

| Role | Email | Heslo |
|------|-------|-------|
| Admin | `admin@greenkeep.cz` | `admin123` |
| Manager | `manager@greenkeep.cz` | `manager123` |
| Employee | `employee@greenkeep.cz` | `employee123` |

## 7. Odhlášení
Pro odhlášení klikněte na tlačítko **Odhlásit se** ve spodní části levého menu (nebo vpravo nahoře v mobilním zobrazení pro zaměstnance).

## 8. Řešení problémů

**Zaměstnanec nevidí žádné projekty:**
- Ujistěte se, že existují projekty se stavem "active" (Aktivní).
- Zaměstnanec vidí pouze aktivní projekty.

**Nemohu se přihlásit:**
- Zkontrolujte správnost emailu a hesla.
- Pokud jste zapomněli heslo, kontaktujte administrátora.

**Chyba "Forbidden" při vytváření uživatele:**
- Ujistěte se, že jste přihlášeni jako uživatel s rolí **admin**. Pouze admin může vytvářet nové uživatelské účty.

## 9. Databázový stav

Tabulka `user_roles` je implementována a aktivní v databázi.

**Struktura:**
- user_id (UUID, FK na auth.users)
- role (TEXT, CHECK: 'admin', 'manager', 'employee')
- created_at (TIMESTAMPTZ)

**Pro kompletní přehled databáze viz:** `DATABASE_STATUS.md`
