import React from "react";
import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
  pdf
} from "@react-pdf/renderer";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../../src/integrations/supabase/types.ts";

type SupabaseClient = ReturnType<typeof createClient<Database>>;

type ProjectWithCustomer =
  | (Database["public"]["Tables"]["projects"]["Row"] & {
      customer: Database["public"]["Tables"]["customers"]["Row"] | null;
    })
  | null;

type ProjectServiceWithDetail = Database["public"]["Tables"]["project_services"]["Row"] & {
  service: Database["public"]["Tables"]["services"]["Row"] | null;
};

type QuoteDetails = Database["public"]["Tables"]["quotes"]["Row"] & {
  project: ProjectWithCustomer;
  services: ProjectServiceWithDetail[];
  company: Database["public"]["Tables"]["company"]["Row"] | null;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

Font.register({
  family: "Inter",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrKQdhZvGejm7bSw.ttf",
      fontWeight: 400
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrKQdhZvGejm7bQw.ttf",
      fontWeight: 500
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrKQdhZvGejm7bQw.ttf",
      fontWeight: 600
    }
  ]
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    padding: 32,
    fontSize: 10,
    color: "#1f2937",
    backgroundColor: "#fff"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 12
  },
  logo: {
    width: 64,
    height: 64,
    objectFit: "contain",
    borderRadius: 8
  },
  companyInfo: {
    flexDirection: "column"
  },
  companyName: {
    fontSize: 14,
    fontWeight: 600,
    color: "#111827",
    marginBottom: 2
  },
  section: {
    marginBottom: 18
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 600,
    marginBottom: 6,
    color: "#111827",
    textTransform: "uppercase",
    letterSpacing: 1
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6
  },
  infoBlock: {
    width: "48%"
  },
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    overflow: "hidden"
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    alignItems: "center"
  },
  tableHeader: {
    backgroundColor: "#f3f4f6",
    fontWeight: 600
  },
  cell: {
    padding: 8,
    fontSize: 9
  },
  serviceName: {
    fontWeight: 500,
    color: "#111827"
  },
  totals: {
    marginTop: 10,
    width: "40%",
    marginLeft: "60%"
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4
  },
  grandTotal: {
    fontWeight: 600,
    fontSize: 11,
    borderTopWidth: 1,
    borderTopColor: "#d1d5db",
    marginTop: 6,
    paddingTop: 6
  },
  notes: {
    marginTop: 8,
    padding: 10,
    borderRadius: 6,
    backgroundColor: "#f9fafb",
    lineHeight: 1.3
  },
  footer: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 12,
    fontSize: 9,
    color: "#6b7280"
  }
});

const currencyFormatter = new Intl.NumberFormat("cs-CZ", {
  style: "currency",
  currency: "CZK"
});

const formatCurrency = (value: number) => currencyFormatter.format(value);

const formatDate = (value: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("cs-CZ");
};

const getCompanyAddress = (company: QuoteDetails["company"]) =>
  [company?.street, company?.city, company?.zip]
    .filter(Boolean)
    .join(", ");

const h = React.createElement;

