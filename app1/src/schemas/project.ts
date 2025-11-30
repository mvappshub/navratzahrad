import { z } from "zod";

const optionalString = (schema: z.ZodTypeAny) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    schema.optional()
  );

export const projectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Název je povinný")
      .max(200, "Název je příliš dlouhý"),
    description: optionalString(z.string().trim().max(2000, "Popis je příliš dlouhý")),
    customer_id: z.string().uuid("Vyberte platného zákazníka"),
    status: z.enum(["plan", "active", "done", "archived"], {
      required_error: "Vyberte stav projektu",
    }),
    start_date: optionalString(z.string()),
    end_date: optionalString(z.string()),
    priority: z.enum(["low", "medium", "high"]).default("medium"),
  })
  .superRefine((data, ctx) => {
    if (data.start_date && data.end_date) {
      const start = new Date(data.start_date);
      const end = new Date(data.end_date);
      if (end < start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["end_date"],
          message: "Koncový datum musí být po datu zahájení",
        });
      }
    }
  });

export type ProjectFormValues = z.infer<typeof projectSchema>;
