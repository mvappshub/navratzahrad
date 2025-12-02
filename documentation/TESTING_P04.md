# P-04 Photo Documentation Testing Checklist

References: research/04_problems/P04_PHOTO_DOCUMENTATION.md

## ✅ Stav implementace

**P-04 Photo Documentation je IMPLEMENTOVÁNO:**
- ✅ Tabulka `project_photos` existuje v databázi
- ✅ Storage bucket `project-photos` (status: vyžaduje ověření)
- ✅ RLS policies aktivní

Tyto testy lze spustit. Před testováním ověřte, že Storage bucket existuje v Supabase Dashboard.

---

## Prerequisites

- [ ] P-02 migrations applied (tables and Storage bucket exist)
- [ ] Storage bucket `project-photos` existuje (ověřte v Supabase Dashboard > Storage)
- [ ] User authenticated in app
- [ ] At least one test project exists
- [ ] Dependencies installed (`npm install` or `bun install`)
- [ ] Dev server running (`npm run dev`)

---

## Test Cases

### 1. EXIF Extraction

- [ ] Upload photo with EXIF data (from real camera)
- [ ] Verify `taken_at_device` populated in database (check Supabase Dashboard)
- [ ] Verify GPS coordinates populated if photo has location data
- [ ] Upload screenshot (no EXIF) → verify graceful handling (null values, no errors)
- [ ] Check browser console for EXIF parsing warnings/errors
- [ ] Verify EXIF extraction logs appear in console with `extractExifData` function

**Database Verification**:
```sql
SELECT
  id,
  taken_at_device,
  gps_latitude,
  gps_longitude,
  created_at
FROM project_photos
ORDER BY created_at DESC
LIMIT 10;
```

---

### 2. MobileUploader Component

- [ ] Navigate to ProjectDetail page
- [ ] Photo section visible with "Fotodokumentace" heading
- [ ] "Nahrát fotku" card displays MobileUploader component
- [ ] Click "Vyfotit" button → camera opens on mobile device (rear camera)
- [ ] Click "Vybrat z galerie" → file picker opens
- [ ] Select image → preview displays correctly (max height 400px)
- [ ] Preview shows image with rounded corners
- [ ] Add note text in textarea → verify input works
- [ ] Note textarea placeholder shows "Poznámka k fotce (volitelné)"
- [ ] Click X button on preview → returns to empty state (buttons visible)
- [ ] Click upload → loading state shows ("Nahrávám...")
- [ ] Upload completes → success toast appears ("Fotka nahrána")
- [ ] After upload → form clears (preview removed, note cleared)

**File Validation Tests**:
- [ ] Upload 15MB file → error toast shows ("Soubor je příliš velký")
- [ ] Upload .txt file → error toast shows ("Nepodporovaný formát")
- [ ] Upload .heic file → succeeds (HEIC is allowed)
- [ ] Upload .webp file → succeeds (WebP is allowed)

---

### 3. PhotoGallery Component

- [ ] Gallery section displays in right column (desktop) or below uploader (mobile)
- [ ] Empty state shows "Žádné fotky" with ImageOff icon when no photos
- [ ] Loading state shows spinner with "Načítám fotky..." while fetching
- [ ] Gallery displays all project photos in grid (3 columns desktop, 2 tablet, 1 mobile)
- [ ] Photos display as square thumbnails (aspect-square)
- [ ] Thumbnail URLs include Supabase transformation params (`width=300&height=300`)
- [ ] Hover over photo → scale animation works (scale-110)
- [ ] Hover over photo → metadata overlay appears (semi-transparent black)
- [ ] Overlay shows note text if exists
- [ ] Overlay shows formatted date if `taken_at_device` exists
- [ ] Delete button (trash icon) appears on hover in top-right corner
- [ ] Photo count displays in gallery heading (optional)

**Lightbox Tests**:
- [ ] Click photo → lightbox opens at correct index
- [ ] Lightbox displays fullscreen image (not thumbnail)
- [ ] Lightbox navigation: left/right arrow keys work
- [ ] Lightbox navigation: swipe gestures work (mobile)
- [ ] Lightbox shows photo note as description (if exists)
- [ ] Lightbox close: ESC key works
- [ ] Lightbox close: close button (X) works
- [ ] Lightbox close: click outside image works
- [ ] Lightbox: can navigate through all photos sequentially

