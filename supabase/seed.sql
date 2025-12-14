-- Seed Data for Queez Learning Platform
-- Data yang sama persis dengan localStorage

-- ============================================
-- CLEAR EXISTING DATA (optional, for fresh start)
-- ============================================
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE notes CASCADE;
TRUNCATE TABLE quiz_submissions CASCADE;
TRUNCATE TABLE questions CASCADE;
TRUNCATE TABLE quizzes CASCADE;
TRUNCATE TABLE materials CASCADE;
TRUNCATE TABLE class_students CASCADE;
TRUNCATE TABLE classes CASCADE;
TRUNCATE TABLE users CASCADE;

-- ============================================
-- INSERT USERS (Guru dan Murid)
-- ============================================

-- Teacher Account
INSERT INTO users (id, email, password, name, role, avatar, created_at) VALUES
('teacher-1', 'guru@queez.com', 'password123', 'Eka Yunizar', 'teacher', '👨‍🏫', NOW());

-- Student Accounts (15 students)
INSERT INTO users (id, email, password, name, role, avatar, created_at) VALUES
('student-1', 'murid@queez.com', 'password123', 'Eka Yunizar', 'student', '👦', NOW()),
('student-2', 'ahmad.rifai@queez.com', 'password123', 'Ahmad Rifai', 'student', '👦', NOW()),
('student-3', 'siti.nurhaliza@queez.com', 'password123', 'Siti Nurhaliza', 'student', '👧', NOW()),
('student-4', 'budi.santoso@queez.com', 'password123', 'Budi Santoso', 'student', '👦', NOW()),
('student-5', 'dewi.lestari@queez.com', 'password123', 'Dewi Lestari', 'student', '👧', NOW()),
('student-6', 'eko.prasetyo@queez.com', 'password123', 'Eko Prasetyo', 'student', '👦', NOW()),
('student-7', 'fitri.handayani@queez.com', 'password123', 'Fitri Handayani', 'student', '👧', NOW()),
('student-8', 'hadi.wijaya@queez.com', 'password123', 'Hadi Wijaya', 'student', '👦', NOW()),
('student-9', 'indah.permata@queez.com', 'password123', 'Indah Permata', 'student', '👧', NOW()),
('student-10', 'joko.widodo@queez.com', 'password123', 'Joko Widodo', 'student', '👦', NOW()),
('student-11', 'kartika.sari@queez.com', 'password123', 'Kartika Sari', 'student', '👧', NOW()),
('student-12', 'luthfi.hakim@queez.com', 'password123', 'Luthfi Hakim', 'student', '👦', NOW()),
('student-13', 'mega.puspita@queez.com', 'password123', 'Mega Puspita', 'student', '👧', NOW()),
('student-14', 'nanda.pratama@queez.com', 'password123', 'Nanda Pratama', 'student', '👦', NOW()),
('student-15', 'oktavia.rahmawati@queez.com', 'password123', 'Oktavia Rahmawati', 'student', '👧', NOW());

-- ============================================
-- INSERT CLASSES (2 Kelas Matematika)
-- ============================================

INSERT INTO classes (id, name, description, code, teacher_id, created_at) VALUES
('class-1', 'Matematika Kelas X-A', 'Kelas Matematika untuk siswa kelas X semester 1', 'MAT10A', 'teacher-1', NOW()),
('class-2', 'Matematika Kelas X-B', 'Kelas Matematika untuk siswa kelas X semester 1', 'MAT10B', 'teacher-1', NOW());

-- ============================================
-- INSERT CLASS STUDENTS (15 siswa per kelas)
-- ============================================

-- Class 1 Students (student-1 to student-15)
INSERT INTO class_students (class_id, student_id, joined_at) VALUES
('class-1', 'student-1', NOW()),
('class-1', 'student-2', NOW()),
('class-1', 'student-3', NOW()),
('class-1', 'student-4', NOW()),
('class-1', 'student-5', NOW()),
('class-1', 'student-6', NOW()),
('class-1', 'student-7', NOW()),
('class-1', 'student-8', NOW()),
('class-1', 'student-9', NOW()),
('class-1', 'student-10', NOW()),
('class-1', 'student-11', NOW()),
('class-1', 'student-12', NOW()),
('class-1', 'student-13', NOW()),
('class-1', 'student-14', NOW()),
('class-1', 'student-15', NOW());

