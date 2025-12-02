import { z } from "zod";

const phoneRegex = /^(\+420\s?\d{3}\s?\d{3}\s?\d{3}|\d{3}\s?\d{3}\s?\d{3})$/;

const optionalString = (schema: z.ZodTypeAny) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    schema.optional()
  );

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Jméno je povinné")
    .max(200, "Jméno je příliš dlouhé"),
  company: optionalString(z.string().trim().max(200, "Společnost je příliš dlouhá")),
  email: optionalString(z.string().trim().email("Neplatný e-mail")),
  phone: optionalString(
    z
      .string()
      .trim()
      .regex(phoneRegex, "Telefon musí být ve formátu +420 123 456 789 nebo 123 456 789")
  ),
  ico: optionalString(z.string().trim().max(20, "IČO je příliš dlouhé")),
  dic: optionalString(z.string().trim().max(20, "DIČ je příliš dlouhé")),
  note: optionalString(z.string().trim().max(1000, "Poznámka je příliš dlouhá")),
  address: optionalString(z.string().trim().max(200, "Adresa je příliš dlouhá")),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