const QuoteDocument = ({ data }: { data: QuoteDetails }) => {
  const { company, project, services } = data;
  const vatRate = 0.21;
  const subtotal = services.reduce((acc, item) => acc + item.quantity * item.unit_price, 0);
  const vatAmount = subtotal * vatRate;
  const computedTotal = subtotal + vatAmount;
  const totalAmount = data.total_amount || computedTotal;

  const serviceRows =
    services.length > 0
      ? services.map((item) => {
          const serviceName = item.service?.name ?? "Služba";
          const unitLabel = item.service?.unit ? ` ${item.service.unit}` : "";
          const lineTotal = item.quantity * item.unit_price;

          const description = item.service?.description
            ? h(Text, { key: "desc" }, item.service.description)
            : null;

          return h(
            View,
            { style: styles.tableRow, key: item.id },
            [
              h(
                View,
                { style: [styles.cell, { width: "40%" }], key: "service-info" },
                [
                  h(Text, { style: styles.serviceName, key: "name" }, serviceName),
                  description
                ].filter(Boolean)
              ),
              h(
                Text,
                {
                  style: [styles.cell, { width: "15%", textAlign: "right" }],
                  key: "qty"
                },
                `${item.quantity}${unitLabel}`
              ),
              h(
                Text,
                {
                  style: [styles.cell, { width: "20%", textAlign: "right" }],
                  key: "unit"
                },
                formatCurrency(item.unit_price)
              ),
              h(
                Text,
                {
                  style: [styles.cell, { width: "25%", textAlign: "right" }],
                  key: "line"
                },
                formatCurrency(lineTotal)
              )
            ]
          );
        })
      : [
          h(
            View,
            { style: styles.tableRow, key: "service-empty" },
            h(
              Text,
              { style: [styles.cell, { width: "100%", textAlign: "center" }] },
              "K této nabídce nejsou přiřazeny žádné služby."
            )
          )
        ];

  return h(
    Document,
    null,
    h(
      Page,
      { size: "A4", style: styles.page },
      [
        h(
          View,
          { style: styles.header, key: "header" },
          [
            h(
              View,
              { style: styles.companyInfo, key: "company" },
              [
                h(Text, { style: styles.companyName, key: "company-name" }, company?.name ?? "Návrat zahrad"),
                h(Text, { key: "company-address" }, getCompanyAddress(company)),
                company?.ico ? h(Text, { key: "ico" }, `IČO: ${company.ico}`) : null,
                company?.dic ? h(Text, { key: "dic" }, `DIČ: ${company.dic}`) : null,
                company?.email ? h(Text, { key: "email" }, `Email: ${company.email}`) : null,
                company?.phone ? h(Text, { key: "phone" }, `Telefon: ${company.phone}`) : null,
                company?.website ? h(Text, { key: "web" }, `Web: ${company.website}`) : null
              ].filter(Boolean)
            ),
            company?.logo_url
              ? h(Image, { src: company.logo_url, style: styles.logo, key: "logo" })
              : h(
                  Text,
                  { style: { fontSize: 18, fontWeight: 600, color: "#111827" }, key: "title" },
                  "Nabídka"
                )
          ]
        ),
        h(
          View,
          { style: styles.section, key: "quote-details" },
          h(
            View,
            { style: styles.infoRow },
            [
              h(
                View,
                { style: styles.infoBlock, key: "quote-info" },
                [
                  h(Text, { style: styles.sectionTitle, key: "label" }, "Nabídka"),
                  h(Text, { key: "number" }, `Číslo nabídky: ${data.quote_number}`),
                  h(Text, { key: "created" }, `Datum vytvoření: ${formatDate(data.created_at)}`),
                  h(Text, { key: "valid" }, `Platnost do: ${formatDate(data.valid_until)}`)
                ]
              ),
              h(
                View,
                { style: styles.infoBlock, key: "customer" },
                [
                  h(Text, { style: styles.sectionTitle, key: "label" }, "Zákazník"),
                  h(Text, { key: "name" }, project?.customer?.name ?? "Neznámý zákazník"),
                  project?.customer?.company
                    ? h(Text, { key: "company" }, project.customer.company)
                    : null,
                  project?.customer?.address
                    ? h(Text, { key: "address" }, project.customer.address)
                    : null,
                  project?.customer?.email
                    ? h(Text, { key: "email" }, `Email: ${project.customer.email}`)
                    : null,
                  project?.customer?.phone
                    ? h(Text, { key: "phone" }, `Telefon: ${project.customer.phone}`)
                    : null
                ].filter(Boolean)
              )
            ]
          )
        ),
        h(
          View,
          { style: styles.section, key: "project" },
          [
            h(Text, { style: styles.sectionTitle, key: "title" }, "Projekt"),
            h(Text, { key: "name" }, `Název: ${project?.title ?? "Neuvedeno"}`),
            h(Text, { key: "number" }, `Číslo projektu: ${project?.project_number ?? "—"}`),
            project?.due_date
              ? h(Text, { key: "due" }, `Termín dokončení: ${formatDate(project.due_date)}`)
              : null,
            project?.description ? h(Text, { key: "desc" }, `Popis: ${project.description}`) : null
          ].filter(Boolean)
        ),
        h(
          View,
          { style: styles.section, key: "services" },
          [
            h(Text, { style: styles.sectionTitle, key: "title" }, "Služby"),
            h(
              View,
              { style: styles.table, key: "table" },
              [
                h(
                  View,
                  { style: [styles.tableRow, styles.tableHeader], key: "header-row" },
                  [
                    h(Text, { style: [styles.cell, { width: "40%" }], key: "service-col" }, "Služba"),
                    h(
                      Text,
                      { style: [styles.cell, { width: "15%", textAlign: "right" }], key: "qty-col" },
                      "Množství"
                    ),
                    h(
                      Text,
                      { style: [styles.cell, { width: "20%", textAlign: "right" }], key: "unit-col" },
                      "Jedn. cena"
                    ),
                    h(
                      Text,
                      { style: [styles.cell, { width: "25%", textAlign: "right" }], key: "total-col" },
                      "Celkem"
                    )
                  ]
                ),
                ...serviceRows
              ]
            ),
            h(
              View,
              { style: styles.totals, key: "totals" },
              [
                h(
                  View,
                  { style: styles.totalRow, key: "subtotal" },
                  [h(Text, { key: "label" }, "Mezisoučet"), h(Text, { key: "value" }, formatCurrency(subtotal))]
                ),
                h(
                  View,
                  { style: styles.totalRow, key: "vat" },
                  [h(Text, { key: "label" }, "DPH (21 %)"), h(Text, { key: "value" }, formatCurrency(vatAmount))]
                ),
                h(
                  View,
                  { style: [styles.totalRow, styles.grandTotal], key: "total" },
                  [h(Text, { key: "label" }, "Celková částka"), h(Text, { key: "value" }, formatCurrency(totalAmount))]
                )
              ]
            )
          ]
        ),
        data.notes
          ? h(
              View,
              { style: styles.section, key: "notes" },
              [
                h(Text, { style: styles.sectionTitle, key: "title" }, "Poznámky"),
                h(Text, { style: styles.notes, key: "content" }, data.notes)
              ]
            )
          : null,
        h(
          View,
          { style: styles.footer, key: "footer" },
          h(
            Text,
            null,
            `Nabídka je platná do ${formatDate(data.valid_until)}. Děkujeme za projevenou důvěru.`
          )
        )
      ].filter(Boolean)
    )
  );
};

