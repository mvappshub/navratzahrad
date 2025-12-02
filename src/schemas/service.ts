import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().trim().min(1, "Název je povinný").max(200, "Název je příliš dlouhý"),
  category: z.string().trim().max(100, "Kategorie je příliš dlouhá").optional(),
  unit_price: z.coerce.number().min(0, "Cena musí být kladná"),
  unit: z.string().trim().min(1, "Jednotka je povinná").max(20, "Jednotka je příliš dlouhá"),
  description: z.string().trim().max(1000, "Popis je příliš dlouhý").optional(),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
