# API Design & React Query Hooks

## Přehled

Tento dokument definuje API strukturu pro sjednocenou aplikaci pomocí React Query hooks.

**Tech stack**:

- Supabase Client (data fetching)
- React Query (caching, state management)
- TypeScript (type safety)

---

## Naming Convention

```typescript
// Query hooks (read)
useCustomers()          // List
useCustomer(id)         // Detail
useProjectPhotos(id)    // Related data

// Mutation hooks (write)
useCreateCustomer()
useUpdateCustomer()
useDeleteCustomer()
```

---

## Core Hooks

### Customers

```typescript
// src/hooks/useCustomers.ts
export function useCustomers() {
  return useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('name');
      if (error) throw error;
      return data;
    }
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['customers', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select(`
          *,
          addresses:customer_addresses(*),
          projects:projects(id, name, status)
        `)
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (customer: InsertCustomer) => {
      const { data, error } = await supabase
        .from('customers')
        .insert(customer)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({ title: 'Zákazník vytvořen' });
    }
  });
}
```

### Projects

```typescript
// src/hooks/useProjects.ts
export function useProjects(filters?: ProjectFilters) {
  return useQuery({
    queryKey: ['projects', filters],
    queryFn: async () => {
      let query = supabase
        .from('projects')
        .select(`
          *,
          customer:customers(id, name),
          site_address:customer_addresses(street, city)
        `);
      
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.customerId) {
        query = query.eq('customer_id', filters.customerId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          customer:customers(*),
          site_address:customer_addresses(*),
          services:project_services(*, service:services(*)),
          photos:project_photos(*),
          work_logs:work_logs(*, employee:employees(name)),
          assignments:project_assignments(*, employee:employees(*))
        `)
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });
}
```

### Photos

```typescript
// src/hooks/useProjectPhotos.ts
export function useProjectPhotos(projectId: string) {
  return useQuery({
    queryKey: ['project_photos', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('taken_at_server', { ascending: false });
      
      if (error) throw error;
      
      // Add public URLs
      return data.map(photo => ({
        ...photo,
        url: supabase.storage.from('project-photos').getPublicUrl(photo.storage_path).data.publicUrl
      }));
    },
    enabled: !!projectId
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ file, projectId, metadata }: UploadPhotoParams) => {
      // 1. Extract EXIF
      const exifData = await extractExifData(file);
      
      // 2. Upload to storage
      const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const storagePath = `${projectId}/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('project-photos')
        .upload(storagePath, file);
      
      if (uploadError) throw uploadError;
      
      // 3. Save metadata
      const { data, error } = await supabase
        .from('project_photos')
        .insert({
          project_id: projectId,
          storage_path: storagePath,
          taken_at_device: exifData.takenAt,
          gps_latitude: exifData.gpsLatitude,
          gps_longitude: exifData.gpsLongitude,
          note: metadata.note,
          file_size_bytes: file.size,
          mime_type: file.type
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['project_photos', variables.projectId] });
      toast({ title: 'Fotka nahrána' });
    }
  });
}
```

---

## Optimistic Updates

```typescript
export function useUpdateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: UpdateProjectParams) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onMutate: async ({ id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['projects', id] });
      
      // Snapshot previous value
      const previous = queryClient.getQueryData(['projects', id]);
      
      // Optimistically update
      queryClient.setQueryData(['projects', id], (old: any) => ({
        ...old,
        ...updates
      }));
      
      return { previous };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      queryClient.setQueryData(['projects', variables.id], context?.previous);
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] });
    }
  });
}
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Počet hooks** | ~30 |
| **Query hooks** | ~15 |
| **Mutation hooks** | ~15 |
| **Optimistic updates** | Ano (projekty, položky) |
| **Caching** | Automatické (React Query) |
