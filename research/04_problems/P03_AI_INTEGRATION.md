# P-03: Integrace AI (Tool Calling)

## 1. Popis problému

**Co je problém?**
App1 a App3 mají různé přístupy k AI integraci:

- **App1**: Základní chat s Supabase Edge Function, bez tool calling
- **App3**: Pokročilý Google Gemini tool calling, ale API klíč na klientovi (bezpečnostní riziko)

**Proč je to problém?**

- App1 AI je omezená (pouze odpovědi, žádné akce)
- App3 AI je mocná, ale nebezpečná (exponovaný API klíč)
- Chybí jednotné řešení pro sjednocenou aplikaci

**Jaký je dopad?**

- **Vysoký**: AI je klíčová diferenciační funkce
- **Priorita**: P2 (Vysoká) - důležité pro konkurenční výhodu

---

## 2. Současný stav

### Jak to řeší App1?

**Architektura**:

```
User → AIAssistant (React) → Supabase Edge Function → OpenAI/Gemini → Response
```

**Implementace**:

- **UI**: `src/components/AIAssistant.tsx` - plovoucí chat okno
- **Backend**: Supabase Edge Function `ai-assistant`
- **Model**: Pravděpodobně OpenAI (není v kódu specifikováno)
- **Funkce**: Pouze textové odpovědi, žádné akce

**Pros**:

- ✅ Bezpečné (API klíč na serveru)
- ✅ Pěkné UI (minimalizovatelné okno)

**Cons**:

- ❌ Omezená funkcionalita
- ❌ Žádné tool calling
- ❌ Nelze provádět akce v aplikaci

---

### Jak to řeší App3?

**Architektura**:

```
User → handleAiSend (React) → Google Gemini API (direct) → Tool Calls → Execute locally → Response
```

**Implementace**:

- **SDK**: `@google/genai` (Google Gemini SDK)
- **Model**: `gemini-2.5-flash`
- **Tools**: 4 funkce
  1. `navigate` - Navigace v aplikaci
  2. `add_order_item` - Přidání položky do rozpočtu
  3. `add_calendar_task` - Naplánování úkolu
  4. `get_orders` - Vyhledávání zakázek

**Pros**:

- ✅ Pokročilá funkcionalita (tool calling)
- ✅ AI může provádět akce
- ✅ Moderní přístup (function calling)

**Cons**:

- ❌ **KRITICKÉ**: API klíč v klientském kódu (`process.env.API_KEY`)
- ❌ Bezpečnostní riziko (klíč viditelný v browseru)
- ❌ Možnost zneužití (rate limiting bypass)

---

## 3. Možná řešení

### Řešení A: Supabase Edge Function + Google Gemini Tool Calling

**Popis**: Přenést App3 logiku do Supabase Edge Function z App1

**Architektura**:

```typescript
// Klient
User → AIAssistant UI → POST /functions/v1/ai-chat → Edge Function

// Edge Function
Edge Function → Google Gemini API (s tools) → Tool Calls → Execute in Edge Function → Response
```

**Implementace Edge Function**:

```typescript
// supabase/functions/ai-chat/index.ts
import { GoogleGenAI } from '@google/genai';

Deno.serve(async (req) => {
  const { message, history, currentContext } = await req.json();
  
  const ai = new GoogleGenAI({ 
    apiKey: Deno.env.get('GEMINI_API_KEY') // Bezpečně na serveru
  });

  const tools = [{
    functionDeclarations: [
      {
        name: "add_project_item",
        description: "Adds an item to the project budget",
        parameters: {
          type: "OBJECT",
          properties: {
            projectId: { type: "STRING" },
            description: { type: "STRING" },
            quantity: { type: "NUMBER" },
            price: { type: "NUMBER" }
          },
          required: ["description", "quantity", "price"]
        }
      },
      {
        name: "create_customer",
        description: "Creates a new customer",
        parameters: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            email: { type: "STRING" },
            phone: { type: "STRING" }
          },
          required: ["name"]
        }
      },
      // ... další tools
    ]
  }];

  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: tools
    },
    history: history
  });

  const result = await chat.sendMessage({ message });

  // Zpracování tool calls
  if (result.functionCalls) {
    const responses = [];
    for (const call of result.functionCalls) {
      const toolResult = await executeTool(call, currentContext);
      responses.push({
        functionResponse: {
          name: call.name,
          response: toolResult
        }
      });
    }
    const finalResult = await chat.sendMessage({ message: responses });
    return new Response(JSON.stringify({ text: finalResult.text }));
  }

  return new Response(JSON.stringify({ text: result.text }));
});

async function executeTool(call, context) {
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL'),
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  );

  switch (call.name) {
    case 'add_project_item':
      const { projectId, description, quantity, price } = call.args;
      const { data, error } = await supabaseClient
        .from('project_services')
        .insert({
          project_id: projectId || context.currentProjectId,
          name: description,
          quantity,
          unit_price: price,
          total_price: quantity * price
        });
      return { success: !error, data };
    
    case 'create_customer':
      // ... implementace
      break;
  }
}
```

