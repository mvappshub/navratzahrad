import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Field } from "@/components/forms/Field";
import { useEmployee, useUpdateEmployee } from "@/hooks/useEmployees";
import { Loader2 } from "lucide-react";

const editEmployeeSchema = z.object({
    name: z.string().min(1, "Jméno je povinné"),
    email: z.string().email("Neplatný email").optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    hourly_rate: z.coerce.number().min(0, "Sazba musí být kladná").optional(),
});

type EditEmployeeFormValues = z.infer<typeof editEmployeeSchema>;

interface EditEmployeeDialogProps {
    employeeId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function EditEmployeeDialog({ employeeId, open, onOpenChange }: EditEmployeeDialogProps) {
    const { toast } = useToast();
    const updateEmployee = useUpdateEmployee();
    const { data: employee, isLoading } = useEmployee(employeeId || "");

    const form = useForm<EditEmployeeFormValues>({
        resolver: zodResolver(editEmployeeSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            hourly_rate: 0,
        },
    });

    useEffect(() => {
        if (employee) {
            form.reset({
                name: employee.name,
                email: employee.email || "",
                phone: employee.phone || "",
                hourly_rate: employee.hourly_rate || 0,
            });
        }
    }, [employee, form]);

    const onSubmit = async (data: EditEmployeeFormValues) => {
        if (!employeeId) return;

        try {
            await updateEmployee.mutateAsync({
                id: employeeId,
                updates: {
                    name: data.name,
                    email: data.email || null,
                    phone: data.phone || null,
                    hourly_rate: data.hourly_rate ?? null,
                },
            });
            onOpenChange(false);
        } catch (error) {
            console.error("Error updating employee:", error);
            toast({
                title: "Chyba",
                description: "Nepodařilo se aktualizovat zaměstnance",
                variant: "destructive",
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] p-6 md:p-4">
                <DialogHeader>
                    <DialogTitle className="text-sm">Upravit zaměstnance</DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:gap-3 py-6 md:py-4">
                            <Field
                                control={form.control}
                                name="name"
                                label="Jméno"
                                renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />}
                            />

                            <Field
                                control={form.control}
                                name="email"
                                label="Email (kontakt)"
                                renderInput={(field) => (
                                    <Input type="email" {...field} className="h-11 md:h-8 text-base md:text-xs" />
                                )}
                            />

                            <Field
                                control={form.control}
                                name="phone"
                                label="Telefon"
                                renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" />}
                            />

                            <Field
                                control={form.control}
                                name="hourly_rate"
                                label="Hodinová sazba (Kč)"
                                renderInput={(field) => (
                                    <Input type="number" {...field} className="h-11 md:h-8 text-base md:text-xs" />
                                )}
                            />

                            {employee?.user_id ? (
                                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                                    <span className="font-medium">Propojený uživatelský účet:</span>
                                    <br />
                                    ID: {employee.user_id}
                                    <br />
                                    <span className="text-xs">Účet nelze zde upravit. Pro správu účtu použijte Admin panel.</span>
                                </div>
                            ) : (
                                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                                    Bez propojeného uživatelského účtu.
                                </div>
                            )}

                            <Button type="submit" disabled={updateEmployee.isPending} className="h-11 md:h-8 text-base md:text-xs mt-2">
                                {updateEmployee.isPending ? "Ukládání..." : "Uložit změny"}
                            </Button>
                        </form>
                    </Form>
                )}
            </DialogContent>
        </Dialog>
    );
}
