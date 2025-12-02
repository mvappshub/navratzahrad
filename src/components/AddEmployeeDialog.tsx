import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { employeeSchema, EmployeeFormValues } from "@/schemas/employee";
import { Field } from "@/components/forms/Field";
import { useCreateEmployee } from "@/hooks/useEmployees";

interface AddEmployeeDialogProps {
    onEmployeeAdded: () => void;
}

export function AddEmployeeDialog({ onEmployeeAdded }: AddEmployeeDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const createEmployee = useCreateEmployee();

    const form = useForm<EmployeeFormValues>({
        resolver: zodResolver(employeeSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            hourly_rate: 0,
            createUserAccount: false,
            loginEmail: "",
            password: "",
        },
    });

    const createUserAccount = form.watch("createUserAccount");

    const onSubmit = async (data: EmployeeFormValues) => {
        setLoading(true);

        try {
            let userId = null;

            if (data.createUserAccount && data.loginEmail && data.password) {
                // Call Edge Function to create user
                const { data: userData, error: userError } = await supabase.functions.invoke('create-employee-user', {
                    body: {
                        email: data.loginEmail,
                        password: data.password,
                        employeeName: data.name,
                    },
                });

                if (userError) throw new Error(userError.message || "Chyba při vytváření uživatele");
                if (!userData?.user_id) throw new Error("Nepodařilo se získat ID uživatele");

                userId = userData.user_id;
            }

            // Create employee record
            await createEmployee.mutateAsync({
                name: data.name,
                email: data.email || null,
                phone: data.phone || null,
                hourly_rate: data.hourly_rate ?? null,
                user_id: userId,
                is_active: true,
            });

            setOpen(false);
            form.reset();
            onEmployeeAdded();
        } catch (error) {
            console.error("Error adding employee:", error);
            toast({
                title: "Chyba",
                description: error instanceof Error ? error.message : "Nepodařilo se vytvořit zaměstnance",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) {
                    form.reset();
                }
            }}
        >
            <DialogTrigger asChild>
                <Button className="flex items-center gap-2 h-11 md:h-8 text-sm md:text-xs px-4 md:px-3">
                    <Plus className="h-3 w-3" />
                    Nový zaměstnanec
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px] p-6 md:p-4 max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-sm">Přidat nového zaměstnance</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:gap-3 py-6 md:py-4">
                        <Field
                            control={form.control}
                            name="name"
                            label="Jméno"
                            renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
                        />

                        <Field
                            control={form.control}
                            name="email"
                            label="Email (kontakt)"
                            renderInput={(field) => (
                                <Input type="email" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
                            )}
                        />

                        <Field
                            control={form.control}
                            name="phone"
                            label="Telefon"
                            renderInput={(field) => <Input {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />}
                        />

                        <Field
                            control={form.control}
                            name="hourly_rate"
                            label="Hodinová sazba (Kč)"
                            renderInput={(field) => (
                                <Input type="number" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
                            )}
                        />

                        <div className="border-t pt-4 mt-2">
                            <FormField
                                control={form.control}
                                name="createUserAccount"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                disabled={loading}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>
                                                Vytvořit uživatelský účet
                                            </FormLabel>
                                            <p className="text-sm text-muted-foreground">
                                                Umožní zaměstnanci přihlášení do aplikace.
                                            </p>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        </div>

                        {createUserAccount && (
                            <div className="grid gap-4 md:gap-3 pl-4 border-l-2 border-primary/20">
                                <Field
                                    control={form.control}
                                    name="loginEmail"
                                    label="Přihlašovací email"
                                    renderInput={(field) => (
                                        <Input type="email" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
                                    )}
                                />

                                <Field
                                    control={form.control}
                                    name="password"
                                    label="Heslo"
                                    renderInput={(field) => (
                                        <Input type="password" {...field} className="h-11 md:h-8 text-base md:text-xs" disabled={loading} />
                                    )}
                                />
                            </div>
                        )}

                        <Button type="submit" disabled={loading} className="h-11 md:h-8 text-base md:text-xs mt-2">
                            {loading ? "Vytváření..." : "Vytvořit zaměstnance"}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