**Pros**:

- ✅ Bezpečné (API klíč na serveru)
- ✅ Plná funkcionalita tool calling
- ✅ Centralizovaná logika
- ✅ Rate limiting na serveru
- ✅ Možnost logování a auditování

**Cons**:

- ❌ Vyšší latence (extra network hop)
- ❌ Složitější debugging
- ❌ Nutné předávat kontext (currentProjectId, atd.)

**Náročnost**: 16 hodin

- 4h: Vytvoření Edge Function
- 6h: Implementace všech tools (8-10 funkcí)
- 3h: Aktualizace klientského UI
- 2h: Testování
- 1h: Dokumentace

**Rizika**:

- Latence může být problém pro UX
- Nutné řešit autentizaci (RLS v Edge Function)

---

### Řešení B: Hybridní přístup (Klient + Edge Function)

**Popis**: Navigační tools na klientovi, data tools na serveru

**Architektura**:

```typescript
// Tools rozdělené podle bezpečnosti
Client-side tools: navigate, search_ui
Server-side tools: add_item, create_customer, update_project
```

**Pros**:

- ✅ Nižší latence pro navigaci
- ✅ Bezpečnost pro data operace
- ✅ Lepší UX (okamžitá navigace)

**Cons**:

- ❌ Složitější architektura
- ❌ Nutné rozhodovat, který tool kam
- ❌ API klíč stále na klientovi (i když jen pro navigaci)

**Náročnost**: 20 hodin

**Doporučení**: ❌ **Nedoporučujeme** - příliš komplexní

---

### Řešení C: Pouze klient (s rate limiting)

**Popis**: Ponechat API klíč na klientovi, ale s ochranou

**Pros**:

- ✅ Nejjednodušší implementace
- ✅ Nejnižší latence

**Cons**:

- ❌ **KRITICKÉ**: Bezpečnostní riziko
- ❌ Možnost zneužití
- ❌ Nelze použít v produkci

**Doporučení**: ❌ **Nedoporučujeme** - bezpečnostní riziko

---

## 4. Doporučené řešení

**Volba**: **Řešení A - Supabase Edge Function + Google Gemini Tool Calling**

**Důvody**:

1. **Bezpečnost**: API klíč nikdy neopustí server
2. **Škálovatelnost**: Centralizovaná logika, snadná údržba
3. **Auditování**: Možnost logovat všechny AI akce
4. **Best practice**: Standardní přístup pro produkční aplikace

**Kompromis**: Vyšší latence je akceptovatelná vzhledem k bezpečnostním výhodám

---

## 5. Implementační plán

### Krok 1: Vytvoření Edge Function (4h)

```bash
# Vytvořit novou Edge Function
supabase functions new ai-chat

# Nainstalovat dependencies
cd supabase/functions/ai-chat
echo 'import { GoogleGenAI } from "npm:@google/genai@0.21.0"' > index.ts
```

### Krok 2: Definice AI Tools (6h)

**Navrhované tools** (prioritizováno):

1. **add_project_item** (P1)
   - Přidá položku do rozpočtu projektu
   - Parametry: description, quantity, price, unit

2. **create_customer** (P1)
   - Vytvoří nového zákazníka
   - Parametry: name, email, phone, address

3. **create_project** (P1)
   - Vytvoří nový projekt
   - Parametry: customerName, projectName, address

4. **search_projects** (P2)
   - Vyhledá projekty podle názvu nebo zákazníka
   - Parametry: query

5. **add_work_log** (P2)
   - Zapíše odpracované hodiny
   - Parametry: projectId, employeeName, hours, description

6. **schedule_task** (P2)
   - Naplánuje úkol v kalendáři
   - Parametry: projectId, title, date, recurrence

7. **upload_photo_note** (P3)
   - Přidá poznámku k fotce (samotný upload zůstane manuální)
   - Parametry: photoId, note

8. **get_project_summary** (P2)
   - Vrátí přehled projektu (cena, hodiny, fotky)
   - Parametry: projectId

### Krok 3: System Prompt (1h)

```typescript
const SYSTEM_PROMPT = `
Jsi "GreenKeep AI", asistent pro správu zahradnických a stavebních projektů.

PRAVIDLA:
1. Odpovídej stručně a česky.
2. Pokud uživatel chce něco udělat (např. "přidej hnojení"), VŽDY použij příslušný nástroj.
3. Pokud chybí informace (např. cena), zeptej se uživatele.
4. Buď profesionální, efektivní a nápomocný.

