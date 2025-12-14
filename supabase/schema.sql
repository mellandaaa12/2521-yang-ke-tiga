-- Queez Learning Platform - Supabase Database Schema
-- Version 2.0 - Full Schema Migration from localStorage

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  avatar TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================
-- CLASSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  code TEXT UNIQUE NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_code ON classes(code);

-- ============================================
-- CLASS STUDENTS (Many-to-Many Relationship)
-- ============================================
CREATE TABLE IF NOT EXISTS class_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS idx_class_students_class_id ON class_students(class_id);
CREATE INDEX IF NOT EXISTS idx_class_students_student_id ON class_students(student_id);

-- ============================================
-- MATERIALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS materials (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  file_url TEXT,
  file_type TEXT CHECK (file_type IN ('pdf', 'ppt', 'doc', 'image')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_materials_class_id ON materials(class_id);
CREATE INDEX IF NOT EXISTS idx_materials_teacher_id ON materials(teacher_id);

-- ============================================
-- QUIZZES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS quizzes (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  time_limit INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_quizzes_class_id ON quizzes(class_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_teacher_id ON quizzes(teacher_id);

-- ============================================
-- QUESTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL, -- Array of strings
  correct_answer INTEGER NOT NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS idx_questions_quiz_id ON questions(quiz_id);

-- ============================================
-- QUIZ SUBMISSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_submissions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  answers JSONB NOT NULL, -- Array of integers
  score INTEGER NOT NULL,
  time_taken INTEGER NOT NULL, -- dalam menit
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS idx_quiz_submissions_quiz_id ON quiz_submissions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_submissions_student_id ON quiz_submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_submissions_class_id ON quiz_submissions(class_id);

-- ============================================
-- NOTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);

-- ============================================
-- TODOS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS todos (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos(user_id);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query cepat
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_classes_updated_at ON classes;
CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_materials_updated_at ON materials;
CREATE TRIGGER update_materials_updated_at BEFORE UPDATE ON materials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_quizzes_updated_at ON quizzes;
CREATE TRIGGER update_quizzes_updated_at BEFORE UPDATE ON quizzes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert their own data" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update their own data" ON users FOR UPDATE USING (auth.uid()::text = id);

-- Classes policies
CREATE POLICY "Anyone can view classes" ON classes FOR SELECT USING (true);
CREATE POLICY "Teachers can create classes" ON classes FOR INSERT WITH CHECK (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can update their own classes" ON classes FOR UPDATE USING (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can delete their own classes" ON classes FOR DELETE USING (auth.uid()::text = teacher_id);

-- Class Students policies
CREATE POLICY "Anyone can view class students" ON class_students FOR SELECT USING (true);
CREATE POLICY "Teachers can add students to their classes" ON class_students FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid()::text)
);
CREATE POLICY "Teachers can remove students from their classes" ON class_students FOR DELETE USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid()::text)
);

-- Materials policies
CREATE POLICY "Anyone can view materials" ON materials FOR SELECT USING (true);
CREATE POLICY "Teachers can create materials" ON materials FOR INSERT WITH CHECK (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can update their own materials" ON materials FOR UPDATE USING (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can delete their own materials" ON materials FOR DELETE USING (auth.uid()::text = teacher_id);

-- Quizzes policies
CREATE POLICY "Anyone can view quizzes" ON quizzes FOR SELECT USING (true);
CREATE POLICY "Teachers can create quizzes" ON quizzes FOR INSERT WITH CHECK (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can update their own quizzes" ON quizzes FOR UPDATE USING (auth.uid()::text = teacher_id);
CREATE POLICY "Teachers can delete their own quizzes" ON quizzes FOR DELETE USING (auth.uid()::text = teacher_id);

-- Questions policies
CREATE POLICY "Anyone can view questions" ON questions FOR SELECT USING (true);
CREATE POLICY "Teachers can create questions" ON questions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE id = quiz_id AND teacher_id = auth.uid()::text)
);
CREATE POLICY "Teachers can update questions in their quizzes" ON questions FOR UPDATE USING (
  EXISTS (SELECT 1 FROM quizzes WHERE id = quiz_id AND teacher_id = auth.uid()::text)
);
CREATE POLICY "Teachers can delete questions from their quizzes" ON questions FOR DELETE USING (
  EXISTS (SELECT 1 FROM quizzes WHERE id = quiz_id AND teacher_id = auth.uid()::text)
);

-- Quiz Submissions policies
CREATE POLICY "Students can view their own submissions" ON quiz_submissions FOR SELECT USING (auth.uid()::text = student_id);
CREATE POLICY "Teachers can view submissions in their classes" ON quiz_submissions FOR SELECT USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid()::text)
);
CREATE POLICY "Students can create submissions" ON quiz_submissions FOR INSERT WITH CHECK (auth.uid()::text = student_id);

-- Notes policies
CREATE POLICY "Users can view their own notes" ON notes FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can create their own notes" ON notes FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can update their own notes" ON notes FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can delete their own notes" ON notes FOR DELETE USING (auth.uid()::text = user_id);

-- Todos policies
CREATE POLICY "Users can view their own todos" ON todos FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can create their own todos" ON todos FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can update their own todos" ON todos FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can delete their own todos" ON todos FOR DELETE USING (auth.uid()::text = user_id);

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON notifications FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update their own notifications" ON notifications FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "System can create notifications" ON notifications FOR INSERT WITH CHECK (true);

-- ============================================
-- VIEWS FOR EASY QUERYING
-- ============================================

-- View untuk class dengan detail teacher dan student count
CREATE OR REPLACE VIEW class_details AS
SELECT 
  c.*,
  u.name as teacher_name,
  u.email as teacher_email,
  COUNT(DISTINCT cs.student_id) as student_count
FROM classes c
LEFT JOIN users u ON c.teacher_id = u.id
LEFT JOIN class_students cs ON c.id = cs.class_id
GROUP BY c.id, u.name, u.email;

-- View untuk quiz dengan detail teacher dan question count
CREATE OR REPLACE VIEW quiz_details AS
SELECT 
  q.*,
  u.name as teacher_name,
  c.name as class_name,
  COUNT(DISTINCT qu.id) as question_count
FROM quizzes q
LEFT JOIN users u ON q.teacher_id = u.id
LEFT JOIN classes c ON q.class_id = c.id
LEFT JOIN questions qu ON q.id = qu.quiz_id
GROUP BY q.id, u.name, c.name;

-- View untuk leaderboard
CREATE OR REPLACE VIEW leaderboard AS
SELECT 
  qs.quiz_id,
  qs.student_id,
  u.name as student_name,
  u.avatar as student_avatar,
  qs.score,
  qs.time_taken,
  qs.submitted_at,
  ROW_NUMBER() OVER (PARTITION BY qs.quiz_id ORDER BY qs.score DESC, qs.time_taken ASC) as rank
FROM quiz_submissions qs
LEFT JOIN users u ON qs.student_id = u.id
ORDER BY qs.quiz_id, rank;