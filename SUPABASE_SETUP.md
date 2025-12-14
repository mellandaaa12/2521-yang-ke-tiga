# 🚀 Setup Supabase untuk Queez Learning Platform

## 📋 Prerequisites
- Akun Supabase (gratis di https://supabase.com)
- Project Supabase sudah dibuat

## 🔧 Langkah Setup

### 1️⃣ Dapatkan Supabase Credentials

1. Buka **Supabase Dashboard**: https://supabase.com/dashboard
2. Pilih project Anda (atau buat project baru)
3. Pergi ke **Settings** → **API**
4. Anda akan melihat:
   - **Project URL** (format: `https://xxxxx.supabase.co`)
   - **anon/public key** (string panjang yang dimulai dengan `eyJ...`)

### 2️⃣ Setup Environment Variables

1. Buka file **`.env`** di root project
2. Isi dengan credentials Anda:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...your-anon-key
```

### 3️⃣ Setup Database Schema

Jalankan SQL berikut di **Supabase SQL Editor**:

```sql
-- 1. USERS TABLE
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  avatar TEXT,
  school TEXT,
  grade TEXT,
  points INTEGER DEFAULT 0,
  achievements TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. CLASSES TABLE
CREATE TABLE classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_code TEXT UNIQUE NOT NULL,
  student_ids TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. MATERIALS TABLE
CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. QUIZZES TABLE
CREATE TABLE quizzes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('multiple-choice', 'essay')),
  questions JSONB NOT NULL,
  time_limit INTEGER,
  points_per_question INTEGER DEFAULT 10,
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. QUIZ SUBMISSIONS TABLE
CREATE TABLE quiz_submissions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  feedback TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(quiz_id, student_id)
);

-- 6. NOTES TABLE
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  color TEXT DEFAULT '#ffffff',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. INDEXES untuk performa
CREATE INDEX idx_classes_teacher ON classes(teacher_id);
CREATE INDEX idx_materials_class ON materials(class_id);
CREATE INDEX idx_quizzes_class ON quizzes(class_id);
CREATE INDEX idx_submissions_quiz ON quiz_submissions(quiz_id);
CREATE INDEX idx_submissions_student ON quiz_submissions(student_id);
CREATE INDEX idx_notes_user ON notes(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);

-- 9. Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 10. RLS Policies (Public Access untuk Demo)
-- USERS
CREATE POLICY "Allow public read access on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on users" ON users FOR UPDATE USING (true);

-- CLASSES
CREATE POLICY "Allow public read access on classes" ON classes FOR SELECT USING (true);
CREATE POLICY "Allow public insert on classes" ON classes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on classes" ON classes FOR UPDATE USING (true);

-- MATERIALS
CREATE POLICY "Allow public read access on materials" ON materials FOR SELECT USING (true);
CREATE POLICY "Allow public insert on materials" ON materials FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on materials" ON materials FOR UPDATE USING (true);

-- QUIZZES
CREATE POLICY "Allow public read access on quizzes" ON quizzes FOR SELECT USING (true);
CREATE POLICY "Allow public insert on quizzes" ON quizzes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on quizzes" ON quizzes FOR UPDATE USING (true);

-- QUIZ_SUBMISSIONS
CREATE POLICY "Allow public read access on quiz_submissions" ON quiz_submissions FOR SELECT USING (true);
CREATE POLICY "Allow public insert on quiz_submissions" ON quiz_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on quiz_submissions" ON quiz_submissions FOR UPDATE USING (true);

-- NOTES
CREATE POLICY "Allow public read access on notes" ON notes FOR SELECT USING (true);
CREATE POLICY "Allow public insert on notes" ON notes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on notes" ON notes FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on notes" ON notes FOR DELETE USING (true);

-- NOTIFICATIONS
CREATE POLICY "Allow public read access on notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Allow public insert on notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on notifications" ON notifications FOR UPDATE USING (true);
```

### 4️⃣ Seed Data (Optional)

Jika ingin data demo, jalankan SQL berikut:

```sql
-- Demo Teacher Account
INSERT INTO users (id, email, password, name, role, school)
VALUES ('teacher-1', 'guru@queez.com', 'password123', 'Ibu Sarah', 'teacher', 'SMP Negeri 1');

-- Demo Student Account
INSERT INTO users (id, email, password, name, role, school, grade, points)
VALUES ('student-1', 'murid@queez.com', 'password123', 'Budi Santoso', 'student', 'SMP Negeri 1', '8A', 850);

-- Demo Class
INSERT INTO classes (id, name, subject, description, teacher_id, class_code, student_ids)
VALUES ('class-1', 'Matematika 8A', 'Matematika', 'Kelas Matematika untuk siswa kelas 8A', 'teacher-1', 'MTK8A', ARRAY['student-1']);
```

### 5️⃣ Restart Development Server

Setelah setup selesai, restart server:

```bash
npm run dev
```

## ✅ Verifikasi Setup

1. Buka aplikasi di browser
2. Login dengan:
   - **Guru**: `guru@queez.com` / `password123`
   - **Murid**: `murid@queez.com` / `password123`
3. Pastikan data muncul di dashboard

## 🔒 Security Notes

- **RLS Policies** saat ini public untuk demo
- Untuk production, sesuaikan policies dengan authentication
- Jangan commit file `.env` ke git
- Gunakan service_role key hanya untuk admin tasks

## 🆘 Troubleshooting

**Error: "Supabase credentials are required"**
- Pastikan `.env` file sudah dibuat
- Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terisi
- Restart development server

**Error: "Failed to fetch"**
- Cek internet connection
- Cek Supabase project masih aktif
- Cek credentials benar

**Data tidak muncul**
- Pastikan RLS policies sudah di-enable
- Cek di Supabase Table Editor apakah data ada
- Cek browser console untuk error

## 📞 Support

Jika ada masalah, cek:
- Supabase Documentation: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
