-- =============================================
-- QUEEZ LEARNING PROJECT - DEMO DATA SEED
-- Run this after 001_init_database.sql
-- =============================================

-- Note: Demo users will be created via Supabase Auth in the application
-- This script only creates data that depends on those users

-- =============================================
-- DEMO DATA VARIABLES (to be filled by app)
-- =============================================
-- Demo Teacher: mellanda.kurniawati@teacher.com / queez2521
-- Demo Student: yoon.jaehyuk@student.com / queez2521

-- =============================================
-- This seed file is informational only
-- Actual demo data creation happens via Edge Functions
-- when users first log in or via seed endpoint
-- =============================================

-- The following data structure will be created:

-- 1. Users (via Supabase Auth + users table)
--    - Mellanda Kurniawati (Teacher)
--    - Yoon Jaehyuk (Student)

-- 2. Teachers & Students records
--    - Teacher profile for Mellanda
--    - Student profile for Yoon with points and level

-- 3. Courses
--    - Kimia Dasar (KIM001)
--    - Kimia Organik (KIM002)

-- 4. Course Enrollments
--    - Yoon enrolled in both courses

-- 5. Quizzes
--    - Quiz: Struktur Atom (Kimia Dasar)
--    - Quiz: Ikatan Kimia (Kimia Dasar)
--    - Quiz: Hidrokarbon (Kimia Organik)

-- 6. Quiz Questions (multiple choice for each quiz)

-- 7. Assignments
--    - Tugas: Tabel Periodik (due: flexible)
--    - Tugas: Reaksi Organik (due: flexible)
--    - Tugas: Ikatan Kimia (due: flexible)

-- 8. Notifications for Yoon
--    - Assignment notifications
--    - Achievement notifications
--    - Quiz notifications

-- 9. Quiz Submissions
--    - Yoon's completed quizzes with scores

-- See /supabase/functions/server/seed.tsx for actual implementation
