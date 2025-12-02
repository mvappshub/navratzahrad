import React from "react";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  Image,
  pdf
} from "@react-pdf/renderer";
import type { Tables } from "@/integrations/supabase/types";

type ProjectWithCustomer =
  | (Tables<"projects"> & { customer: Tables<"customers"> | null })
  | null;

export type ProjectServiceWithDetail = Tables<"project_services"> & {
  service: Tables<"services"> | null;
};

export type QuotePDFData = Tables<"quotes"> & {
  project: ProjectWithCustomer;
  services: ProjectServiceWithDetail[];
  company: Tables<"company"> | null;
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
    color: "#1f2937"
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
    marginBottom: 2
  },
  section: {
    marginBottom: 18
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 600,
    marginBottom: 6,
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

const getCompanyAddress = (company: Tables<"company"> | null) =>
  [company?.street, company?.city, company?.zip]
    .filter(Boolean)
    .join(", ");

const h = React.createElement;

const buildServiceRows = (services: QuotePDFData["services"]) => {
  if (services.length === 0) {
    return [
      h(
        View,
        { style: styles.tableRow, key: "empty" },
        h(
          Text,
          { style: [styles.cell, { width: "100%", textAlign: "center" }] },
          "K této nabídce nejsou přiřazeny žádné služby."
        )
      )
    ];
  }

  return services.map((item) => {
    const unitLabel = item.service?.unit ? ` ${item.service.unit}` : "";
    const lineTotal = item.quantity * item.unit_price;

    return h(
      View,
      { style: styles.tableRow, key: item.id },
      [
        h(
          View,
          { style: [styles.cell, { width: "40%" }], key: "name" },
          [
            h(Text, { style: styles.serviceName, key: "title" }, item.service?.name ?? "Služba"),
            item.service?.description
              ? h(Text, { key: "desc" }, item.service.description)
              : null
          ].filter(Boolean)
        ),
        h(
          Text,
          { style: [styles.cell, { width: "15%", textAlign: "right" }], key: "qty" },
          `${item.quantity}${unitLabel}`
        ),
        h(
          Text,
          { style: [styles.cell, { width: "20%", textAlign: "right" }], key: "unitPrice" },
          formatCurrency(item.unit_price)
        ),
        h(
          Text,
          { style: [styles.cell, { width: "25%", textAlign: "right" }], key: "lineTotal" },
          formatCurrency(lineTotal)
        )
      ]
    );
  });
};

const QuoteDocument = ({ data }: { data: QuotePDFData }) => {
  const { company, project, services } = data;
  const vatRate = 0.21;
  const subtotal = services.reduce((acc, item) => acc + item.quantity * item.unit_price, 0);
  const vatAmount = subtotal * vatRate;
  const computedTotal = subtotal + vatAmount;
  const totalAmount = data.total_amount || computedTotal;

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
              { style: styles.companyInfo, key: "info" },
              [
                h(Text, { style: styles.companyName, key: "name" }, company?.name ?? "Návrat zahrad"),
                h(Text, { key: "address" }, getCompanyAddress(company)),
                company?.ico ? h(Text, { key: "ico" }, `IČO: ${company.ico}`) : null,
                company?.dic ? h(Text, { key: "dic" }, `DIČ: ${company.dic}`) : null,
                company?.email ? h(Text, { key: "email" }, `Email: ${company.email}`) : null,
                company?.phone ? h(Text, { key: "phone" }, `Telefon: ${company.phone}`) : null,
                company?.website ? h(Text, { key: "web" }, `Web: ${company.website}`) : null
              ].filter(Boolean)
            ),
            company?.logo_url
              ? h(Image, { key: "logo", src: company.logo_url, style: styles.logo })
              : h(Text, { key: "title", style: { fontSize: 18, fontWeight: 600, color: "#111827" } }, "Nabídka")
          ]
        ),
        h(
          View,
          { style: styles.section, key: "meta" },
          h(
            View,
            { style: styles.infoRow },
            [
              h(
                View,
                { style: styles.infoBlock, key: "quote" },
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
            h(Text, { style: styles.sectionTitle, key: "heading" }, "Služby"),
            h(
              View,
              { style: styles.table, key: "table" },
              [
                h(
                  View,
                  { style: [styles.tableRow, styles.tableHeader], key: "header" },
                  [
                    h(Text, { style: [styles.cell, { width: "40%" }], key: "service" }, "Služba"),
                    h(
                      Text,
                      { style: [styles.cell, { width: "15%", textAlign: "right" }], key: "quantity" },
                      "Množství"
                    ),
                    h(
                      Text,
                      { style: [styles.cell, { width: "20%", textAlign: "right" }], key: "unit" },
                      "Jedn. cena"
                    ),
                    h(
                      Text,
                      { style: [styles.cell, { width: "25%", textAlign: "right" }], key: "total" },
                      "Celkem"
                    )
                  ]
                ),
                ...buildServiceRows(services)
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
                h(Text, { style: styles.notes, key: "body" }, data.notes)
              ]
            )
          : null,
        h(
          View,
          { style: styles.footer, key: "footer" },
          h(Text, null, `Nabídka je platná do ${formatDate(data.valid_until)}. Děkujeme za projevenou důvěru.`)
        )
      ].filter(Boolean)
    )
  );
};

export const generateQuotePDF = async (data: QuotePDFData) => {
  const doc = h(QuoteDocument, { data });
  return pdf(doc).toBlob();
};

