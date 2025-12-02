/**
 * React Query hooks for project_photos table and Supabase Storage
 * References: research/05_architecture/API_DESIGN.md (lines 148-217)
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { extractExifData } from "@/lib/exif";

type ProjectPhotoWithUrl = Tables<"project_photos"> & {
  url: string | null;
};

/**
 * Hook: useProjectPhotos
 * Fetches project photos with Storage URLs
 */
export function useProjectPhotos(projectId: string) {
  return useQuery({
    queryKey: ["project_photos", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_photos")
        .select("*")
        .eq("project_id", projectId)
        .order("taken_at_server", { ascending: false });

      if (error) throw error;

      // Handle null/empty data
      const rows = data ?? [];

      // Add signed URL property to each photo using Storage API
      // Private bucket requires signed URLs with expiration (1 hour)
      const photosWithUrls: ProjectPhotoWithUrl[] = await Promise.all(
        rows.map(async (photo) => {
          const { data: urlData, error: urlError } = await supabase.storage
            .from("project-photos")
            .createSignedUrl(photo.storage_path, 3600); // 1 hour expiry

          if (urlError) {
            console.error(`Failed to create signed URL for ${photo.storage_path}:`, urlError);
            // Return null URL if signed URL creation fails
            return { ...photo, url: null };
          }

          return {
            ...photo,
            url: urlData.signedUrl,
          };
        })
      );

      return photosWithUrls;
    },
    enabled: !!projectId,
  });
}

/**
 * Hook: useUploadPhoto
 * Uploads a photo to Storage and creates a database record
 */
export function useUploadPhoto() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      file,
      projectId,
      metadata,
    }: {
      file: File;
      projectId: string;
      metadata: { note?: string };
    }) => {
      // Step 1: Get current user ID for uploaded_by field
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error("User must be authenticated to upload photos");
      }

      // Step 2: EXIF extraction
      const exifData = await extractExifData(file);

      // Step 3: Upload to Storage
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(7);
      // Extract file extension with fallback to 'jpg' for files without extensions
      const fileExt = file.name.split(".").pop() || "jpg";
      const storagePath = `${projectId}/${timestamp}_${random}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("project-photos")
        .upload(storagePath, file);

      if (uploadError) throw uploadError;

      // Step 4: Create database record
      const photoData: TablesInsert<"project_photos"> = {
        project_id: projectId,
        storage_path: storagePath,
        uploaded_by: user.id,
        taken_at_device: exifData.takenAt?.toISOString() ?? null,
        gps_latitude: exifData.gpsLatitude ?? null,
        gps_longitude: exifData.gpsLongitude ?? null,
        note: metadata.note || null,
        file_size_bytes: file.size,
        mime_type: file.type,
      };

      const { data, error: dbError } = await supabase
        .from("project_photos")
        .insert(photoData)
        .select()
        .single();

      if (dbError) throw dbError;

      return data as Tables<"project_photos">;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project_photos", data.project_id] });
      toast({
        title: "Fotka nahrána",
        description: "Fotografie byla úspěšně nahrána.",
      });
    },
    onError: (error) => {
      console.error('Photo upload failed:', error);
      toast({
        title: "Nahrání fotky selhalo",
        description: error instanceof Error ? error.message : "Zkuste to prosím znovu.",
        variant: "destructive",
      });
    },
  });
}

/**
 * Hook: useDeletePhoto
 * Deletes a photo from database and Storage
 */
export function useDeletePhoto() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      projectId,
      storagePath,
    }: {
      id: string;
      projectId: string;
      storagePath: string;
    }) => {
      // Step 1: Delete from database
      const { error: dbError } = await supabase
        .from("project_photos")
        .delete()
        .eq("id", id);

      if (dbError) throw dbError;

      // Step 2: Delete from Storage
      const { error: storageError } = await supabase.storage
        .from("project-photos")
        .remove([storagePath]);

      if (storageError) throw storageError;
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project_photos", projectId] });
      toast({
        title: "Fotka smazána",
        description: "Fotografie byla úspěšně odstraněna.",
      });
    },
    onError: (error) => {
      console.error('Photo deletion failed:', error);
      toast({
        title: "Smazání fotky selhalo",
        description: error instanceof Error ? error.message : "Zkuste to prosím znovu.",
        variant: "destructive",
      });
    },
  });
}
