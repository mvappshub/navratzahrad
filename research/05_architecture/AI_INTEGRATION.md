# AI Integration Design

## Přehled

Kompletní návrh AI integrace pro sjednocenou aplikaci.

**Architektura**: Supabase Edge Function + Google Gemini Tool Calling  
**Model**: gemini-2.5-flash  
**Bezpečnost**: API klíč na serveru

---

## Edge Function Structure

```typescript
// supabase/functions/ai-chat/index.ts
import { GoogleGenAI } from 'npm:@google/genai@0.21.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const SYSTEM_PROMPT = `
Jsi "GreenKeep AI", asistent pro správu zahradnických a stavebních projektů.

PRAVIDLA:
1. Odpovídej stručně a česky.
2. Pokud uživatel chce něco udělat, VŽDY použij příslušný nástroj.
3. Pokud chybí informace, zeptej se uživatele.
4. Buď profesionální a nápomocný.

KONTEXT:
Aktuální projekt: {currentProjectName}
Aktuální zákazník: {currentCustomerName}
`;

const tools = [{
  functionDeclarations: [
    {
      name: "add_project_item",
      description: "Přidá položku do rozpočtu projektu",
      parameters: {
        type: "OBJECT",
        properties: {
          projectId: { type: "STRING", description: "ID projektu (volitelné, použije se aktuální)" },
          description: { type: "STRING", description: "Popis položky" },
          quantity: { type: "NUMBER", description: "Množství" },
          unit: { type: "STRING", description: "Jednotka (m², ks, hod)" },
          price: { type: "NUMBER", description: "Cena za jednotku" }
        },
        required: ["description", "quantity", "price"]
      }
    },
    {
      name: "create_customer",
      description: "Vytvoří nového zákazníka",
      parameters: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING", description: "Jméno zákazníka" },
          email: { type: "STRING", description: "Email" },
          phone: { type: "STRING", description: "Telefon" },
          company: { type: "STRING", description: "Název firmy" }
        },
        required: ["name"]
      }
    },
    {
      name: "create_project",
      description: "Vytvoří nový projekt",
      parameters: {
        type: "OBJECT",
        properties: {
          customerName: { type: "STRING", description: "Jméno zákazníka (existující nebo nový)" },
          projectName: { type: "STRING", description: "Název projektu" },
          address: { type: "STRING", description: "Adresa realizace" }
        },
        required: ["customerName", "projectName"]
      }
    },
    {
      name: "search_projects",
      description: "Vyhledá projekty podle názvu nebo zákazníka",
      parameters: {
        type: "OBJECT",
        properties: {
          query: { type: "STRING", description: "Hledaný text" }
        },
        required: ["query"]
      }
    },
    {
      name: "add_work_log",
      description: "Zapíše odpracované hodiny",
      parameters: {
        type: "OBJECT",
        properties: {
          projectId: { type: "STRING" },
          employeeName: { type: "STRING", description: "Jméno zaměstnance" },
          hours: { type: "NUMBER", description: "Počet hodin" },
          date: { type: "STRING", description: "Datum (YYYY-MM-DD)" },
          description: { type: "STRING", description: "Popis práce" }
        },
        required: ["employeeName", "hours"]
      }
    },
    {
      name: "schedule_task",
      description: "Naplánuje úkol v kalendáři",
      parameters: {
        type: "OBJECT",
        properties: {
          projectId: { type: "STRING" },
          title: { type: "STRING", description: "Název úkolu" },
          date: { type: "STRING", description: "Datum (YYYY-MM-DD)" },
          recurrence: { type: "STRING", description: "Opakování (yearly, monthly)" }
        },
        required: ["title", "date"]
      }
    },
    {
      name: "get_project_summary",
      description: "Vrátí přehled projektu (cena, hodiny, fotky)",
      parameters: {
        type: "OBJECT",
        properties: {
          projectId: { type: "STRING" }
        },
        required: ["projectId"]
      }
    },
    {
      name: "search_customers",
      description: "Vyhledá zákazníky podle jména",
      parameters: {
        type: "OBJECT",
        properties: {
          query: { type: "STRING" }
        },
        required: ["query"]
      }
    }
  ]
}];

Deno.serve(async (req) => {
  try {
    const { message, history, currentContext } = await req.json();
    
    // Auth check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    
    // Rate limiting
    const userId = currentContext.userId;
    if (!checkRateLimit(userId)) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
    }
    
    // Initialize AI
    const ai = new GoogleGenAI({ apiKey: Deno.env.get('GEMINI_API_KEY') });
    
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_PROMPT
          .replace('{currentProjectName}', currentContext.projectName || 'Žádný')
          .replace('{currentCustomerName}', currentContext.customerName || 'Žádný'),
        tools: tools
      },
      history: history
    });
    
    // Send message
    const result = await chat.sendMessage({ message });
    
    // Handle tool calls
    if (result.functionCalls) {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL'),
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
        { global: { headers: { Authorization: authHeader } } }
      );
      
      const responses = [];
      for (const call of result.functionCalls) {
        const toolResult = await executeTool(call, currentContext, supabase);
        responses.push({
          functionResponse: {
            name: call.name,
            response: toolResult
          }
        });
        
        // Log activity
        await logActivity(supabase, userId, call.name, call.args, toolResult);
      }
      
      const finalResult = await chat.sendMessage({ message: responses });
      return new Response(JSON.stringify({
        text: finalResult.text,
        actionPerformed: true
      }));
    }
    
    return new Response(JSON.stringify({
      text: result.text,
      actionPerformed: false
    }));
    
  } catch (error) {
    console.error('AI Error:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
});

async function executeTool(call, context, supabase) {
  switch (call.name) {
    case 'add_project_item':
      const { projectId, description, quantity, unit, price } = call.args;
      const { data, error } = await supabase
        .from('project_services')
        .insert({
          project_id: projectId || context.currentProjectId,
          name: description,
          quantity,
          unit: unit || 'ks',
          unit_price: price,
        })
        .select()
        .single();
      
      if (error) return { success: false, error: error.message };
      return { success: true, data, message: `Přidána položka: ${description}` };
    
    case 'create_customer':
      // ... implementace
      break;
    
    // ... další tools
  }
}

// Rate limiting
const rateLimiter = new Map();
function checkRateLimit(userId: string): boolean {
  const limit = rateLimiter.get(userId);
  const now = Date.now();
  
  if (!limit || now > limit.resetAt) {
    rateLimiter.set(userId, { count: 1, resetAt: now + 60000 });
    return true;
  }
  
  if (limit.count >= 10) return false;
  
  limit.count++;
  return true;
}

async function logActivity(supabase, userId, toolName, args, result) {
  await supabase.from('activities').insert({
    user_id: userId,
    type: 'ai_action',
    payload: { tool: toolName, args, result }
  });
}
```

---

## Client Integration

```typescript
// src/features/ai/hooks/useAI.ts
export function useAI() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const sendMessage = async (message: string, context: AIContext) => {
    setMessages(prev => [...prev, { role: 'user', text: message }]);
    setIsProcessing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message,
          history: messages.map(m => ({ role: m.role, text: m.text })),
          currentContext: {
            userId: user?.id,
            projectId: context.projectId,
            projectName: context.projectName,
            customerId: context.customerId,
            customerName: context.customerName
          }
        }
      });
      
      if (error) throw error;
      
      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
      
      // Refresh data if action was performed
      if (data.actionPerformed) {
        queryClient.invalidateQueries({ queryKey: ['projects'] });
        queryClient.invalidateQueries({ queryKey: ['customers'] });
      }
    } catch (error) {
      toast({ title: 'Chyba AI', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };
  
  return { messages, sendMessage, isProcessing };
}
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Architektura** | Edge Function + Gemini |
| **Model** | gemini-2.5-flash |
| **Počet tools** | 8 |
| **Bezpečnost** | API klíč na serveru |
| **Rate limiting** | 10 req/min |
| **Audit log** | Ano (activities tabulka) |
