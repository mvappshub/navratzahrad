# P-09: PDF generování

## 1. Popis problému

**Co je problém?**
App1 má quotes (cenové nabídky), ale chybí export do PDF a odeslání emailem.

**Proč je to problém?**

- Nabídky nelze poslat zákazníkovi
- Nutné manuálně kopírovat data
- Neprofesionální

**Jaký je dopad?**

- **Střední**: Důležité pro business proces
- **Priorita**: P3 (Střední) - nice-to-have

---

## 2. Doporučené řešení

**Volba**: **React-PDF pro generování + Supabase Edge Function pro email**

**Náročnost**: 12 hodin

- 6h: PDF template (react-pdf)
- 3h: Edge Function pro email (Resend API)
- 2h: UI integrace (tlačítka Export, Send)
- 1h: Testování

**Implementace**:

```typescript
// src/lib/pdf-generator.ts
import { Document, Page, Text, View, pdf } from '@react-pdf/renderer';

export async function generateQuotePDF(quote: Quote) {
  const doc = (
    <Document>
      <Page size="A4">
        <View>
          <Text>Cenová nabídka #{quote.quote_number}</Text>
          {/* ... */}
        </View>
      </Page>
    </Document>
  );
  
  return await pdf(doc).toBlob();
}
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | React-PDF + Email Edge Function |
| **Náročnost** | 12 hodin |
| **Priorita** | P3 (Střední) |
| **Riziko** | Nízké |
| **Dopad** | Střední (business) |
