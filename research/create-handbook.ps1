# Script pro vytvoření kompletní příručky ze všech .md souborů
# Autor: AI Agent
# Datum: 2025-11-29

Write-Host "=== Vytváření kompletní příručky ===" -ForegroundColor Green
Write-Host ""

$researchDir = "c:\Users\marti\Desktop\navratzahrad\research"
$outputFile = "c:\Users\marti\Desktop\navratzahrad\COMPLETE_HANDBOOK.md"

# Struktura dokumentů v požadovaném pořadí
$structure = @(
    @{
        Title = "ÚVOD A PŘEHLED"
        Files = @(
            "$researchDir\..\RESEARCH_PLAN.md",
            "$researchDir\..\RESEARCH_METHODOLOGY.md",
            "$researchDir\PHASE1_INSTRUCTIONS.md",
            "$researchDir\PHASE2_INSTRUCTIONS.md"
        )
    },
    @{
        Title = "FÁZE 1: ANALÝZA APLIKACÍ"
        Files = @(
            "$researchDir\CHECKPOINT_1_REVIEW.md",
            "$researchDir\01_feature_analysis\APP1_FEATURES.md",
            "$researchDir\01_feature_analysis\APP2_FEATURES.md",
            "$researchDir\01_feature_analysis\APP3_FEATURES.md",
            "$researchDir\02_data_models\APP1_DATA_MODEL.md",
            "$researchDir\02_data_models\APP2_DATA_MODEL.md",
            "$researchDir\02_data_models\APP3_DATA_MODEL.md",
            "$researchDir\02_data_models\DATA_MODEL_COMPARISON.md",
            "$researchDir\03_components\COMPONENT_INVENTORY.md",
            "$researchDir\03_components\UI_PATTERNS.md",
            "$researchDir\03_components\BEST_PRACTICES.md",
            "$researchDir\06_outputs\FEATURE_MATRIX.md"
        )
    },
    @{
        Title = "FÁZE 2: ANALÝZA PROBLÉMŮ A ŘEŠENÍ"
        Files = @(
            "$researchDir\CHECKPOINT_2_REVIEW.md",
            "$researchDir\04_problems\P01_TERMINOLOGY.md",
            "$researchDir\04_problems\P02_DATA_MIGRATION.md",
            "$researchDir\04_problems\P03_AI_INTEGRATION.md",
            "$researchDir\04_problems\P04_PHOTO_DOCUMENTATION.md",
            "$researchDir\04_problems\P05_DATA_MODEL_EXTENSION.md",
            "$researchDir\04_problems\P06_LAYOUT_UNIFICATION.md",
            "$researchDir\04_problems\P07_FORM_STANDARDIZATION.md",
            "$researchDir\04_problems\P08_AUTHENTICATION.md",
            "$researchDir\04_problems\P09_PDF_GENERATION.md",
            "$researchDir\04_problems\P10_RESPONSIVENESS.md",
            "$researchDir\06_outputs\SOLUTION_COMPARISON.md"
        )
    },
    @{
        Title = "FÁZE 3: ARCHITEKTURA A IMPLEMENTACE"
        Files = @(
            "$researchDir\CHECKPOINT_3_REVIEW.md",
            "$researchDir\05_architecture\DATABASE_SCHEMA.md",
            "$researchDir\05_architecture\API_DESIGN.md",
            "$researchDir\05_architecture\COMPONENT_ARCHITECTURE.md",
            "$researchDir\05_architecture\AI_INTEGRATION.md",
            "$researchDir\06_outputs\IMPLEMENTATION_ROADMAP.md"
        )
    }
)

# Vytvoření hlavičky příručky
$handbook = @"
# KOMPLETNÍ PŘÍRUČKA
## Výzkum a sjednocení aplikací App1, App2, App3

**Datum vytvoření**: $(Get-Date -Format "dd.MM.yyyy HH:mm")  
**Verze**: 1.0  
**Status**: Kompletní výzkum dokončen

---

## Obsah

"@

# Generování obsahu
$sectionNumber = 1
foreach ($section in $structure) {
    $handbook += "`n### $sectionNumber. $($section.Title)`n"
    $fileNumber = 1
    foreach ($file in $section.Files) {
        if (Test-Path $file) {
            $fileName = Split-Path $file -Leaf
            $handbook += "- $sectionNumber.$fileNumber $($fileName -replace '\.md$', '')`n"
            $fileNumber++
        }
    }
    $sectionNumber++
}

$handbook += "`n---`n`n"

# Zpracování jednotlivých sekcí
$sectionNumber = 1
foreach ($section in $structure) {
    Write-Host "Zpracovávám sekci: $($section.Title)" -ForegroundColor Cyan
    
    $handbook += "# $sectionNumber. $($section.Title)`n`n"
    $handbook += "---`n`n"
    
    $fileNumber = 1
    foreach ($file in $section.Files) {
        if (Test-Path $file) {
            $fileName = Split-Path $file -Leaf
            Write-Host "  - Přidávám: $fileName" -ForegroundColor Gray
            
            $handbook += "## $sectionNumber.$fileNumber $(($fileName -replace '\.md$', '') -replace '_', ' ')`n`n"
            
            # Načtení obsahu souboru
            $content = Get-Content $file -Raw -Encoding UTF8
            
            # Přidání obsahu
            $handbook += $content
            $handbook += "`n`n---`n`n"
            
            $fileNumber++
        } else {
            Write-Host "  ! Soubor nenalezen: $file" -ForegroundColor Yellow
        }
    }
    
    $sectionNumber++
}

# Přidání závěru
$handbook += @"
# ZÁVĚR

Tento dokument obsahuje kompletní výzkum pro sjednocení tří aplikací (App1, App2, App3) do jedné unified aplikace.

**Celková statistika**:
- **Analyzované aplikace**: 3
- **Vytvořené dokumenty**: 29
- **Analyzované soubory**: ~50
- **Identifikované funkce**: 58 sub-funkcí
- **Navržené tabulky**: 15
- **Implementační čas**: 110 hodin (~14 dní)

**Klíčová doporučení**:
1. Backend: Supabase (z App1)
2. Frontend: App2 layout + komponenty
3. AI: Google Gemini Tool Calling (Edge Function)
4. Implementace: 3 sprinty (MVP → Enhanced → Production)

**Status**: ✅ Připraveno k implementaci

---

*Vygenerováno automaticky: $(Get-Date -Format "dd.MM.yyyy HH:mm")*
"@

# Uložení příručky
Write-Host ""
Write-Host "Ukládám příručku do: $outputFile" -ForegroundColor Green
$handbook | Out-File -FilePath $outputFile -Encoding UTF8

# Statistiky
$fileSize = (Get-Item $outputFile).Length / 1MB
$lineCount = (Get-Content $outputFile).Count

Write-Host ""
Write-Host "=== HOTOVO ===" -ForegroundColor Green
Write-Host "Soubor: $outputFile" -ForegroundColor White
Write-Host "Velikost: $([math]::Round($fileSize, 2)) MB" -ForegroundColor White
Write-Host "Řádků: $lineCount" -ForegroundColor White
Write-Host ""
Write-Host "Příručka byla úspěšně vytvořena!" -ForegroundColor Green
