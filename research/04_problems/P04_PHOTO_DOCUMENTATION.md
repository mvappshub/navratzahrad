# P-04: Fotodokumentace

## 1. Popis problému

**Co je problém?**
App1 nemá žádnou fotodokumentaci, zatímco App2 má komplexní řešení s MobileUploader komponentou, EXIF daty a GPS.

**Proč je to problém?**

- Fotodokumentace je klíčová funkce pro zahradnické/stavební firmy
- Nutné pro evidenci průběhu prací
- Důležité pro komunikaci se zákazníkem
- Právní ochrana (důkaz provedených prací)

**Jaký je dopad?**

- **Vysoký**: Bez fotek je aplikace nepoužitelná v terénu
- **Priorita**: P1 (Kritická) - must-have pro MVP

---

## 2. Současný stav

### Jak to řeší App1?

- ❌ **Žádná implementace**
- Supabase Storage je připraveno, ale nepoužito
- Chybí tabulka pro metadata fotek

### Jak to řeší App2?

- ✅ **Komplexní řešení**
- **Komponenty**:
  - `MobileUploader` - Dedikované mobilní UI pro focení
  - `PhotoGallery` - Grid zobrazení s lightbox
  - `ProjectDetail` - Integrace galerie do detailu projektu
- **Funkce**:
  - Nahrávání z kamery (mobilní zařízení)
  - Nahrávání z galerie
  - EXIF data extraction (datum, GPS)
  - Thumbnail preview
  - Poznámky k fotkám
  - Filtrování podle data
- **Data**: Mock data (není perzistentní)

### Jak to řeší App3?

- 🟡 **Základní galerie**
- Lightbox pro zobrazení
- Poznámky k fotkám
- Žádný upload (hardcodovaná data)

---

## 3. Analýza App2 MobileUploader

### Workflow

```
1. Výběr projektu (dropdown)
2. Otevření kamery (nebo výběr z galerie)
3. Náhled fotky
4. Přidání poznámky (volitelné)
5. Upload
6. Potvrzení
```

### Klíčové funkce

```typescript
// Simulace kamery (v reálu by použilo <input type="file" capture="camera">)
const handleCapture = () => {
  // Otevřít kameru
  // Zachytit fotku
  // Extrahovat EXIF data
  // Získat GPS souřadnice
};

// Upload do storage
const handleUpload = async (file: File, projectId: string, note: string) => {
  // 1. Upload do Supabase Storage
  // 2. Extrahovat EXIF data
  // 3. Uložit metadata do DB
  // 4. Generovat thumbnail
};
```

---

## 4. Možná řešení

### Řešení A: Kompletní integrace App2 MobileUploader

**Popis**: Portovat celou MobileUploader komponentu do App1 + napojit na Supabase

**Implementace**:

1. Vytvořit tabulku `project_photos` (viz P-02)
2. Nakonfigurovat Supabase Storage bucket
3. Portovat `MobileUploader` komponentu
4. Implementovat EXIF extraction
5. Implementovat thumbnail generování
6. Vytvořit `PhotoGallery` komponentu

**Pros**:

- ✅ Plná funkcionalita App2
- ✅ Osvědčený UX
- ✅ Mobilní-first přístup
- ✅ GPS tracking

**Cons**:

- ❌ Vyšší náročnost (komplexní komponenta)
- ❌ Nutné řešit EXIF parsing
- ❌ Nutné řešit thumbnail generování

**Náročnost**: 14 hodin

- 2h: Supabase Storage setup + RLS policies
- 3h: Port MobileUploader komponenty
- 3h: EXIF extraction implementace
- 2h: Thumbnail generování (Supabase transformace)
- 2h: PhotoGallery komponenta
- 2h: Testování

---

### Řešení B: Zjednodušená verze (bez EXIF)

**Popis**: Základní upload bez EXIF dat a GPS

**Pros**:

- ✅ Rychlejší implementace
- ✅ Jednodušší

**Cons**:

- ❌ Ztráta klíčových funkcí (GPS, datum z EXIF)
- ❌ Horší UX

**Náročnost**: 8 hodin

**Doporučení**: ❌ **Nedoporučujeme** - GPS a EXIF jsou důležité

---

### Řešení C: Postupná implementace

**Popis**: MVP (upload + galerie), pak EXIF a GPS

**Fáze 1 (MVP)**: 8h

- Upload fotek
- Základní galerie
- Poznámky

**Fáze 2**: 6h

- EXIF extraction
- GPS tracking
- Thumbnail generování

**Pros**:

- ✅ Rychlejší time-to-market
- ✅ Iterativní přístup

