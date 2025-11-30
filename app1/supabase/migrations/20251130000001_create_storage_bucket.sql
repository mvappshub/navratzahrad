-- P-02 Migration: Create Storage bucket for project photos
-- References: research/04_problems/P02_DATA_MIGRATION.md, research/05_architecture/DATABASE_SCHEMA.md

-- =============================================================================
-- STORAGE BUCKET: project-photos
-- =============================================================================

-- Create the bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-photos', 'project-photos', false);

-- =============================================================================
-- RLS POLICIES for storage.objects
-- =============================================================================

-- Policy: Authenticated users can view photos
CREATE POLICY "Authenticated users can view photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'project-photos');

-- Policy: Authenticated users can upload photos
CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'project-photos');

-- Policy: Users can delete own photos
CREATE POLICY "Users can delete own photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'project-photos' AND owner = auth.uid());
