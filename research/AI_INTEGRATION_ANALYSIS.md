# AI Integration Analysis

## Přehled

Tento dokument obsahuje detailní analýzu AI integrace v App1 a App3, jejich srovnání a doporučení pro sjednocenou aplikaci.

## Úkol: Analýza AI integrace

### Soubory k analýze

**App1:**

- Frontend: `app1/src/components/AIAssistant.tsx`
- Backend: `app1/supabase/functions/ai-assistant/index.ts`
- Konfigurace: `app1/supabase/functions/ai-assistant/deno.json`
- Supabase client: `app1/src/integrations/supabase/client.ts`

**App3:**

- Hlavní soubor: `app3/index.tsx` (AI integrace je pravděpodobně v řádcích 267-412 nebo podobných)

## App1 AI Implementation

### Frontend (AIAssistant.tsx)

**Co analyzovat:**

- [ ] UI komponenta (chat interface)
- [ ] Message handling (user messages, AI responses)
- [ ] State management (conversation history)
- [ ] API calls (volání Supabase Edge Function)
- [ ] Error handling
- [ ] Loading states
- [ ] Props interface
- [ ] Kvalita kódu (1-5)

**Zaznamenat:**

- Jak se zobrazují zprávy?
- Jak se odesílají zprávy?
- Jak se zpracovávají odpovědi?
- Jaké funkce AI může vykonávat?

### Backend (Supabase Edge Function)

**Co analyzovat:**

- [ ] Přečíst `app1/supabase/functions/ai-assistant/index.ts`
- [ ] Identifikovat AI model (OpenAI? Gemini? jiný?)
- [ ] Identifikovat API klíč management
- [ ] Identifikovat prompt engineering
- [ ] Identifikovat tool/function calling (pokud existuje)
- [ ] Identifikovat conversation history management
- [ ] Identifikovat error handling

**Zaznamenat:**

- Jaký AI model se používá?
- Jak je zabezpečen API klíč?
- Jaké funkce může AI volat?
- Jak se spravuje konverzace?

### Konfigurace

**Co analyzovat:**

- [ ] Přečíst `app1/supabase/functions/ai-assistant/deno.json`
- [ ] Identifikovat dependencies
- [ ] Identifikovat environment variables

## App3 AI Implementation

### Google Gemini Tool Calling

**Co analyzovat:**

- [ ] Přečíst `app3/index.tsx` (sekce s AI)
- [ ] Identifikovat Google Gemini API setup
- [ ] Identifikovat model (gemini-2.5-flash nebo jiný)
- [ ] Identifikovat tool definitions
- [ ] Identifikovat tool calling mechanismus
- [ ] Identifikovat function execution
- [ ] Identifikovat conversation management

**Zaznamenat:**

- Jaký model se používá?
- Kde je API klíč? (client-side nebo server-side?)
- Jaké tools jsou definovány?
- Jak se volají funkce?
- Jak se zpracovávají výsledky?

### Tool Definitions

**Očekávané tools (podle RESEARCH_PLAN.md):**

- [ ] navigateToPage - navigace v aplikaci
- [ ] addBudgetItem - přidání položky do rozpočtu
- [ ] createCustomer - vytvoření zákazníka
- [ ] searchProjects - vyhledávání projektů
- [ ] planTask - plánování úkolu
- [ ] další...

**Pro každý tool zaznamenat:**

- Název
- Popis
- Parametry (název, typ, required/optional)
- Implementace (funkce, která se volá)
- Příklad použití

## Srovnání implementací

### Tabulka srovnání

| Aspekt | App1 | App3 | Doporučení |
|--------|------|------|------------|
| **Přístup** | Supabase Edge Function | Direct Google Gemini API | Kombinace |
| **Model** | ? | gemini-2.5-flash | Gemini |
| **API klíč** | Server-side (bezpečné) | Client-side? (nebezpečné) | Server-side |
| **Tool calling** | ? | ✅ Pokročilé | ✅ Ano |
| **Funkce** | Základní chat? | Navigace, CRUD, vyhledávání | Rozšířené |
| **UI** | ? | ? | Nejlepší z obou |
| **Kvalita kódu** | ? | ? | ? |

### Silné stránky

**App1:**

- Bezpečná architektura (server-side API)
- Supabase integrace
- Pravděpodobně lepší UI (shadcn/ui)

**App3:**

