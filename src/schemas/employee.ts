import * as z from "zod";

export const employeeSchema = z.object({
    name: z.string().min(1, "Jméno je povinné"),
    email: z.string().email("Neplatný email").optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    hourly_rate: z.coerce.number().min(0, "Sazba musí být kladná").optional(),

    // User account fields
    createUserAccount: z.boolean().default(false),
    loginEmail: z.string().email("Neplatný email").optional().or(z.literal("")),
    password: z.string().min(6, "Heslo musí mít alespoň 6 znaků").optional().or(z.literal("")),
}).refine((data) => {
    if (data.createUserAccount) {
        return !!data.loginEmail && !!data.password;
    }
    return true;
}, {
    message: "Email a heslo jsou povinné pro vytvoření účtu",
    path: ["loginEmail"], // Attach error to loginEmail
});

export type EmployeeFormValues = z.infer<typeof employeeSchema>;
