-- ============================================
-- DISABLE RLS FOR DEVELOPMENT
-- ============================================
-- This script disables RLS policies for development
-- WARNING: Only use in development environment!

-- Drop all existing policies for notes
DROP POLICY IF EXISTS "Users can view their own notes" ON notes;
DROP POLICY IF EXISTS "Users can create their own notes" ON notes;
DROP POLICY IF EXISTS "Users can update their own notes" ON notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON notes;

-- Drop all existing policies for todos
DROP POLICY IF EXISTS "Users can view their own todos" ON todos;
DROP POLICY IF EXISTS "Users can create their own todos" ON todos;
DROP POLICY IF EXISTS "Users can update their own todos" ON todos;
DROP POLICY IF EXISTS "Users can delete their own todos" ON todos;

-- Create permissive policies for notes (allow all)
CREATE POLICY "Allow all operations on notes" ON notes FOR ALL USING (true) WITH CHECK (true);

-- Create permissive policies for todos (allow all)
CREATE POLICY "Allow all operations on todos" ON todos FOR ALL USING (true) WITH CHECK (true);

-- Verify
SELECT '✅ RLS policies updated for development! Notes and Todos should work now.' as status;
