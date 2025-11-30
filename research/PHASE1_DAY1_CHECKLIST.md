# Den 1: Analýza App1 funkcí

## Příprava

- [x] Otevřít `PHASE1_INSTRUCTIONS.md` a přečíst si Úkol 1.1
- [x] Vytvořit soubor `research/01_feature_analysis/APP1_FEATURES.md`
- [x] Připravit šablonu podle `RESEARCH_METHODOLOGY.md`

## Analýza stránek

### Index.tsx

- [x] Přečíst `app1/src/pages/Index.tsx`
- [x] Identifikovat hlavní funkce (seznam klientů, seznam zakázek)
- [x] Zaznamenat CRUD operace
- [x] Zaznamenat použité komponenty
- [x] Ohodnotit kvalitu (1-5)
- [x] Přiřadit prioritu (P1-P4)

### ClientDetail.tsx

- [x] Přečíst `app1/src/pages/ClientDetail.tsx`
- [x] Identifikovat funkce (detail klienta, seznam zakázek klienta)
- [x] Zaznamenat CRUD operace
- [x] Zaznamenat použité komponenty
- [x] Ohodnotit kvalitu (1-5)
- [x] Přiřadit prioritu (P1-P4)

### OrderDetail.tsx

- [x] Přečíst `app1/src/pages/OrderDetail.tsx`
- [x] Identifikovat funkce (detail zakázky, rozpočet, fotky, úkoly)
- [x] Zaznamenat CRUD operace
- [x] Zaznamenat použité komponenty
- [x] Ohodnotit kvalitu (1-5)
- [x] Přiřadit prioritu (P1-P4)

## Analýza komponent

### Dialogy

- [x] Přečíst `app1/src/components/AddClientDialog.tsx`
- [x] Přečíst `app1/src/components/AddOrderDialog.tsx`
- [x] Přečíst `app1/src/components/EditClientDialog.tsx`
- [x] Přečíst `app1/src/components/ServiceFormDialog.tsx`
- [x] Přečíst `app1/src/components/QuoteFormDialog.tsx`
- [x] Pro každý dialog zaznamenat: účel, props, validace, kvalitu

### Karty

- [x] Přečíst `app1/src/components/ClientCard.tsx`
- [x] Přečíst `app1/src/components/OrderCard.tsx`
- [x] Pro každou kartu zaznamenat: zobrazované informace, akce, kvalitu

### Seznamy

- [x] Přečíst `app1/src/components/QuotesList.tsx`
- [x] Zaznamenat: funkce, filtry, akce, kvalitu

### Speciální komponenty

- [x] Přečíst `app1/src/components/AIAssistant.tsx`
- [x] Zaznamenat: AI funkce, integrace, kvalitu
- [x] Poznámka: Detailní analýza AI bude v samostatném úkolu

## Analýza datového modelu

- [x] Přečíst `app1/src/integrations/supabase/types.ts`
- [x] Identifikovat všechny tabulky (clients, orders, services, quotes, atd.)
- [x] Zaznamenat vztahy mezi tabulkami
- [x] Poznámka: Detailní analýza bude v Dni 3

## Shrnutí

- [x] Vytvořit seznam všech funkcí App1
- [x] Kategorizovat funkce podle F-01 až F-12 (podle `RESEARCH_PLAN.md`)
- [x] Přiřadit priority (P1-P4)
- [x] Ohodnotit kvalitu (1-5)
- [x] Identifikovat silné stránky App1
- [x] Identifikovat slabé stránky App1

## Výstup

- [x] Dokument `research/01_feature_analysis/APP1_FEATURES.md` je kompletní
- [x] Všechny funkce jsou zdokumentovány
- [x] Všechny hodnocení jsou vyplněny
- [x] Dokument je připraven pro srovnání s App2 a App3