- Pokročilý tool calling
- Více funkcí
- Gemini 2.5 Flash (moderní model)

### Slabé stránky

**App1:**

- Pravděpodobně základní funkce
- Možná chybí tool calling

**App3:**

- Client-side API klíč (bezpečnostní riziko)
- Jednodušší UI?

## Doporučené řešení

### Architektura

**Kombinace obou přístupů:**

1. Použít Supabase Edge Function z App1 (bezpečnost)
2. Implementovat Google Gemini tool calling z App3 (funkce)
3. Použít UI z App1 (design)

### Implementační kroky

1. **Portovat Google Gemini do Supabase Edge Function**
   - Přesunout Gemini API call do Edge Function
   - Přesunout API klíč do environment variables
   - Zachovat tool calling mechanismus

2. **Rozšířit tools o funkce z App2**
   - Přidat tools pro work logs
   - Přidat tools pro photos
   - Přidat tools pro employees
   - Přidat tools pro shift planning

3. **Zachovat chat UI z App1**
   - Použít AIAssistant komponentu jako základ
   - Rozšířit o zobrazení tool calls
   - Přidat typing indicators
   - Přidat error handling

### Tool Definitions pro sjednocenou aplikaci

**Kategorie: Navigace**

- navigateToPage
- openProject
- openCustomer

**Kategorie: CRUD operace**

- createCustomer
- createProject
- addBudgetItem
- addPhoto
- createEmployee

**Kategorie: Vyhledávání**

- searchProjects
- searchCustomers
- searchEmployees

**Kategorie: Plánování**

- planTask
- scheduleShift
- logWorkHours

**Kategorie: Reporting**

- getProjectStats
- getEmployeeStats
- getFinancialSummary

## Mermaid diagram

```mermaid
sequenceDiagram
    participant User
    participant AIAssistant (UI)
    participant Supabase Edge Function
    participant Google Gemini API
    participant Supabase DB
    
    User->>AIAssistant (UI): Zadá zprávu
    AIAssistant (UI)->>Supabase Edge Function: POST /ai-assistant
    Supabase Edge Function->>Google Gemini API: Chat completion s tools
    Google Gemini API-->>Supabase Edge Function: Response (možná s tool call)
    
    alt Tool call requested
        Supabase Edge Function->>Supabase DB: Execute tool (např. createCustomer)
        Supabase DB-->>Supabase Edge Function: Result
        Supabase Edge Function->>Google Gemini API: Tool result
        Google Gemini API-->>Supabase Edge Function: Final response
    end
    
    Supabase Edge Function-->>AIAssistant (UI): AI response
    AIAssistant (UI)-->>User: Zobrazí odpověď
```

## Bezpečnostní aspekty

### API klíč management

- [ ] API klíč musí být na server-side (Supabase Edge Function)
- [ ] Použít environment variables
- [ ] Nikdy neexponovat na client-side

### Rate limiting

- [ ] Implementovat rate limiting v Edge Function
- [ ] Omezit počet requestů per user
- [ ] Omezit délku konverzace

### Input validation

- [ ] Validovat user input
- [ ] Sanitizovat před odesláním do AI
- [ ] Validovat tool parameters

### Output sanitization

- [ ] Sanitizovat AI output před zobrazením
- [ ] Prevence XSS

## Výkonnostní aspekty

### Caching

- [ ] Cachovat časté dotazy
- [ ] Cachovat tool results (pokud vhodné)

### Streaming

- [ ] Implementovat streaming responses (pokud Gemini podporuje)
- [ ] Zobrazovat odpověď postupně

### Optimalizace

- [ ] Minimalizovat conversation history
- [ ] Komprimovat dlouhé konverzace

## Testování

### Unit testy

- [ ] Testy pro každý tool
- [ ] Testy pro conversation management
- [ ] Testy pro error handling

### Integration testy

- [ ] Testy pro Edge Function
- [ ] Testy pro Gemini API integrace
- [ ] Testy pro tool execution

### E2E testy

- [ ] Testy pro celý conversation flow
- [ ] Testy pro různé scénáře použití

## Další kroky

Po dokončení této analýzy:

1. Vytvořit detailní návrh AI integrace v `research/06_outputs/AI_INTEGRATION_DESIGN.md`
2. Definovat všechny tools v samostatném dokumentu
3. Vytvořit proof-of-concept pro kritické části
4. Naplánovat implementaci v roadmap