**Delete Functionality**:
- [ ] Click delete button (trash icon) → confirmation dialog opens
- [ ] Dialog shows "Smazat fotku?" title
- [ ] Dialog shows warning about permanent deletion
- [ ] Click "Zrušit" → dialog closes, photo not deleted
- [ ] Click "Smazat" → photo deleted from database and Storage
- [ ] After delete → success toast appears ("Fotka smazána")
- [ ] After delete → gallery updates automatically (photo removed from grid)
- [ ] Delete button disabled during deletion (loading state)

---

### 4. Integration in ProjectDetail

- [ ] Photo section appears below services grid (in main content area)
- [ ] Photo section has proper spacing (mt-4)
- [ ] Section heading shows Camera icon + "Fotodokumentace" text
- [ ] Two-column layout on desktop (uploader left, gallery right)
- [ ] Stacked layout on mobile (uploader top, gallery bottom)
- [ ] Upload photo → gallery updates automatically (React Query invalidation)
- [ ] Page scrolling works correctly with photo section
- [ ] No layout shift or overlap with AIAssistant component
- [ ] Responsive breakpoint works (lg:grid-cols-2)

---

### 5. Storage & RLS Policies

- [ ] Authenticated user can upload photos (check network tab for 200 status)
- [ ] Authenticated user can view all photos (signed URLs generated)
- [ ] User can delete own photos (uploaded_by matches auth.uid())
- [ ] User cannot delete other users' photos (RLS policy blocks, error toast shows)
- [ ] Unauthenticated user cannot access photos (test in incognito window)
- [ ] Storage bucket named `project-photos` exists and is private
- [ ] RLS policies active on storage.objects table

**Supabase Dashboard Verification**:
1. Navigate to Storage > project-photos bucket
2. Verify files uploaded with correct path: `{projectId}/{timestamp}_{random}.{ext}`
3. Check RLS policies on storage.objects (SELECT, INSERT, DELETE policies)
4. Verify uploaded_by field populated in project_photos table

---

### 6. Performance

- [ ] Thumbnail URLs use Supabase Image Transformation (check URL params in Network tab)
- [ ] Gallery loads quickly with many photos (test with 20+ photos, <2s load time)
- [ ] Lightbox full-size images load on demand (not preloaded)
- [ ] Lightbox image loading shows placeholder or spinner
- [ ] Signed URLs work correctly (no 403 errors)
- [ ] Signed URLs refresh correctly after 1-hour expiry (test by waiting or adjusting expiry time)
- [ ] React Query caching works (second visit to page is instant)

**Network Tab Checks**:
- Thumbnail URL example: `https://...supabase.co/storage/v1/object/sign/project-photos/{path}?width=300&height=300&resize=cover`
- Full-size URL example: `https://...supabase.co/storage/v1/object/sign/project-photos/{path}?token=...`

---

### 7. Error Handling

- [ ] Network error during upload → error toast shows (test by going offline)
- [ ] Storage quota exceeded → error toast shows (simulate by filling storage)
- [ ] Invalid file type → validation error before upload (tested in section 2)
- [ ] Missing project ID → component handles gracefully (no crash)
- [ ] Corrupted image file → EXIF extraction fails gracefully (console warning, no crash)
- [ ] Supabase auth token expired → handles gracefully (re-authenticates or shows error)
- [ ] Upload fails mid-way → error toast shows, form returns to preview state
- [ ] Delete fails → error toast shows, photo remains in gallery

**Console Error Checks**:
- No unhandled promise rejections
- No React key warnings
- EXIF warnings logged but don't crash app

---

### 8. Mobile-Specific Tests (iOS + Android)

**iOS Safari**:
- [ ] Camera capture works (rear camera opens)
- [ ] File picker works (gallery opens)
- [ ] HEIC files upload successfully
- [ ] Touch gestures work in lightbox (swipe, pinch zoom)
- [ ] Responsive layout looks good on iPhone screens
- [ ] Upload progress visible on slow connections
- [ ] No safari-specific rendering issues

**Android Chrome**:
- [ ] Camera capture works (rear camera opens)
- [ ] File picker works (gallery opens)
- [ ] Touch gestures work in lightbox
- [ ] Responsive layout looks good on Android screens
- [ ] Upload progress visible on slow connections
- [ ] No chrome-specific rendering issues

**Edge Cases (Mobile)**:
- [ ] Low battery mode → upload still works
- [ ] Poor network connection → upload shows progress/timeout handling
- [ ] App backgrounded during upload → resumes or shows error on return
- [ ] Portrait/landscape orientation → layout adapts correctly

---

### 9. Database Verification (Supabase Dashboard)

Navigate to Database > Tables > project_photos:

