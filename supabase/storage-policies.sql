-- =====================================================
-- SUPABASE STORAGE POLICIES FOR QUEEZ
-- =====================================================
-- Run this script in Supabase SQL Editor after creating buckets
-- Dashboard → SQL Editor → New query → Paste & Run

-- =====================================================
-- 1. ENABLE RLS ON STORAGE.OBJECTS
-- =====================================================

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. POLICIES FOR 'materials' BUCKET
-- =====================================================

-- Policy 1: Public Read Access (Anyone can view files)
CREATE POLICY "materials: Public can read"
ON storage.objects FOR SELECT
USING ( bucket_id = 'materials' );

-- Policy 2: Authenticated users can upload
CREATE POLICY "materials: Authenticated can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'materials' );

-- Policy 3: Authenticated users can update their files
CREATE POLICY "materials: Authenticated can update"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'materials' );

-- Policy 4: Authenticated users can delete
CREATE POLICY "materials: Authenticated can delete"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'materials' );

-- =====================================================
-- 3. POLICIES FOR 'files' BUCKET (Optional)
-- =====================================================

-- Policy 1: Public Read Access
CREATE POLICY "files: Public can read"
ON storage.objects FOR SELECT
USING ( bucket_id = 'files' );

-- Policy 2: Authenticated users can upload
CREATE POLICY "files: Authenticated can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'files' );

-- Policy 3: Authenticated users can update
CREATE POLICY "files: Authenticated can update"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'files' );

-- Policy 4: Authenticated users can delete
CREATE POLICY "files: Authenticated can delete"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'files' );

-- =====================================================
-- 4. VERIFY POLICIES
-- =====================================================

-- Check all policies for storage.objects
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'objects'
  AND schemaname = 'storage'
ORDER BY policyname;

-- =====================================================
-- 5. TROUBLESHOOTING
-- =====================================================

-- If you get "policy already exists" error, drop and recreate:
-- DROP POLICY IF EXISTS "materials: Public can read" ON storage.objects;
-- Then run the CREATE POLICY again

-- =====================================================
-- DONE! ✅
-- =====================================================
-- Your storage buckets are now ready to use!
-- Test by uploading a file through the dashboard.
