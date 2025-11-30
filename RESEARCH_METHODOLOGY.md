# Metodologie výzkumu

## Přístup k výzkumu

Výzkum bude probíhat systematicky pomocí následujících metod:

### 1. Statická analýza kódu

- Čtení a analýza všech relevantních souborů
- Identifikace vzorů a anti-vzorů
- Mapování závislostí mezi komponentami

### 2. Srovnávací analýza

- Vytvoření srovnávacích tabulek pro každou kategorii
- Hodnocení podle definovaných kritérií
- Identifikace best practices

### 3. Datové modelování

- Vytvoření ER diagramů pro každou aplikaci
- Identifikace entit a vztahů
- Návrh sjednoceného modelu

### 4. Prototypování konceptů

- Vytvoření proof-of-concept pro kritické části
- Testování integračních bodů
- Validace technických rozhodnutí

## Nástroje pro výzkum

### Dokumentace

- Markdown pro všechny dokumenty
- Mermaid pro diagramy
- Tabulky pro srovnání

### Analýza kódu

- Manuální code review
- Identifikace patterns pomocí grep/search
- Mapování importů a závislostí

### Vizualizace

- ER diagramy (Mermaid)
- Flow charts (Mermaid)
- Component trees (Mermaid)

## Proces sběru dat

### Fáze 1: Inventarizace

1. Projít všechny soubory v `app1/src/`
2. Projít všechny soubory v `app2/src/`
3. Projít všechny soubory v `app3/`
4. Zaznamenat všechny funkce, komponenty, typy

### Fáze 2: Kategorizace

1. Seskupit funkce podle domén
2. Seskupit komponenty podle typu
3. Seskupit datové modely podle entit

### Fáze 3: Hodnocení

1. Ohodnotit kvalitu implementace (1-5)
2. Ohodnotit komplexitu (1-5)
3. Ohodnotit znovupoužitelnost (1-5)
4. Přiřadit prioritu (P1-P4)

### Fáze 4: Syntéza

1. Identifikovat nejlepší řešení pro každou kategorii
2. Navrhnout sjednocený přístup
3. Definovat migrační cestu

## Kritéria hodnocení

### Kvalita kódu (1-5)

- 5: Excelentní - čistý, dobře strukturovaný, dokumentovaný
- 4: Velmi dobrý - čistý, strukturovaný
- 3: Dobrý - funkční, ale s drobnými nedostatky
- 2: Průměrný - funkční, ale s většími nedostatky
- 1: Špatný - problematický, vyžaduje refactoring

### Komplexita (1-5)

- 5: Velmi komplexní - vyžaduje hluboké porozumění
- 4: Komplexní - vyžaduje dobré porozumění
- 3: Střední - standardní složitost
- 2: Jednoduchý - snadno pochopitelný
- 1: Velmi jednoduchý - triviální

### Znovupoužitelnost (1-5)

- 5: Vysoce znovupoužitelný - generický, konfigurovatelný
- 4: Dobře znovupoužitelný - s drobnými úpravami
- 3: Částečně znovupoužitelný - vyžaduje úpravy
- 2: Málo znovupoužitelný - specifický pro use case
- 1: Neznovupoužitelný - úzce svázaný s kontextem

### Priorita (P1-P4)

- P1: Kritická - musí být v první verzi
- P2: Vysoká - důležitá pro plnou funkcionalitu
- P3: Střední - nice-to-have, ale ne kritická
- P4: Nízká - budoucí vylepšení

## Šablony dokumentů

### Šablona pro Feature Analysis

```markdown
# Feature: [Název funkce]

## Přehled
- **ID**: F-XX
- **Kategorie**: [Kategorie]
- **Priorita**: [P1-P4]
- **Implementováno v**: [App1/App2/App3]

## Popis
[Detailní popis funkce]

## Implementace

### App1
- **Soubory**: [Seznam souborů]
- **Kvalita**: [1-5]
- **Komplexita**: [1-5]
- **Poznámky**: [Poznámky]

### App2
- **Soubory**: [Seznam souborů]
- **Kvalita**: [1-5]
- **Komplexita**: [1-5]
- **Poznámky**: [Poznámky]

### App3
- **Soubory**: [Seznam souborů]
- **Kvalita**: [1-5]
- **Komplexita**: [1-5]
- **Poznámky**: [Poznámky]

## Doporučení
[Které řešení použít a proč]

## Okrajové případy
- **Relevantní E-XX**: [Seznam ID]
- **Strategie řešení**: [Jak bude ošetřeno]

## Závislosti
[Na čem tato funkce závisí]
```

### Šablona pro Problem Definition

```markdown
# Problem: [Název problému]

## Identifikace
- **ID**: P-XX
- **Kategorie**: [Kategorie]
- **Priorita**: [P1-P4]
- **Dopad**: [Vysoký/Střední/Nízký]

## Popis problému
[Detailní popis problému]

## Současný stav
[Jak je to implementováno nyní]

## Navrhované řešení
[Detailní popis řešení]

## Alternativy
[Další možná řešení]

## Implementační kroky
1. [Krok 1]
2. [Krok 2]
3. [Krok 3]

## Rizika
[Potenciální rizika a jejich mitigace]
```