const fetchQuoteWithRelations = async (client: SupabaseClient, quoteId: string): Promise<QuoteDetails> => {
  type QuoteQueryResult = QuoteDetails & {
    project: (Exclude<QuoteDetails["project"], null> & {
      services: QuoteDetails["services"];
    }) | null;
  };

  const { data, error } = await client
    .from("quotes")
    .select(
      `
      *,
      project:projects(
        *,
        customer:customers(*),
        services:project_services(
          *,
          service:services(*)
        )
      )
    `
    )
    .eq("id", quoteId)
    .single<QuoteQueryResult>();

  if (error || !data) {
    throw new Error(error?.message ?? "Quote not found");
  }

  const { data: company } = await client.from("company").select("*").limit(1).maybeSingle();

  const normalized: QuoteDetails = {
    ...data,
    project: data.project
      ? {
          ...data.project,
          customer: data.project.customer ?? null
        }
      : null,
    services: (data.project?.services ?? []).map((service) => ({
      ...service,
      service: service.service ?? null
    })),
    company: company ?? null
  };

  return normalized;
};

const buildEmailHtml = (recipientName: string | undefined, quote: QuoteDetails) => {
  const greeting = recipientName || quote.project?.customer?.name || "vážený zákazníku";
  return `
    <div style="font-family: Inter, Arial, sans-serif; color: #111827; line-height: 1.6;">
      <p>Dobrý den ${greeting},</p>
      <p>zasíláme vám cenovou nabídku <strong>${quote.quote_number}</strong> pro projekt <strong>${
        quote.project?.title ?? "bez názvu"
      }</strong>.</p>
      <p>
        <strong>Celková částka:</strong> ${formatCurrency(quote.total_amount)}<br />
        <strong>Platnost nabídky:</strong> ${formatDate(quote.valid_until)}
      </p>
      <p>PDF příloha obsahuje kompletní rozpis služeb, ceny a poznámky k projektu.</p>
      <p>V případě dotazů nás neváhejte kontaktovat.</p>
      <p>S pozdravem,<br />${quote.company?.name ?? "Návrat zahrad"}</p>
    </div>
  `;
};

const uint8ArrayToBase64 = (bytes: Uint8Array) => {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
};

const generatePdfBytes = async (data: QuoteDetails) => {
  const document = pdf(h(QuoteDocument, { data }));
  const blob = await document.toBlob();
  const buffer = await blob.arrayBuffer();
  return new Uint8Array(buffer);
};

const sendEmail = async ({
  apiKey,
  recipientEmail,
  recipientName,
  quote,
  attachment
}: {
  apiKey: string;
  recipientEmail: string;
  recipientName?: string;
  quote: QuoteDetails;
  attachment: string;
}) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: `${quote.company?.name ?? "Návrat zahrad"} <${quote.company?.email ?? "no-reply@navratzahrad.cz"}>`,
      to: recipientEmail,
      subject: `Cenová nabídka ${quote.quote_number}`,
      html: buildEmailHtml(recipientName, quote),
      attachments: [
        {
          filename: `nabidka-${quote.quote_number}.pdf`,
          content: attachment,
          contentType: "application/pdf"
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Email send failed: ${errorText}`);
  }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  try {
    const { quoteId, recipientEmail, recipientName } = await req.json();

    if (!quoteId || !recipientEmail) {
      return new Response(JSON.stringify({ error: "Missing quoteId or recipientEmail" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl || !serviceKey || !resendKey) {
      return new Response(JSON.stringify({ error: "Environment variables are not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const client = createClient<Database>(supabaseUrl, serviceKey);
    const quote = await fetchQuoteWithRelations(client, quoteId);
    const pdfBytes = await generatePdfBytes(quote);
    const attachment = uint8ArrayToBase64(pdfBytes);

    await sendEmail({
      apiKey: resendKey,
      recipientEmail,
      recipientName,
      quote,
      attachment
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("send-quote-email error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
