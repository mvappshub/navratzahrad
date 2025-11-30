/**
 * PhotoGallery Component
 * Displays project photos in responsive grid with lightbox viewer
 * References: research/04_problems/P04_PHOTO_DOCUMENTATION.md (lines 425-485)
 * References: research/05_architecture/API_DESIGN.md (lines 148-172)
 */

import { useState } from 'react';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import { ImageOff, Loader2, Trash2 } from 'lucide-react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

import { useProjectPhotos, useDeletePhoto } from '@/hooks/useProjectPhotos';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface PhotoGalleryProps {
  projectId: string;
}

export function PhotoGallery({ projectId }: PhotoGalleryProps) {
  const { data: photos, isLoading } = useProjectPhotos(projectId);
  const deletePhoto = useDeletePhoto();

  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<{
    id: string;
    storagePath: string;
  } | null>(null);

  const handleDeleteClick = (
    e: React.MouseEvent,
    id: string,
    storagePath: string
  ) => {
    e.stopPropagation(); // Prevent opening lightbox
    setPhotoToDelete({ id, storagePath });
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!photoToDelete) return;

    deletePhoto.mutate(
      {
        id: photoToDelete.id,
        projectId,
        storagePath: photoToDelete.storagePath,
      },
      {
        onSuccess: () => {
          setDeleteDialogOpen(false);
          setPhotoToDelete(null);
        },
      }
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Načítám fotky...</span>
      </div>
    );
  }

  // Empty state
  if (!photos || photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 md:p-6 text-center text-muted-foreground">
        <ImageOff className="h-12 w-12 mb-2" />
        <p className="text-sm">Žádné fotky</p>
      </div>
    );
  }

  // Filter out photos with failed URL generation
  const validPhotos = photos.filter((photo) => photo.url !== null);

  // Prepare lightbox slides (only valid photos)
  const slides = validPhotos.map((photo) => ({
    src: photo.url!,
    description: photo.note || undefined,
  }));

  // Prepare thumbnail URLs with Supabase Image Transformation
  const getThumbnailUrl = (url: string | null) => {
    // Guard against null/empty URLs
    if (!url) return '';
    // Append image transformation params for grid thumbnails
    return `${url}&width=300&height=300&resize=cover`;
  };

  return (
    <>
      {/* Photo Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-2">
        {validPhotos.map((photo, index) => (
          <div
            key={photo.id}
            className="relative aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer group min-h-touch min-w-touch"
            onClick={() => setLightboxIndex(index)}
          >
            {/* Photo Image */}
            <img
              src={getThumbnailUrl(photo.url)}
              alt={photo.note || 'Fotka projektu'}
              className="w-full h-full object-cover transition-transform group-hover:scale-110"
            />

            {/* Metadata Overlay (on hover) */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 text-white text-sm">
              {photo.note && (
                <p className="line-clamp-2 mb-1">{photo.note}</p>
              )}
              {photo.taken_at_device && (
                <p className="text-xs text-white/80">
                  {format(new Date(photo.taken_at_device), 'PPp', {
                    locale: cs,
                  })}
                </p>
              )}
            </div>

            {/* Delete Button */}
            <Button
              onClick={(e) =>
                handleDeleteClick(e, photo.id, photo.storage_path)
              }
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-9 w-9 md:h-8 md:w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Smazat fotku?</AlertDialogTitle>
            <AlertDialogDescription>
              Tato akce je nevratná. Fotka bude trvale odstraněna ze Storage i
              databáze.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletePhoto.isPending}>
              Zrušit
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deletePhoto.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePhoto.isPending ? 'Mažu...' : 'Smazat'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
