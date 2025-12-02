# Uživatelská příručka - Client Card Blueprint

Tato příručka slouží jako kompletní průvodce pro práci s aplikací Client Card Blueprint. Dokumentace je koncipována pro efektivní zaškolení nových uživatelů a jako referenční materiál pro pokročilé operace.

---

## Obsah

1. [Úvod](#úvod)
2. [Autentizace a role](#autentizace-a-role)
3. [Přístup do systému](#přístup-do-systému)
4. [Přehled rozhraní (Dashboard)](#přehled-rozhraní-dashboard)
5. [Správa klientů](#správa-klientů)
    - [Seznam klientů](#seznam-klientů)
    - [Přidání nového klienta](#přidání-nového-klienta)
    - [Detail a editace klienta](#detail-a-editace-klienta)
6. [Správa zakázek](#správa-zakázek)

---

## Úvod

Client Card Blueprint je moderní CRM systém navržený pro efektivní správu klientů a zakázek. Aplikace klade důraz na rychlost, přehlednost a intuitivní ovládání.

## Autentizace a role

Aplikace používá systém rolí pro řízení přístupu k funkcím. Existují tři role:

- **Admin** - plný přístup, správa uživatelů
- **Manager** - přístup k většině funkcí, nemůže spravovat uživatele
- **Employee** - pouze nahrávání fotografií

Podrobné informace o přihlášení, správě uživatelů a oprávněních najdete v dokumentu `AUTHENTICATION.md`.

### Přihlášení

1. Otevřete aplikaci v prohlížeči
2. Zadejte email a heslo
3. Kliknete na "Přihlásit se"
4. Budete přesměrováni na hlavní stránku podle vaší role

### Odhlášení

Pro odhlášení klikněte na "Odhlásit se" v menu (spodní část sidebaru).

## Přístup do systému

Aplikace je dostupná prostřednictvím webového prohlížeče. Pro detaily o přihlášení viz sekce [Autentizace a role](#autentizace-a-role) nebo dokument `AUTHENTICATION.md`.

## Přehled rozhraní (Dashboard)

Po přihlášení do systému se zobrazí hlavní panel (Dashboard). Tento pohled poskytuje okamžitý přehled o aktuálním dění.

![Hlavní panel](documentation/screenshots/01_dashboard.png)

Hlavní prvky:

- **Vyhledávací lišta**: Umožňuje rychlé hledání napříč klienty a zakázkami.
- **Záložky (Tabs)**: Přepínání mezi pohledem "Zakázky" a "Klienti".
- **Karty**: Zobrazují jednotlivé položky (zakázky nebo klienty) s klíčovými informacemi.

## Správa klientů

Modul pro správu klientů umožňuje evidenci kontaktních údajů a vazeb na zakázky.

### Seznam klientů

Pro zobrazení seznamu klientů klikněte na záložku **"Klienti"** na hlavním panelu.

![Seznam klientů](documentation/screenshots/04_client_list_with_data.png)

Seznam zobrazuje karty klientů s jejich jménem, společností a kontaktními údaji. Kliknutím na kartu klienta přejdete na jeho detail.

### Přidání nového klienta

1. Na záložce "Klienti" klikněte na tlačítko **"+ Nový klient"** v pravé části obrazovky.
2. Otevře se formulář pro zadání údajů.

![Formulář pro přidání klienta](documentation/screenshots/03_add_client_form_v2.png)

3. Vyplňte povinná pole (Jméno) a další dostupné údaje (Společnost, Email, Telefon).
4. Klikněte na tlačítko **"Uložit"**.
5. Po úspěšném uložení se nový klient ihned objeví v seznamu.

### Detail a editace klienta

Kliknutím na kartu klienta v seznamu otevřete jeho detailní kartu.

![Detail klienta](documentation/screenshots/05_client_detail.png)

Na detailu klienta naleznete:

- Kompletní kontaktní údaje.
- Historii zakázek spojených s tímto klientem.
- Tlačítko **"Upravit"** (ikona tužky) pro editaci údajů.

Pro úpravu údajů:

1. Klikněte na tlačítko **"Upravit"**.
2. Upravte požadované údaje ve formuláři.
3. Potvrďte změny tlačítkem **"Uložit změny"**.

## Správa zakázek

Modul pro správu zakázek umožňuje efektivní evidenci a sledování stavu projektů.

### Seznam zakázek

Záložka **"Zakázky"** na hlavním panelu zobrazuje přehled všech aktivních i dokončených zakázek. Karty zakázek obsahují klíčové informace jako název, číslo zakázky, stav, prioritu a termín.

### Přidání nové zakázky

1. Na záložce "Zakázky" klikněte na tlačítko **"+ Nová zakázka"**.
2. Otevře se formulář pro vytvoření zakázky.
3. Vyplňte název zakázky a vyberte klienta ze seznamu.
4. Nastavte stav (např. "Nová"), prioritu a termín dokončení.
5. Klikněte na tlačítko **"Vytvořit zakázku"**.

### Detail zakázky

Kliknutím na kartu zakázky zobrazíte její detail.

![Detail zakázky](documentation/screenshots/order_detail_final_1764172851908.png)

Detail zakázky poskytuje komplexní pohled na:

- **Hlavičku**: Název, číslo zakázky, klient, stav a celková cena.
- **Položky**: Seznam služeb a produktů v rámci zakázky.
- **Akce**: Možnost přidávat položky, měnit množství a spravovat celou zakázku.
