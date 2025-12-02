import { GoogleGenerativeAI, SchemaType } from "npm:@google/generative-ai@0.21.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `
Jsi GreenKeep AI asistent pro zahradnický CRM. Pomáháš s evidencí zákazníků, projektů, prací a plánováním. Odpovídej vždy česky, profesionálně a stručeně. Pokud je potřeba něco změnit v databázi, použij dostupné nástroje.

Aktuální kontext:
- Projekt: {currentProjectName}
- Zákazník: {currentCustomerName}

Pravidla:
1) Pokud máš dost dat, vždy použij nástroje pro akce (vytvoření zákazníka/projektu, přidání položky, zápis práce, plánování).
2) Pokud ti chybí údaje (např. cena, množství, jméno zaměstnance), nejdříve se doptáš.
3) Nepiš kód, nepopisuj technické detaily backendu.
4) Po provedení akce jasně potvrď, co se stalo a shrň klíčové hodnoty (cena, datum, množství).
5) Pokud je k dispozici kontext projektu/zákazníka, využij ho.
`;

type AIContext = {
  userId?: string;
  projectId?: string;
  projectName?: string;
  customerId?: string;
  customerName?: string;
};

type ToolCall = {
  name: string;
  args: Record<string, unknown>;
};

const rateLimiter = new Map<string, { count: number; resetAt: number }>();
const mutatingTools = new Set(["add_project_item", "create_customer", "create_project", "add_work_log", "schedule_task"]);

const tools = [
  {
    name: "add_project_item",
    description: "Přidá položku rozpočtu do projektu (položka práce nebo materiálu).",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        projectId: { type: SchemaType.STRING, description: "UUID projektu (pokud chybí, použij z kontextu)" },
        description: { type: SchemaType.STRING, description: "Popis položky (např. sekání trávy 100 m²)" },
        quantity: { type: SchemaType.NUMBER, description: "Množství" },
        price: { type: SchemaType.NUMBER, description: "Cena za jednotku" },
        unit: { type: SchemaType.STRING, description: "Jednotka (m², ks, hod, ...)" },
      },
      required: ["description", "quantity", "price", "unit"],
    },
  },
  {
    name: "create_customer",
    description: "Vytvoří nového zákazníka.",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        name: { type: SchemaType.STRING, description: "Jméno a příjmení zákazníka" },
        email: { type: SchemaType.STRING, description: "Email zákazníka" },
        phone: { type: SchemaType.STRING, description: "Telefon zákazníka" },
        company: { type: SchemaType.STRING, description: "Firma zákazníka" },
      },
      required: ["name"],
    },
  },
  {
    name: "create_project",
    description: "Vytvoří projekt pro zákazníka (pokud neexistuje, zákazníka založí).",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        customerName: { type: SchemaType.STRING, description: "Jméno zákazníka" },
        projectName: { type: SchemaType.STRING, description: "Název projektu" },
        address: { type: SchemaType.STRING, description: "Adresa realizace" },
      },
      required: ["customerName", "projectName"],
    },
  },
  {
    name: "search_projects",
    description: "Vyhledá projekty podle názvu nebo zákazníka.",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "Hledaný text (název projektu nebo zákazníka)" },
      },
      required: ["query"],
    },
  },
  {
    name: "add_work_log",
    description: "Zapíše odpracovaný čas zaměstnance na projekt.",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        employeeName: { type: SchemaType.STRING, description: "Jméno zaměstnance" },
        hours: { type: SchemaType.NUMBER, description: "Počet hodin" },
        projectId: { type: SchemaType.STRING, description: "UUID projektu (pokud chybí, použij kontext)" },
        date: { type: SchemaType.STRING, description: "Datum ve formátu YYYY-MM-DD" },
        description: { type: SchemaType.STRING, description: "Popis práce" },
      },
      required: ["employeeName", "hours"],
    },
  },
  {
    name: "schedule_task",
    description: "Naplánuje úkol do harmonogramu projektu.",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        title: { type: SchemaType.STRING, description: "Název úkolu" },
        date: { type: SchemaType.STRING, description: "Datum ve formátu YYYY-MM-DD" },
        projectId: { type: SchemaType.STRING, description: "UUID projektu (pokud chybí, použij kontext)" },
        description: { type: SchemaType.STRING, description: "Popis úkolu" },
        recurrence: { type: SchemaType.STRING, description: "Opakování (pokud je potřeba)" },
      },
      required: ["title", "date"],
    },
  },
  {
    name: "get_project_summary",
    description: "Vrátí přehled projektu (rozpočet, práce, fotky).",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        projectId: { type: SchemaType.STRING, description: "UUID projektu" },
      },
      required: ["projectId"],
    },
  },
  {
    name: "search_customers",
    description: "Vyhledá zákazníky podle jména.",
    inputSchema: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "Hledaný text" },
      },
      required: ["query"],
    },
  },
] as const;

function checkRateLimit(userKey: string) {
  const now = Date.now();
  const current = rateLimiter.get(userKey);

  if (!current || now > current.resetAt) {
    rateLimiter.set(userKey, { count: 1, resetAt: now + 60_000 });
    return true;
  }

  if (current.count >= 10) {
    return false;
  }

  rateLimiter.set(userKey, { ...current, count: current.count + 1 });
  return true;
}

function getSystemPrompt(context: AIContext) {
  return SYSTEM_PROMPT
    .replace("{currentProjectName}", context.projectName || "není vybrán")
    .replace("{currentCustomerName}", context.customerName || "není vybrán");
}

function extractUserIdFromAuth(authHeader: string | null) {
  if (!authHeader) return null;
  const token = authHeader.replace(/Bearer\s+/i, "").trim();
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/").padEnd(parts[1].length + (4 - (parts[1].length % 4)) % 4, "=")),
    );
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

function getRateLimitKey(req: Request, authHeader: string | null) {
  const userId = extractUserIdFromAuth(authHeader);
  if (userId) return `user:${userId}`;

  const forwarded =
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for") ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-client-ip");
  if (forwarded) return `ip:${forwarded.split(",")[0].trim()}`;

  return "anonymous";
}

async function logActivity(
  supabase: ReturnType<typeof createClient>,
  userId: string | undefined,
  toolName: string,
  args: Record<string, unknown>,
  result: unknown,
) {
  try {
    await supabase.from("activities").insert({
      user_id: userId || null,
      type: "ai_action",
      payload: { tool: toolName, args, result },
    });
  } catch (error) {
    console.error("Activity log error:", error);
  }
}

async function executeTool(
  call: ToolCall,
  context: AIContext,
  supabase: ReturnType<typeof createClient>,
) {
  const args = call.args || {};

  switch (call.name) {
    case "add_project_item": {
      const projectId = (args.projectId as string) || context.projectId;
      if (!projectId) return { success: false, error: "Chybí projectId" };

      const quantity = Number(args.quantity) || 0;
      const price = Number(args.price) || 0;
      const description = (args.description as string) || "Položka";
      const unit = (args.unit as string) || "ks";

      // Pokus najít službu v katalogu, pokud není, založ ji s danou jednotkou a cenou
      const { data: existingService } = await supabase
        .from("services")
        .select("id, unit_price, unit")
        .ilike("name", description)
        .maybeSingle();

      let serviceId = existingService?.id;
      let serviceUnitPrice =
        typeof existingService?.unit_price === "number"
          ? existingService.unit_price
          : existingService?.unit_price
          ? Number(existingService.unit_price)
          : price;
      let serviceUnit = existingService?.unit ?? unit;

      if (!serviceId) {
        const { data: service, error } = await supabase
          .from("services")
          .insert({
            name: description,
            unit_price: serviceUnitPrice,
            unit: serviceUnit,
            description,
          })
          .select("id")
          .single();

        if (error) throw error;
        serviceId = service.id;
      }

      const total_price = quantity * serviceUnitPrice;

      const { data, error } = await supabase
        .from("project_services")
        .insert({
          project_id: projectId,
          service_id: serviceId,
          quantity,
          unit_price: serviceUnitPrice,
          total_price,
          notes: description, // notes slouží k zobrazení srozumitelného popisu položky v UI
        })
        .select()
        .single();

      if (error) throw error;

      // Aktualizace celkové částky projektu
      const { data: totals } = await supabase
        .from("project_services")
        .select("total_price")
        .eq("project_id", projectId);

      const sum =
        totals?.reduce(
          (acc, row) => acc + (typeof row.total_price === "number" ? row.total_price : Number(row.total_price)),
          0,
        ) || 0;

      await supabase.from("projects").update({ total_amount: sum }).eq("id", projectId);

      return { success: true, item: data };
    }

    case "create_customer": {
      const { data, error } = await supabase
        .from("customers")
        .insert({
          name: args.name as string,
          email: (args.email as string) || null,
          phone: (args.phone as string) || null,
          company: (args.company as string) || null,
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, customer: data };
    }

    case "create_project": {
      const customerName = args.customerName as string;
      const projectName = args.projectName as string;
      const address = (args.address as string) || null;

      const { data: foundCustomer } = await supabase
        .from("customers")
        .select("id")
        .ilike("name", customerName)
        .maybeSingle();

      let customerId = foundCustomer?.id;

      if (!customerId) {
        const { data: newCustomer, error: customerError } = await supabase
          .from("customers")
          .insert({ name: customerName })
          .select("id")
          .single();
        if (customerError) throw customerError;
        customerId = newCustomer.id;
      }

      const projectNumber = `PRJ-${Date.now()}`;

      const { data, error } = await supabase
        .from("projects")
        .insert({
          customer_id: customerId,
          project_number: projectNumber,
          title: projectName,
          description: address,
          status: "nova",
          priority: "medium",
          total_amount: 0,
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, project: data };
    }

    case "search_projects": {
      const query = (args.query as string) || "";
      const { data: matchingCustomers } = await supabase
        .from("customers")
        .select("id")
        .ilike("name", `%${query}%`);

      const customerIds = (matchingCustomers || []).map((c) => c.id).filter((id): id is string => Boolean(id));

      let queryBuilder = supabase.from("projects").select("*, customers(name, company)");

      const orFilters =
        query.trim().length > 0
          ? [`title.ilike.%${query}%`, `project_number.ilike.%${query}%`].join(",")
          : "";
      if (orFilters) {
        queryBuilder = queryBuilder.or(orFilters);
      }

      if (customerIds.length > 0) {
        queryBuilder = queryBuilder.in("customer_id", customerIds);
      }

      const { data, error } = await queryBuilder.order("created_at", { ascending: false }).limit(20);

      if (error) throw error;
      return { success: true, projects: data };
    }

    case "add_work_log": {
      const projectId = (args.projectId as string) || context.projectId;
      if (!projectId) return { success: false, error: "Chybí projectId" };

      const employeeName = (args.employeeName as string) || "";
      const hours = Number(args.hours) || 0;
      const description = (args.description as string) || null;
      const date = (args.date as string) || new Date().toISOString().slice(0, 10);

      const { data: employee, error: employeeError } = await supabase
        .from("employees")
        .select("id")
        .ilike("name", employeeName)
        .maybeSingle();

      if (employeeError) throw employeeError;
      if (!employee) return { success: false, error: "Zaměstnanec nenalezen" };

      const { data, error } = await supabase
        .from("work_logs")
        .insert({
          project_id: projectId,
          employee_id: employee.id,
          hours,
          date,
          description,
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, workLog: data };
    }

    case "schedule_task": {
      const projectId = (args.projectId as string) || context.projectId;
      if (!projectId) return { success: false, error: "Chybí projectId" };

      const baseDescription = (args.description as string) || null;
      const recurrenceNote = args.recurrence ? `Opakování: ${args.recurrence}` : null;
      const combinedDescription = [baseDescription, recurrenceNote].filter(Boolean).join(" | ") || null; // P-03: opakování ukládáme zatím jen textově

      const { data, error } = await supabase
        .from("project_schedule")
        .insert({
          project_id: projectId,
          title: args.title as string,
          scheduled_date: args.date as string,
          description: combinedDescription,
          assigned_employees: [],
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, task: data };
    }

    case "get_project_summary": {
      const projectId = (args.projectId as string) || context.projectId;
      if (!projectId) return { success: false, error: "Chybí projectId" };

      const { data: project, error: projectError } = await supabase
        .from("projects")
        .select("id, title, project_number, status, total_amount, customer_id")
        .eq("id", projectId)
        .single();

      if (projectError) throw projectError;

      const { data: services } = await supabase
        .from("project_services")
        .select("total_price")
        .eq("project_id", projectId);

      const { data: workLogs } = await supabase
        .from("work_logs")
        .select("hours")
        .eq("project_id", projectId);

      const { count: photoCount } = await supabase
        .from("project_photos")
        .select("*", { count: "exact", head: true })
        .eq("project_id", projectId);

      const servicesTotal =
        services?.reduce(
          (acc, row) => acc + (typeof row.total_price === "number" ? row.total_price : Number(row.total_price)),
          0,
        ) || 0;

      const hoursTotal =
        workLogs?.reduce(
          (acc, row) => acc + (typeof row.hours === "number" ? row.hours : Number(row.hours)),
          0,
        ) || 0;

      return {
        success: true,
        summary: {
          project,
          servicesTotal,
          hoursTotal,
          photoCount: photoCount || 0,
        },
      };
    }

    case "search_customers": {
      const query = (args.query as string) || "";
      const { data, error } = await supabase
        .from("customers")
        .select("id, name, company, email, phone")
        .ilike("name", `%${query}%`)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      return { success: true, customers: data };
    }

    default:
      return { success: false, error: `Neznámý nástroj: ${call.name}` };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") || req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { message, history = [], currentContext = {} } = await req.json();
    const context: AIContext = {
      userId: currentContext.userId,
      projectId: currentContext.projectId,
      projectName: currentContext.projectName,
      customerId: currentContext.customerId,
      customerName: currentContext.customerName,
    };

    const authUserId = extractUserIdFromAuth(authHeader);
    const rateLimitKey = getRateLimitKey(req, authHeader);
    if (!checkRateLimit(rateLimitKey)) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const geminiKey = Deno.env.get("GEMINI_API_KEY");

    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(JSON.stringify({ error: "Supabase environment not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!geminiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY is not set" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });
    const genAI = new GoogleGenerativeAI(geminiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      systemInstruction: {
        role: "system",
        parts: [{ text: getSystemPrompt(context) }],
      },
      tools,
    });

    const chat = model.startChat({
      tools,
      history: (history as Array<{ role: string; text: string }>).map((item) => ({
        role: item.role === "assistant" ? "model" : (item.role as "user" | "model"),
        parts: [{ text: item.text }],
      })),
    });

    const initial = await chat.sendMessage([{ text: message as string }]);
    const parts = initial.response.candidates?.[0]?.content?.parts || [];
    const toolCalls =
      parts
        .map((part) => part.functionCall)
        .filter(Boolean)
        .map((fn) => ({ name: fn.name, args: fn.args || {} })) as ToolCall[];

    if (toolCalls.length === 0) {
      const text = parts.map((p) => p.text).filter(Boolean).join("\n");
      return new Response(JSON.stringify({ text, actionPerformed: false, mutatedTools: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const toolResponses = [];
    const mutatedTools: string[] = [];
    for (const call of toolCalls) {
      try {
        const result = await executeTool(call, context, supabase);
        if (result && (result as { success?: boolean }).success && mutatingTools.has(call.name)) {
          mutatedTools.push(call.name);
        }
        await logActivity(supabase, authUserId || context.userId, call.name, call.args, result);
        toolResponses.push({
          functionResponse: {
            name: call.name,
            response: result,
          },
        });
      } catch (error) {
        console.error(`Tool ${call.name} failed:`, error);
        toolResponses.push({
          functionResponse: {
            name: call.name,
            response: { success: false, error: error instanceof Error ? error.message : String(error) },
          },
        });
      }
    }

    const followUp = await chat.sendMessage(toolResponses);
    const followUpParts = followUp.response.candidates?.[0]?.content?.parts || [];
    const text = followUpParts.map((p) => p.text).filter(Boolean).join("\n");

    return new Response(JSON.stringify({ text, actionPerformed: mutatedTools.length > 0, mutatedTools }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("ai-chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