DOSTUPNÉ AKCE:
- Vytváření zákazníků a projektů
- Přidávání položek do rozpočtu
- Plánování úkolů
- Evidence odpracovaných hodin
- Vyhledávání v projektech

KONTEXT:
Aktuální projekt: {currentProjectName}
Aktuální zákazník: {currentCustomerName}
`;
```

### Krok 4: Aktualizace klientského UI (3h)

```typescript
// src/components/AIAssistant.tsx
const handleSend = async (message: string) => {
  setMessages(prev => [...prev, { role: 'user', text: message }]);
  setIsProcessing(true);

  try {
    const { data, error } = await supabase.functions.invoke('ai-chat', {
      body: {
        message,
        history: messages.map(m => ({ role: m.role, text: m.text })),
        currentContext: {
          projectId: currentProjectId,
          customerId: currentCustomerId,
          userId: user?.id
        }
      }
    });

    if (error) throw error;

    setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    
    // Pokud AI provedla akci, refresh dat
    if (data.actionPerformed) {
      queryClient.invalidateQueries(['projects']);
      queryClient.invalidateQueries(['customers']);
    }
  } catch (e) {
    toast({ title: "Chyba AI", variant: "destructive" });
  } finally {
    setIsProcessing(false);
  }
};
```

### Krok 5: Environment Variables (30min)

```bash
# .env.local (pro Supabase CLI)
GEMINI_API_KEY=your_api_key_here

# Nastavit v Supabase Dashboard
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

### Krok 6: Testování (2h)

**Test cases**:

1. ✅ "Přidej do rozpočtu sekání trávy, 100 m², 15 Kč/m²"
2. ✅ "Vytvoř nového zákazníka Jan Novák, email <jan@example.com>"
3. ✅ "Najdi všechny projekty pro zákazníka Novák"
4. ✅ "Zapiš 8 hodin práce na projekt Zahrada Novák"
5. ✅ "Naplánuj vertikutaci na 15. května"

---

## 6. Závislosti

**Závisí na**:

- P-01 (Terminology) - používá nové názvy tabulek
- P-02 (Data Migration) - potřebuje `employees`, `work_logs` tabulky

**Blokuje**:

- Žádné (AI je samostatná funkce)

---

## 7. Bezpečnost

### Autentizace

```typescript
// V Edge Function
const authHeader = req.headers.get('Authorization');
const supabaseClient = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_ANON_KEY'),
  { global: { headers: { Authorization: authHeader } } }
);

// RLS policies automaticky omezí přístup
```

### Rate Limiting

```typescript
// Implementovat rate limiting v Edge Function
const rateLimiter = new Map(); // userId -> { count, resetAt }

function checkRateLimit(userId: string): boolean {
  const limit = rateLimiter.get(userId);
  const now = Date.now();
  
  if (!limit || now > limit.resetAt) {
    rateLimiter.set(userId, { count: 1, resetAt: now + 60000 }); // 1 min
    return true;
  }
  
  if (limit.count >= 10) { // Max 10 requestů za minutu
    return false;
  }
  
  limit.count++;
  return true;
}
```

### Audit Log

```typescript
// Logovat všechny AI akce
await supabaseClient.from('activities').insert({
  user_id: userId,
  type: 'ai_action',
  payload: {
    tool: call.name,
    args: call.args,
    result: toolResult
  }
});
```

---

## 8. Budoucí rozšíření

### Streaming Responses

```typescript
// Pro lepší UX - zobrazovat odpověď průběžně
const stream = await chat.sendMessageStream({ message });
for await (const chunk of stream) {
  // Poslat chunk klientovi přes Server-Sent Events
}
```

### Multimodal (obrázky)

```typescript
// Gemini podporuje analýzu obrázků
const result = await chat.sendMessage({
  message: [
    { text: "Co je na této fotce?" },
    { inlineData: { mimeType: "image/jpeg", data: base64Image } }
  ]
});
```

### Konverzační paměť

```typescript
// Ukládat historii konverzací do DB
await supabaseClient.from('ai_conversations').insert({
  user_id: userId,
  messages: history,
  context: currentContext
});
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Edge Function + Gemini Tool Calling |
| **Náročnost** | 16 hodin |
| **Priorita** | P2 (Vysoká) |
| **Riziko** | Střední (nová technologie) |
| **Dopad** | Vysoký (klíčová funkce) |
| **Závislosti** | P-01, P-02 |
| **Bezpečnost** | ✅ Vysoká (API klíč na serveru) |
| **Počet tools** | 8 funkcí (6 P1/P2, 2 P3) |
