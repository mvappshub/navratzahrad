# P-07: Standardizace formulářů

## 1. Popis problému

**Co je problém?**
App1 má nekonzistentní přístup k formulářům:

- `ServiceFormDialog` používá Zod + React Hook Form (best practice)
- `AddClientDialog`, `AddOrderDialog` používají useState (starší přístup)

**Proč je to problém?**

- Nekonzistentní validace
- Duplicitní kód
- Horší developer experience
- Těžší údržba

**Jaký je dopad?**

- **Střední**: Ovlivňuje kvalitu kódu
- **Priorita**: P2 (Vysoká) - důležité pro udržitelnost

---

## 2. Doporučené řešení

**Volba**: **Sjednotit všechny formuláře na Zod + React Hook Form**

**Náročnost**: 8 hodin

- 4h: Refaktoring existujících formulářů (5-6 dialogů)
- 2h: Vytvoření reusable form komponent
- 1h: Vytvoření Zod schémat
- 1h: Testování

**Příklad**:

```typescript
// src/schemas/customer.ts
export const customerSchema = z.object({
  name: z.string().min(1, "Jméno je povinné"),
  email: z.string().email("Neplatný email").optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
});

// src/components/CustomerDialog.tsx
const form = useForm<z.infer<typeof customerSchema>>({
  resolver: zodResolver(customerSchema),
  defaultValues: customer || {}
});
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Zod + React Hook Form všude |
| **Náročnost** | 8 hodin |
| **Priorita** | P2 (Vysoká) |
| **Riziko** | Nízké |
| **Dopad** | Střední (kvalita kódu) |
