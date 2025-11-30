# Otázky během výzkumu

Tento dokument slouží k zaznamenávání otázek, které vyvstanou během výzkumu, a jejich řešení.

## Formát

Pro každou otázku:

### Q-XX: [Název otázky]

**Kategorie**: [Feature/Data Model/Component/Architecture/AI/Other]
**Priorita**: [High/Medium/Low]
**Datum**: [YYYY-MM-DD]

**Otázka:**
[Detailní popis otázky]

**Kontext:**
[Kde otázka vyvstala, relevantní soubory]

**Možná řešení:**

1. [Řešení 1]
2. [Řešení 2]
3. [Řešení 3]

**Zvolené řešení:**
[Které řešení bylo zvoleno a proč]

**Status**: [Open/Answered/Requires Clarification]

---

## Příklad

### Q-01: Jaký AI model používá App1?

**Kategorie**: AI
**Priorita**: High
**Datum**: 2025-11-29

**Otázka:**
V `app1/supabase/functions/ai-assistant/index.ts` není jasné, jaký AI model se používá. Je to OpenAI, Google Gemini, nebo jiný?

**Kontext:**

- Soubor: `app1/supabase/functions/ai-assistant/index.ts`
- Potřebujeme vědět pro srovnání s App3 (která používá Gemini)

**Možná řešení:**

1. Přečíst kód Edge Function a identifikovat API endpoint
2. Zkontrolovat environment variables v `app1/supabase/config.toml`
3. Zkontrolovat dependencies v `app1/supabase/functions/ai-assistant/deno.json`

**Zvolené řešení:**
[Po analýze kódu bude doplněno]

**Status**: Open

---

## Seznam otázek

(Tento seznam bude průběžně aktualizován během výzkumu)

- Q-01: Jaký AI model používá App1?
- Q-02: ...
- Q-03: ...

## Poznámky

- Pokud otázka vyžaduje clarification od uživatele, označit jako "Requires Clarification"
- Pokud lze odpovědět interně na základě analýzy kódu, označit jako "Answered"
- Prioritizovat otázky podle důležitosti pro výzkum
