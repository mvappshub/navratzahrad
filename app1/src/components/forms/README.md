# Form Pattern (Zod + React Hook Form)

This app standardizes all dialogs and forms on the same pattern used in `ServiceFormDialog` and `QuoteFormDialog`.

## Workflow
- Define a Zod schema in `src/schemas/` for the entity (validation + types via `z.infer`).
- Initialize the form with `useForm({ resolver: zodResolver(schema), defaultValues })`.
- Use shadcn/ui form primitives to wire validation:

```tsx
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="name"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Název</FormLabel>
          <FormControl>
            <Input {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  </form>
</Form>
```

## Best Practices
- Always use `zodResolver` with the matching schema.
- Provide `defaultValues` for every field; reset with `form.reset()` after success.
- Keep async submits guarded with a loading state to prevent double submit.
- Surface errors via `<FormMessage>`; messages should be in Czech.
- Map optional string fields to `null` before sending to Supabase.

## Common Components
- `Form` – context provider around the form.
- `FormField` – connects a field name to validation and UI.
- `FormItem`, `FormLabel`, `FormControl`, `FormMessage` – structure and messaging.
- Works with inputs, selects, date pickers, textareas, and number inputs (use `z.coerce` where needed).
- `Field` helper (`src/components/forms/Field.tsx`) wraps `FormField`/`FormItem`/`FormControl`/`FormMessage` with consistent sizing (`h-8`, `text-xs`); pass `name`, `label`, and a `renderInput` render prop.

## Validation Examples
- Required string: `z.string().min(1, "…")`
- Email: `z.string().email("Neplatný e-mail")`
- UUID: `z.string().uuid("Vyberte platného zákazníka")`
- Dates: use `superRefine` for range checks (`end_date` after `start_date`)
- Numbers: `z.coerce.number().min(0, "Cena musí být kladná")`

Use this as the reference when creating or refactoring forms so all dialogs behave consistently.