**Cons**:

- ❌ Neúplná funkčnost v MVP

**Náročnost**: 14 hodin celkem (stejné jako A)

---

## 5. Doporučené řešení

**Volba**: **Řešení A - Kompletní integrace**

**Důvody**:

1. **Klíčová funkce**: Fotodokumentace je must-have
2. **GPS je kritické**: Důležité pro terénní práce
3. **EXIF data**: Automatické datum/čas je lepší než manuální zadávání
4. **Osvědčené řešení**: App2 má již hotové UX

---

## 6. Implementační plán

### Krok 1: Supabase Storage setup (2h)

```sql
-- Vytvořit bucket pro fotky
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-photos', 'project-photos', true);

-- RLS policies pro bucket
CREATE POLICY "Photos are publicly accessible"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'project-photos');

CREATE POLICY "Authenticated users can upload photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'project-photos');

CREATE POLICY "Users can delete their own photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'project-photos' AND owner = auth.uid());
```

**Struktura cest**:

```
project-photos/
  {project_id}/
    {timestamp}_{random}.jpg
    thumbnails/
      {timestamp}_{random}_thumb.jpg
```

### Krok 2: Tabulka project_photos (již v P-02)

```sql
CREATE TABLE project_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  thumbnail_path TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  taken_at_device TIMESTAMPTZ, -- Z EXIF
  taken_at_server TIMESTAMPTZ DEFAULT now(),
  gps_latitude DECIMAL(10,8),
  gps_longitude DECIMAL(11,8),
  note TEXT,
  file_size_bytes INTEGER,
  mime_type TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Krok 3: EXIF Extraction (3h)

```typescript
// src/lib/exif.ts
import ExifReader from 'exifreader';

export interface PhotoMetadata {
  takenAt?: Date;
  gpsLatitude?: number;
  gpsLongitude?: number;
  cameraMake?: string;
  cameraModel?: string;
}