-- Class 2 Students (student-1 to student-15)
INSERT INTO class_students (class_id, student_id, joined_at) VALUES
('class-2', 'student-1', NOW()),
('class-2', 'student-2', NOW()),
('class-2', 'student-3', NOW()),
('class-2', 'student-4', NOW()),
('class-2', 'student-5', NOW()),
('class-2', 'student-6', NOW()),
('class-2', 'student-7', NOW()),
('class-2', 'student-8', NOW()),
('class-2', 'student-9', NOW()),
('class-2', 'student-10', NOW()),
('class-2', 'student-11', NOW()),
('class-2', 'student-12', NOW()),
('class-2', 'student-13', NOW()),
('class-2', 'student-14', NOW()),
('class-2', 'student-15', NOW());

-- ============================================
-- INSERT MATERIALS (2 materi per kelas)
-- ============================================

-- Materials for Class 1
INSERT INTO materials (id, class_id, teacher_id, title, description, content, created_at) VALUES
('material-1-1', 'class-1', 'teacher-1', 'Pengenalan Eksponen', 'Materi dasar tentang eksponen dan sifat-sifatnya', 
'# Pengenalan Eksponen

## Apa itu Eksponen?

Eksponen adalah bentuk perkalian berulang dari suatu bilangan yang sama. Eksponen ditulis dalam bentuk a^n, di mana:
- a = bilangan pokok (basis)
- n = pangkat (eksponen)

## Contoh:
- 2³ = 2 × 2 × 2 = 8
- 5² = 5 × 5 = 25
- 10⁴ = 10 × 10 × 10 × 10 = 10.000

## Sifat-sifat Eksponen:
1. a^m × a^n = a^(m+n)
2. a^m ÷ a^n = a^(m-n)
3. (a^m)^n = a^(m×n)
4. a^0 = 1 (untuk a ≠ 0)
5. a^(-n) = 1/a^n', NOW()),

('material-1-2', 'class-1', 'teacher-1', 'Operasi Bilangan Berpangkat', 'Cara melakukan operasi pada bilangan berpangkat',
'# Operasi Bilangan Berpangkat

## Perkalian Bilangan Berpangkat
Jika basis sama, tambahkan eksponennya:
- 2³ × 2² = 2^(3+2) = 2⁵ = 32

## Pembagian Bilangan Berpangkat
Jika basis sama, kurangkan eksponennya:
- 2⁵ ÷ 2² = 2^(5-2) = 2³ = 8

## Pangkat dari Pangkat
Kalikan eksponennya:
- (2³)² = 2^(3×2) = 2⁶ = 64

## Latihan Soal:
1. 3⁴ × 3² = ?
2. 5⁶ ÷ 5³ = ?
3. (4²)³ = ?', NOW());

-- Materials for Class 2
INSERT INTO materials (id, class_id, teacher_id, title, description, content, created_at) VALUES
('material-2-1', 'class-2', 'teacher-1', 'Pengenalan Eksponen', 'Materi dasar tentang eksponen dan sifat-sifatnya',
'# Pengenalan Eksponen

## Apa itu Eksponen?

Eksponen adalah bentuk perkalian berulang dari suatu bilangan yang sama. Eksponen ditulis dalam bentuk a^n, di mana:
- a = bilangan pokok (basis)
- n = pangkat (eksponen)

## Contoh:
- 2³ = 2 × 2 × 2 = 8
- 5² = 5 × 5 = 25
- 10⁴ = 10 × 10 × 10 × 10 = 10.000

## Sifat-sifat Eksponen:
1. a^m × a^n = a^(m+n)
2. a^m ÷ a^n = a^(m-n)
3. (a^m)^n = a^(m×n)
4. a^0 = 1 (untuk a ≠ 0)
5. a^(-n) = 1/a^n', NOW()),

('material-2-2', 'class-2', 'teacher-1', 'Operasi Bilangan Berpangkat', 'Cara melakukan operasi pada bilangan berpangkat',
'# Operasi Bilangan Berpangkat

## Perkalian Bilangan Berpangkat
Jika basis sama, tambahkan eksponennya:
- 2³ × 2² = 2^(3+2) = 2⁵ = 32

## Pembagian Bilangan Berpangkat
Jika basis sama, kurangkan eksponennya:
- 2⁵ ÷ 2² = 2^(5-2) = 2³ = 8

## Pangkat dari Pangkat
Kalikan eksponennya:
- (2³)² = 2^(3×2) = 2⁶ = 64

## Latihan Soal:
1. 3⁴ × 3² = ?
2. 5⁶ ÷ 5³ = ?
3. (4²)³ = ?', NOW());

-- ============================================
-- INSERT QUIZZES (3 quiz per kelas)
-- ============================================

-- Quizzes for Class 1
INSERT INTO quizzes (id, class_id, teacher_id, title, description, time_limit, is_active, created_at) VALUES
('quiz-1-1', 'class-1', 'teacher-1', 'Quiz Eksponen Dasar', 'Quiz tentang konsep dasar eksponen', 30, true, NOW()),
('quiz-1-2', 'class-1', 'teacher-1', 'Quiz Operasi Eksponen', 'Quiz tentang operasi bilangan berpangkat', 30, true, NOW()),
('quiz-1-3', 'class-1', 'teacher-1', 'Quiz Sifat Eksponen', 'Quiz tentang sifat-sifat eksponen', 30, true, NOW());

-- Quizzes for Class 2
INSERT INTO quizzes (id, class_id, teacher_id, title, description, time_limit, is_active, created_at) VALUES
('quiz-2-1', 'class-2', 'teacher-1', 'Quiz Eksponen Dasar', 'Quiz tentang konsep dasar eksponen', 30, true, NOW()),
('quiz-2-2', 'class-2', 'teacher-1', 'Quiz Operasi Eksponen', 'Quiz tentang operasi bilangan berpangkat', 30, true, NOW()),
('quiz-2-3', 'class-2', 'teacher-1', 'Quiz Sifat Eksponen', 'Quiz tentang sifat-sifat eksponen', 30, true, NOW());

-- ============================================
-- INSERT QUESTIONS (5 soal per quiz)
-- ============================================

-- Questions for Quiz 1-1 (Class 1, Quiz 1)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-1-1-1', 'quiz-1-1', 'Berapakah hasil dari 2³?', '["8", "6", "9", "12"]', 0, 0),
('q-1-1-2', 'quiz-1-1', 'Berapakah hasil dari 5²?', '["25", "10", "15", "20"]', 0, 1),
('q-1-1-3', 'quiz-1-1', 'Berapakah hasil dari 3⁴?', '["81", "64", "27", "12"]', 0, 2),
('q-1-1-4', 'quiz-1-1', 'Berapakah hasil dari 10²?', '["100", "20", "50", "1000"]', 0, 3),
('q-1-1-5', 'quiz-1-1', 'Berapakah hasil dari 4³?', '["64", "16", "12", "48"]', 0, 4);

-- Questions for Quiz 1-2 (Class 1, Quiz 2)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-1-2-1', 'quiz-1-2', 'Berapakah hasil dari 2³ × 2²?', '["32", "16", "64", "128"]', 0, 0),
('q-1-2-2', 'quiz-1-2', 'Berapakah hasil dari 5⁴ ÷ 5²?', '["25", "125", "5", "625"]', 0, 1),
('q-1-2-3', 'quiz-1-2', 'Berapakah hasil dari (3²)³?', '["729", "243", "81", "27"]', 0, 2),
('q-1-2-4', 'quiz-1-2', 'Berapakah hasil dari 4² × 4³?', '["1024", "512", "256", "2048"]', 0, 3),
('q-1-2-5', 'quiz-1-2', 'Berapakah hasil dari 6⁴ ÷ 6²?', '["36", "216", "1296", "6"]', 0, 4);

-- Questions for Quiz 1-3 (Class 1, Quiz 3)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-1-3-1', 'quiz-1-3', 'Jika a^m × a^n = a^7, dan m=3, berapakah n?', '["4", "10", "7", "3"]', 0, 0),
('q-1-3-2', 'quiz-1-3', 'Berapakah hasil dari 5⁰?', '["1", "0", "5", "Tidak terdefinisi"]', 0, 1),
('q-1-3-3', 'quiz-1-3', 'Berapakah hasil dari 2⁻²?', '["0.25", "0.5", "4", "-4"]', 0, 2),
('q-1-3-4', 'quiz-1-3', 'Jika (a²)^n = a⁸, berapakah n?', '["4", "6", "8", "16"]', 0, 3),
('q-1-3-5', 'quiz-1-3', 'Berapakah hasil dari 3⁻¹?', '["0.333...", "3", "-3", "-1"]', 0, 4);

-- Questions for Quiz 2-1 (Class 2, Quiz 1)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-2-1-1', 'quiz-2-1', 'Berapakah hasil dari 2³?', '["8", "6", "9", "12"]', 0, 0),
('q-2-1-2', 'quiz-2-1', 'Berapakah hasil dari 5²?', '["25", "10", "15", "20"]', 0, 1),
('q-2-1-3', 'quiz-2-1', 'Berapakah hasil dari 3⁴?', '["81", "64", "27", "12"]', 0, 2),
('q-2-1-4', 'quiz-2-1', 'Berapakah hasil dari 10²?', '["100", "20", "50", "1000"]', 0, 3),
('q-2-1-5', 'quiz-2-1', 'Berapakah hasil dari 4³?', '["64", "16", "12", "48"]', 0, 4);

-- Questions for Quiz 2-2 (Class 2, Quiz 2)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-2-2-1', 'quiz-2-2', 'Berapakah hasil dari 2³ × 2²?', '["32", "16", "64", "128"]', 0, 0),
('q-2-2-2', 'quiz-2-2', 'Berapakah hasil dari 5⁴ ÷ 5²?', '["25", "125", "5", "625"]', 0, 1),
('q-2-2-3', 'quiz-2-2', 'Berapakah hasil dari (3²)³?', '["729", "243", "81", "27"]', 0, 2),
('q-2-2-4', 'quiz-2-2', 'Berapakah hasil dari 4² × 4³?', '["1024", "512", "256", "2048"]', 0, 3),
('q-2-2-5', 'quiz-2-2', 'Berapakah hasil dari 6⁴ ÷ 6²?', '["36", "216", "1296", "6"]', 0, 4);

-- Questions for Quiz 2-3 (Class 2, Quiz 3)
INSERT INTO questions (id, quiz_id, question_text, options, correct_answer, order_index) VALUES
('q-2-3-1', 'quiz-2-3', 'Jika a^m × a^n = a^7, dan m=3, berapakah n?', '["4", "10", "7", "3"]', 0, 0),
('q-2-3-2', 'quiz-2-3', 'Berapakah hasil dari 5⁰?', '["1", "0", "5", "Tidak terdefinisi"]', 0, 1),
('q-2-3-3', 'quiz-2-3', 'Berapakah hasil dari 2⁻²?', '["0.25", "0.5", "4", "-4"]', 0, 2),
('q-2-3-4', 'quiz-2-3', 'Jika (a²)^n = a⁸, berapakah n?', '["4", "6", "8", "16"]', 0, 3),
('q-2-3-5', 'quiz-2-3', 'Berapakah hasil dari 3⁻¹?', '["0.333...", "3", "-3", "-1"]', 0, 4);

-- ============================================
-- INSERT SAMPLE QUIZ SUBMISSIONS
-- ============================================

-- Sample submissions for Quiz 1-1 from various students
INSERT INTO quiz_submissions (id, quiz_id, student_id, class_id, answers, score, time_taken, submitted_at) VALUES
('sub-1-1-1', 'quiz-1-1', 'student-1', 'class-1', '[0, 0, 0, 0, 0]', 100, 15, NOW() - INTERVAL '2 days'),
('sub-1-1-2', 'quiz-1-1', 'student-2', 'class-1', '[0, 0, 0, 1, 0]', 80, 18, NOW() - INTERVAL '2 days'),
('sub-1-1-3', 'quiz-1-1', 'student-3', 'class-1', '[0, 0, 1, 0, 0]', 80, 20, NOW() - INTERVAL '2 days'),
('sub-1-1-4', 'quiz-1-1', 'student-4', 'class-1', '[0, 1, 0, 0, 0]', 80, 17, NOW() - INTERVAL '2 days'),
('sub-1-1-5', 'quiz-1-1', 'student-5', 'class-1', '[0, 0, 0, 0, 1]', 80, 16, NOW() - INTERVAL '2 days');

-- Sample submissions for Quiz 2-1 from various students
INSERT INTO quiz_submissions (id, quiz_id, student_id, class_id, answers, score, time_taken, submitted_at) VALUES
('sub-2-1-1', 'quiz-2-1', 'student-1', 'class-2', '[0, 0, 0, 0, 0]', 100, 14, NOW() - INTERVAL '1 day'),
('sub-2-1-2', 'quiz-2-1', 'student-2', 'class-2', '[0, 0, 0, 1, 0]', 80, 19, NOW() - INTERVAL '1 day'),
('sub-2-1-3', 'quiz-2-1', 'student-3', 'class-2', '[0, 0, 1, 0, 0]', 80, 21, NOW() - INTERVAL '1 day');

-- ============================================
-- CREATE SAMPLE NOTIFICATIONS
-- ============================================

INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at) VALUES
('notif-1', 'teacher-1', 'Selamat Datang!', 'Selamat datang di Queez Learning Platform', 'success', false, NOW()),
('notif-2', 'student-1', 'Selamat Datang!', 'Selamat datang di Queez Learning Platform', 'success', false, NOW()),
('notif-3', 'student-1', 'Quiz Baru!', 'Quiz baru telah ditambahkan ke kelas Matematika X-A', 'info', false, NOW() - INTERVAL '1 day');