- [ ] New records appear after upload
- [ ] `id` column has UUID
- [ ] `project_id` column references correct project
- [ ] `storage_path` column contains correct path format: `{projectId}/{timestamp}_{random}.{ext}`
- [ ] `uploaded_by` column has user UUID (not null)
- [ ] `taken_at_device` populated if EXIF has DateTime (null for screenshots)
- [ ] `taken_at_server` has upload timestamp (always populated)
- [ ] `gps_latitude` and `gps_longitude` populated if EXIF has GPS (null otherwise)
- [ ] `file_size_bytes` matches uploaded file size
- [ ] `mime_type` matches file type (e.g., "image/jpeg")
- [ ] `note` column contains user's note text (null if empty)

**SQL Verification Queries**:

```sql
-- Check recent uploads with EXIF data
SELECT
  id,
  project_id,
  storage_path,
  uploaded_by,
  taken_at_device,
  taken_at_server,
  gps_latitude,
  gps_longitude,
  note,
  file_size_bytes,
  mime_type,
  created_at
FROM project_photos
ORDER BY created_at DESC
LIMIT 10;

-- Check photos with GPS data
SELECT
  id,
  storage_path,
  gps_latitude,
  gps_longitude,
  taken_at_device
FROM project_photos
WHERE gps_latitude IS NOT NULL AND gps_longitude IS NOT NULL;

-- Check photos grouped by project
SELECT
  project_id,
  COUNT(*) as photo_count,
  SUM(file_size_bytes) as total_size_bytes
FROM project_photos
GROUP BY project_id
ORDER BY photo_count DESC;
```

---

### 10. Regression Tests

Ensure existing functionality still works:

- [ ] Project services table displays correctly
- [ ] Add/remove services still works
- [ ] Quotes generation still works
- [ ] Project status and priority dropdowns work
- [ ] Due date picker works
- [ ] AI Assistant still works (if enabled)
- [ ] Navigation between pages works
- [ ] No console errors or warnings (React, TypeScript, etc.)
- [ ] Page load performance not degraded
- [ ] No memory leaks (check with React DevTools Profiler)

---

## Bug Reporting Template

If you find a bug, report it using this template:

```markdown
**Test Case**: [e.g., "Upload photo with EXIF"]
**Expected**: [e.g., "Photo uploads and EXIF data saved"]
**Actual**: [e.g., "Upload succeeds but GPS coordinates null"]

**Steps to Reproduce**:
1. Navigate to ProjectDetail page
2. Click "Vyfotit" button
3. Take photo with GPS enabled
4. Add note "Test photo"
5. Click "Nahrát fotku"
6. Check database → gps_latitude and gps_longitude are null

**Browser/Device**: [e.g., "Chrome 120 on Windows 11" or "Safari on iPhone 15 Pro"]
**Screenshots**: [attach if applicable]
**Console Errors**: [paste any errors from browser console]

**Additional Context**: [any other relevant information]
```

---

## Sign-off Criteria

Before marking P-04 as complete, ensure:

- [ ] **All test cases pass** on desktop (Chrome, Firefox, Safari)
- [ ] **All test cases pass** on mobile (iOS Safari, Android Chrome)
- [ ] **No critical bugs** or console errors
- [ ] **Performance acceptable**: gallery loads <2s with 20 photos
- [ ] **EXIF extraction works** for real camera photos
- [ ] **GPS coordinates captured** when available in EXIF
- [ ] **Lightbox works** smoothly (navigation, zoom, close)
- [ ] **RLS policies enforced** (users can't delete others' photos)
- [ ] **Storage paths correct** format in Supabase Storage
- [ ] **Database records complete** (all columns populated correctly)
- [ ] **Responsive layout works** on all screen sizes
- [ ] **No regressions** in existing features

---

## Known Limitations (Future Enhancements)

Document these as acceptable for MVP (to be addressed in later phases):

- ❌ **No offline support** (photos only uploadable when online)
- ❌ **No image compression** (uploads full-size images, may be slow on poor connections)
- ❌ **No batch upload** (must upload photos one at a time)
- ❌ **No photo editing** (crop, rotate, filters - not implemented)
- ❌ **Thumbnail generation** (using Supabase on-the-fly transformation, not pre-generated)
- ❌ **No photo sorting/filtering** (photos always ordered by taken_at_server DESC)
- ❌ **No export functionality** (can't download all photos as ZIP)
- ❌ **Signed URL expiry** (URLs expire after 1 hour, may break if page left open)

These limitations are documented and can be addressed in future phases based on user feedback.

---

**P-04 Photo Documentation Testing Checklist** | v1.0 | Generated for App1 implementation