export async function extractExifData(file: File): Promise<PhotoMetadata> {
  try {
    const tags = await ExifReader.load(file);
    
    return {
      takenAt: tags.DateTime?.description 
        ? new Date(tags.DateTime.description) 
        : undefined,
      gpsLatitude: tags.GPSLatitude?.description,
      gpsLongitude: tags.GPSLongitude?.description,
      cameraMake: tags.Make?.description,
      cameraModel: tags.Model?.description,
    };
  } catch (error) {
    console.warn('Failed to extract EXIF data:', error);
    return {};
  }
}
```

### Krok 4: MobileUploader komponenta (3h)

```typescript
// src/components/MobileUploader.tsx
import { useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { extractExifData } from '@/lib/exif';
import { supabase } from '@/integrations/supabase/client';

export function MobileUploader({ projectId }: { projectId: string }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // 1. Extract EXIF data
      const metadata = await extractExifData(selectedFile);

      // 2. Upload to Supabase Storage
      const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const storagePath = `${projectId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-photos')
        .upload(storagePath, selectedFile, {
          contentType: selectedFile.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      // 3. Save metadata to DB
      const { error: dbError } = await supabase
        .from('project_photos')
        .insert({
          project_id: projectId,
          storage_path: storagePath,
          taken_at_device: metadata.takenAt,
          gps_latitude: metadata.gpsLatitude,
          gps_longitude: metadata.gpsLongitude,
          note: note || null,
          file_size_bytes: selectedFile.size,
          mime_type: selectedFile.type
        });

      if (dbError) throw dbError;

      toast({ title: 'Fotka nahrána' });
      setSelectedFile(null);
      setPreview(null);
      setNote('');
    } catch (error) {
      toast({ title: 'Chyba při nahrávání', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {!preview ? (
        <div className="space-y-2">
          <input
            type="file"
            accept="image/*"
            capture="environment" // Otevře kameru na mobilu
            onChange={handleFileSelect}
            className="hidden"
            id="camera-input"
          />
          <label htmlFor="camera-input">
            <Button className="w-full" size="lg">
              <Camera className="mr-2" />
              Vyfotit
            </Button>
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="gallery-input"
          />
          <label htmlFor="gallery-input">
            <Button variant="outline" className="w-full" size="lg">
              <Upload className="mr-2" />
              Vybrat z galerie
            </Button>
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <img src={preview} alt="Preview" className="w-full rounded-lg" />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={() => {
                setSelectedFile(null);
                setPreview(null);
              }}
            >
              <X />
            </Button>
          </div>

          <Textarea
            placeholder="Poznámka k fotce (volitelné)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <Button
            className="w-full"
            size="lg"
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? 'Nahrávám...' : 'Nahrát fotku'}
          </Button>
        </div>
      )}
    </div>
  );
}
```

### Krok 5: PhotoGallery komponenta (2h)

```typescript
// src/components/PhotoGallery.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

export function PhotoGallery({ projectId }: { projectId: string }) {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const { data: photos, isLoading } = useQuery({
    queryKey: ['project_photos', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('taken_at_server', { ascending: false });

      if (error) throw error;

      // Get public URLs
      return data.map(photo => ({
        ...photo,
        url: supabase.storage.from('project-photos').getPublicUrl(photo.storage_path).data.publicUrl
      }));
    }
  });

  if (isLoading) return <div>Načítám fotky...</div>;
  if (!photos?.length) return <div>Žádné fotky</div>;

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="aspect-square cursor-pointer overflow-hidden rounded-lg"
            onClick={() => setLightboxIndex(index)}
          >
            <img
              src={photo.url}
              alt={photo.note || 'Fotka projektu'}
              className="h-full w-full object-cover hover:scale-110 transition-transform"
            />
          </div>
        ))}
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={photos.map(p => ({ src: p.url, description: p.note }))}
      />
    </>
  );
}
```

### Krok 6: Thumbnail generování (2h)

**Možnost A: Supabase Image Transformation**

```typescript
// Automatické thumbnaily přes Supabase
const thumbnailUrl = supabase.storage
  .from('project-photos')
  .getPublicUrl(photo.storage_path, {
    transform: {
      width: 300,
      height: 300,
      resize: 'cover'
    }
  }).data.publicUrl;
```

**Možnost B: Edge Function pro generování**

```typescript
// supabase/functions/generate-thumbnail/index.ts
// Generovat thumbnail při uploadu a uložit samostatně
```

### Krok 7: Testování (2h)

**Test cases**:

1. ✅ Nahrát fotku z kamery (mobil)
2. ✅ Nahrát fotku z galerie
3. ✅ Ověřit EXIF data (datum, GPS)
4. ✅ Přidat poznámku
5. ✅ Zobrazit galerii
6. ✅ Lightbox funguje
7. ✅ Smazat fotku
8. ✅ Filtrovat podle data

---

## 7. Závislosti

**Závisí na**:

- P-01 (Terminology) - používá `projects` tabulku
- P-02 (Data Migration) - potřebuje `project_photos` tabulku

**Blokuje**:

- Žádné (fotodokumentace je samostatná funkce)

---

## 8. Bezpečnost

### RLS Policies

```sql
-- Pouze autentizovaní uživatelé mohou nahrávat
CREATE POLICY "Authenticated users can upload"
ON project_photos FOR INSERT
TO authenticated
WITH CHECK (true);

-- Všichni mohou číst (pro sdílení se zákazníky)
CREATE POLICY "Photos are viewable by all"
ON project_photos FOR SELECT
TO public
USING (true);

-- Pouze uploader může smazat
CREATE POLICY "Users can delete their photos"
ON project_photos FOR DELETE
TO authenticated
USING (uploaded_by = auth.uid());
```

### File Validation

```typescript
// Validace typu souboru
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function validateFile(file: File): boolean {
  if (!ALLOWED_TYPES.includes(file.type)) {
    toast({ title: 'Neplatný formát', variant: 'destructive' });
    return false;
  }
  if (file.size > MAX_FILE_SIZE) {
    toast({ title: 'Soubor je příliš velký', variant: 'destructive' });
    return false;
  }
  return true;
}
```

---

## 9. Budoucí rozšíření

### Automatické kategorizace (AI)

```typescript
// Použít Gemini Vision API pro popis fotky
const description = await analyzePhoto(file);
```

### Offline support

```typescript
// Uložit fotky lokálně, synchronizovat později
const offlinePhotos = await localforage.getItem('pending-photos');
```

### Komprese před uploadem

```typescript
// Komprimovat fotky pro úsporu místa
import imageCompression from 'browser-image-compression';
const compressed = await imageCompression(file, { maxSizeMB: 1 });
```

---

## Shrnutí

| Aspekt | Hodnota |
|--------|---------|
| **Doporučené řešení** | Kompletní integrace App2 |
| **Náročnost** | 14 hodin |
| **Priorita** | P1 (Kritická) |
| **Riziko** | Nízké (osvědčené řešení) |
| **Dopad** | Vysoký (klíčová funkce) |
| **Závislosti** | P-01, P-02 |
| **Komponenty** | MobileUploader, PhotoGallery |
| **Funkce** | Upload, EXIF, GPS, Lightbox |
