-- ============================================
-- QUEEZ LEARNING PLATFORM - SEED DATA
-- ============================================
-- Jalankan script ini di Supabase SQL Editor untuk membuat akun test
-- Dashboard: https://supabase.com/dashboard/project/qejgxkkaqhstkjdbjqyf

-- ============================================
-- 1. HAPUS DATA LAMA (OPTIONAL - HATI-HATI!)
-- ============================================
-- Uncomment jika ingin reset semua data
-- DELETE FROM notifications;
-- DELETE FROM quiz_submissions;
-- DELETE FROM questions;
-- DELETE FROM quizzes;
-- DELETE FROM materials;
-- DELETE FROM class_students;
-- DELETE FROM classes;
-- DELETE FROM todos;
-- DELETE FROM notes;
-- DELETE FROM users;

-- ============================================
-- 2. INSERT TEST USERS
-- ============================================

-- GURU: guru@queez.com / password123
INSERT INTO users (id, email, password, name, role, avatar, phone, address, created_at)
VALUES (
  'teacher_001',
  'guru@queez.com',
  'password123',
  'Budi Santoso',
  'teacher',
  'https://ui-avatars.com/api/?name=Budi+Santoso&background=4fb6e1&color=fff',
  '081234567890',
  'Jakarta, Indonesia',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  password = EXCLUDED.password,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  avatar = EXCLUDED.avatar,
  phone = EXCLUDED.phone,
  address = EXCLUDED.address;

-- MURID: murid@queez.com / password123
INSERT INTO users (id, email, password, name, role, avatar, phone, address, created_at)
VALUES (
  'student_001',
  'murid@queez.com',
  'password123',
  'Siti Rahayu',
  'student',
  'https://ui-avatars.com/api/?name=Siti+Rahayu&background=4870aa&color=fff',
  '081234567891',
  'Bandung, Indonesia',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  password = EXCLUDED.password,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  avatar = EXCLUDED.avatar,
  phone = EXCLUDED.phone,
  address = EXCLUDED.address;

-- MURID 2: murid2@queez.com / password123
INSERT INTO users (id, email, password, name, role, avatar, phone, address, created_at)
VALUES (
  'student_002',
  'murid2@queez.com',
  'password123',
  'Ahmad Fadli',
  'student',
  'https://ui-avatars.com/api/?name=Ahmad+Fadli&background=4870aa&color=fff',
  '081234567892',
  'Surabaya, Indonesia',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  password = EXCLUDED.password,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  avatar = EXCLUDED.avatar,
  phone = EXCLUDED.phone,
  address = EXCLUDED.address;

-- ============================================
-- 3. INSERT TEST CLASS
-- ============================================

INSERT INTO classes (id, name, description, code, teacher_id, created_at)
VALUES (
  'class_001',
  'Matematika Kelas 10A',
  'Kelas matematika untuk siswa kelas 10A dengan fokus pada aljabar dan geometri',
  'MTK10A',
  'teacher_001',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  code = EXCLUDED.code,
  teacher_id = EXCLUDED.teacher_id;

-- Add students to class
INSERT INTO class_students (class_id, student_id)
VALUES 
  ('class_001', 'student_001'),
  ('class_001', 'student_002')
ON CONFLICT (class_id, student_id) DO NOTHING;

-- ============================================
-- 4. INSERT TEST MATERIAL
-- ============================================

INSERT INTO materials (id, class_id, teacher_id, title, description, content, file_url, file_type, created_at)
VALUES (
  'material_001',
  'class_001',
  'teacher_001',
  'Pengenalan Aljabar',
  'Materi dasar tentang aljabar dan variabel',
  'Aljabar adalah cabang matematika yang menggunakan simbol dan huruf untuk merepresentasikan angka dan kuantitas dalam rumus dan persamaan.',
  NULL,
  NULL,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  content = EXCLUDED.content;

-- ============================================
-- 5. INSERT TEST QUIZ
-- ============================================

INSERT INTO quizzes (id, class_id, teacher_id, title, description, time_limit, is_active, created_at)
VALUES (
  'quiz_001',
  'class_001',
  'teacher_001',
  'Kuis Aljabar Dasar',
  'Kuis untuk menguji pemahaman tentang aljabar dasar',
  600,
  true,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  time_limit = EXCLUDED.time_limit,
  is_active = EXCLUDED.is_active;

-- Insert quiz questions
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index)
VALUES 
  (
    'question_001',
    'quiz_001',
    'Berapa hasil dari 2x + 3 jika x = 5?',
    '["10", "11", "13", "15"]',
    '13',
    0
  ),
  (
    'question_002',
    'quiz_001',
    'Sederhanakan: 3x + 2x',
    '["5x", "6x", "5x²", "x⁵"]',
    '5x',
    1
  ),
  (
    'question_003',
    'quiz_001',
    'Berapa nilai x jika 2x = 10?',
    '["2", "5", "10", "20"]',
    '5',
    2
  )
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  options = EXCLUDED.options,
  correct_answer = EXCLUDED.correct_answer;

-- ============================================
-- 6. INSERT TEST NOTES (for both teacher and student)
-- ============================================

INSERT INTO notes (id, user_id, title, content, created_at, updated_at)
VALUES 
  (
    'note_teacher_001',
    'teacher_001',
    'Rencana Mengajar Minggu Ini',
    'Materi yang akan diajarkan: Aljabar dasar, Persamaan linear, Grafik fungsi',
    NOW(),
    NOW()
  ),
  (
    'note_student_001',
    'student_001',
    'Catatan Matematika',
    'Rumus: 2x + 3 = y, x = variabel bebas, y = variabel terikat',
    NOW(),
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  content = EXCLUDED.content,
  updated_at = NOW();

-- ============================================
-- 7. INSERT TEST TODOS
-- ============================================

INSERT INTO todos (id, user_id, task, completed, created_at)
VALUES 
  (
    'todo_teacher_001',
    'teacher_001',
    'Buat materi tentang persamaan kuadrat',
    false,
    NOW()
  ),
  (
    'todo_teacher_002',
    'teacher_001',
    'Periksa hasil kuis siswa',
    false,
    NOW()
  ),
  (
    'todo_student_001',
    'student_001',
    'Kerjakan kuis aljabar dasar',
    false,
    NOW()
  ),
  (
    'todo_student_002',
    'student_001',
    'Baca materi tentang fungsi linear',
    false,
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  task = EXCLUDED.task,
  completed = EXCLUDED.completed;

-- ============================================
-- 8. INSERT TEST NOTIFICATIONS
-- ============================================

INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
VALUES 
  (
    'notif_teacher_001',
    'teacher_001',
    'Siswa Baru Bergabung',
    'Siti Rahayu telah bergabung ke kelas Matematika 10A',
    'info',
    false,
    NOW()
  ),
  (
    'notif_student_001',
    'student_001',
    'Materi Baru Tersedia',
    'Materi "Pengenalan Aljabar" telah dipublikasikan',
    'info',
    false,
    NOW()
  ),
  (
    'notif_student_002',
    'student_001',
    'Kuis Baru Tersedia',
    'Kuis "Aljabar Dasar" telah dibuat dan siap dikerjakan',
    'quiz',
    false,
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  message = EXCLUDED.message,
  type = EXCLUDED.type,
  is_read = EXCLUDED.is_read;

-- ============================================
-- 9. VERIFY DATA
-- ============================================

-- Check users
SELECT 'USERS' as table_name, COUNT(*) as count FROM users;
SELECT id, email, name, role FROM users ORDER BY role, email;

-- Check classes
SELECT 'CLASSES' as table_name, COUNT(*) as count FROM classes;
SELECT id, name, code, teacher_id FROM classes;

-- Check class_students
SELECT 'CLASS_STUDENTS' as table_name, COUNT(*) as count FROM class_students;
SELECT * FROM class_students;

-- Check materials
SELECT 'MATERIALS' as table_name, COUNT(*) as count FROM materials;
SELECT id, title, class_id FROM materials;

-- Check quizzes
SELECT 'QUIZZES' as table_name, COUNT(*) as count FROM quizzes;
SELECT id, title, class_id, is_active FROM quizzes;

-- Check questions
SELECT 'QUESTIONS' as table_name, COUNT(*) as count FROM questions;
SELECT id, question_text, quiz_id FROM questions;

-- Check notes
SELECT 'NOTES' as table_name, COUNT(*) as count FROM notes;
SELECT id, title, user_id FROM notes;

-- Check todos
SELECT 'TODOS' as table_name, COUNT(*) as count FROM todos;
SELECT id, task, user_id, completed FROM todos;

-- Check notifications
SELECT 'NOTIFICATIONS' as table_name, COUNT(*) as count FROM notifications;
SELECT id, title, user_id, is_read FROM notifications;

-- ============================================
-- DONE! ✅
-- ============================================
-- Setelah menjalankan script ini, akun berikut sudah bisa digunakan:
-- 
-- GURU:
--   Email: guru@queez.com
--   Password: password123
--
-- MURID:
--   Email: murid@queez.com
--   Password: password123
--
--   Email: murid2@queez.com
--   Password: password123
-- ============================================
