/**
 * MobileUploader Component
 * Ported from app2/src/pages/MobileUploader.tsx
 * Adapted for embedded use in ProjectDetail page with real Supabase integration
 * References: research/04_problems/P04_PHOTO_DOCUMENTATION.md (lines 283-421)
 */

import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { useUploadPhoto } from '@/hooks/useProjectPhotos';
import { useToast } from '@/hooks/use-toast';

interface MobileUploaderProps {
  projectId: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export function MobileUploader({ projectId }: MobileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const uploadPhoto = useUploadPhoto();
  const { toast } = useToast();

  // Cleanup blob URL on unmount or file change
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const validateFile = (file: File): boolean => {
    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast({
        title: 'Nepodporovaný formát',
        description: 'Povolené formáty: JPEG, PNG, WebP, HEIC',
        variant: 'destructive',
      });
      return false;
    }

    // Check file size
    if (file.size > MAX_SIZE_BYTES) {
      toast({
        title: 'Soubor je příliš velký',
        description: 'Maximální velikost je 10 MB',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = (file: File | null) => {
    // Cleanup previous preview
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    if (!file) {
      setSelectedFile(null);
      setPreview(null);
      return;
    }

    if (!validateFile(file)) {
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleGalleryClick = () => {
    galleryInputRef.current?.click();
  };

  const handleClearPreview = () => {
    handleFileSelect(null);
    setNote('');
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    uploadPhoto.mutate(
      {
        file: selectedFile,
        projectId,
        metadata: { note: note.trim() || undefined },
      },
      {
        onSuccess: () => {
          // Clear form after successful upload
          handleClearPreview();
        },
      }
    );
  };

  // Empty state - show capture/select buttons
  if (!selectedFile || !preview) {
    return (
      <div className="space-y-3">
        {/* Camera input (hidden) */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
        />

        {/* Gallery input (hidden) */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
        />

        {/* Camera button */}
        <Button
          onClick={handleCameraClick}
          className="w-full h-11 text-base"
          size="lg"
          variant="default"
        >
          <Camera className="mr-2 h-5 w-5" />
          Vyfotit
        </Button>

        {/* Gallery button */}
        <Button
          onClick={handleGalleryClick}
          className="w-full h-11 text-base"
          size="lg"
          variant="outline"
        >
          <Upload className="mr-2 h-5 w-5" />
          Vybrat z galerie
        </Button>
      </div>
    );
  }

  // Preview state - show image, note input, and upload button
  return (
    <div className="space-y-3">
      {/* Preview image */}
      <div className="relative rounded-lg overflow-hidden bg-muted">
        <img
          src={preview}
          alt="Náhled fotky"
          className="w-full h-auto max-h-[400px] object-cover"
        />

        {/* Close button */}
        <Button
          onClick={handleClearPreview}
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 h-11 w-11 md:h-10 md:w-10"
          disabled={uploadPhoto.isPending}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Note input */}
      <Textarea
        placeholder="Poznámka k fotce (volitelné)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        disabled={uploadPhoto.isPending}
        className="resize-none text-base md:text-sm min-h-[100px]"
      />

      {/* Upload button */}
      <Button
        onClick={handleUpload}
        className="w-full h-11 text-base"
        size="lg"
        disabled={uploadPhoto.isPending}
      >
        {uploadPhoto.isPending ? (
          <>Nahrávám...</>
        ) : (
          <>
            <Upload className="mr-2 h-5 w-5" />
            Nahrát fotku
          </>
        )}
      </Button>
    </div>
  );
}
