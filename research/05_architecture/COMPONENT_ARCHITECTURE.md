# Component Architecture

## Přehled

Tento dokument definuje strukturu složek a komponent pro sjednocenou aplikaci.

**Principy**:

- Feature-based organization
- Shared components reusable
- Atomic design (atoms, molecules, organisms)
- TypeScript strict mode

---

## Folder Structure

```
src/
├── components/           # Shared components
│   ├── ui/              # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── layout/          # Layout components
│   │   ├── MainLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Header.tsx
│   ├── forms/           # Reusable form components
│   │   ├── CustomerForm.tsx
│   │   ├── ProjectForm.tsx
│   │   └── ServiceForm.tsx
│   └── shared/          # Other shared components
│       ├── PhotoGallery.tsx
│       ├── MobileUploader.tsx
│       └── AIAssistant.tsx
│
├── features/            # Feature modules
│   ├── customers/
│   │   ├── components/
│   │   │   ├── CustomerCard.tsx
│   │   │   ├── CustomerDetail.tsx
│   │   │   └── CustomerDialog.tsx
│   │   ├── hooks/
│   │   │   └── useCustomers.ts
│   │   └── types.ts
│   │
│   ├── projects/
│   │   ├── components/
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectDetail.tsx
│   │   │   ├── ProjectDialog.tsx
│   │   │   └── ProjectHeader.tsx (Cockpit)
│   │   ├── hooks/
│   │   │   └── useProjects.ts
│   │   └── types.ts
│   │
│   ├── photos/
│   │   ├── components/
│   │   │   ├── PhotoGallery.tsx
│   │   │   └── MobileUploader.tsx
│   │   ├── hooks/
│   │   │   └── usePhotos.ts
│   │   └── lib/
│   │       └── exif.ts
│   │
│   ├── employees/
│   │   └── ...
│   │
│   └── ai/
│       ├── components/
│       │   └── AIAssistant.tsx
│       ├── hooks/
│       │   └── useAI.ts
│       └── types.ts
│
├── lib/                 # Utilities
│   ├── supabase.ts
│   ├── utils.ts
│   └── exif.ts
│
├── hooks/               # Global hooks
│   ├── useAuth.ts
│   └── useToast.ts
│
├── pages/               # Route pages
│   ├── Dashboard.tsx
│   ├── Customers.tsx
│   ├── Projects.tsx
│   ├── ProjectDetail.tsx
│   └── ...
│
├── schemas/             # Zod schemas
│   ├── customer.ts
│   ├── project.ts
│   └── ...
│
└── types/               # Global types
    └── database.ts      # Supabase generated types
```

---

## Key Components

### MainLayout (from App2)

```typescript
// src/components/layout/MainLayout.tsx
export function MainLayout() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

### Sidebar (from App2)

```typescript
// src/components/layout/Sidebar.tsx
const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Projekty', href: '/projects', icon: Briefcase },
  { name: 'Zákazníci', href: '/customers', icon: Users },
  { name: 'Zaměstnanci', href: '/employees', icon: UserCog },
  { name: 'Kalendář', href: '/calendar', icon: Calendar },
];

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card">
      <div className="p-6">
        <h1 className="text-2xl font-bold">GreenKeep</h1>
      </div>
      <nav className="space-y-1 px-3">
        {navigation.map((item) => (
          <NavLink key={item.name} to={item.href} className={navLinkClass}>
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
```

### ProjectHeader - Cockpit (from App3)

```typescript
// src/features/projects/components/ProjectHeader.tsx
export function ProjectHeader({ project }: { project: Project }) {
  const [isEditing, setIsEditing] = useState(false);
  const updateProject = useUpdateProject();
  
  return (
    <div className="bg-card border rounded-lg p-6">
      <div className="grid grid-cols-3 gap-4">
        {/* Inline editable fields */}
        <EditableField
          label="Zákazník"
          value={project.customer.name}
          onSave={(value) => updateProject.mutate({ id: project.id, updates: { customer_name: value } })}
        />
        
        {/* Total price with VAT */}
        <div>
          <Label>Celková cena</Label>
          <div className="text-2xl font-bold">
            {formatCurrency(project.total_amount * 1.21)}
          </div>
          <div className="text-sm text-muted-foreground">
            bez DPH: {formatCurrency(project.total_amount)}
          </div>
        </div>
      </div>
    </div>
  );
}
```

### MobileUploader (from App2)

```typescript
// src/features/photos/components/MobileUploader.tsx
export function MobileUploader({ projectId }: { projectId: string }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const uploadPhoto = useUploadPhoto();
  
  // ... (viz P-04)
}
```

---

## Shared Components

### CustomerForm

```typescript
// src/components/forms/CustomerForm.tsx
const customerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
});

export function CustomerForm({ customer, onSuccess }: CustomerFormProps) {
  const form = useForm<z.infer<typeof customerSchema>>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer || {}
  });
  
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  
  const onSubmit = (data: z.infer<typeof customerSchema>) => {
    if (customer) {
      updateCustomer.mutate({ id: customer.id, updates: data });
    } else {
      createCustomer.mutate(data);
    }
    onSuccess?.();
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField name="name" label="Jméno" />
        <FormField name="email" label="Email" />
        <FormField name="phone" label="Telefon" />
        <FormField name="company" label="Firma" />
        <Button type="submit">Uložit</Button>
      </form>
    </Form>
  );
}
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Struktura** | Feature-based |
| **Shared components** | ~15 |
| **Feature modules** | 6 (customers, projects, photos, employees, ai, calendar) |
| **Pages** | ~10 |
| **Forms** | Zod + React Hook Form |
| **UI library** | shadcn/ui |
