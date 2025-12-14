# Setup Supabase untuk Queez Learning Platform

## 📋 Prerequisites

1. Akun Supabase (gratis di [supabase.com](https://supabase.com))
2. Node.js dan npm terinstall

## 🚀 Langkah-Langkah Setup

### 1. Buat Project Baru di Supabase

1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Klik "New Project"
3. Isi detail project:
   - **Name**: Queez Learning Platform
   - **Database Password**: Buat password yang kuat (simpan ini!)
   - **Region**: Pilih yang terdekat (misalnya: Southeast Asia - Singapore)
4. Klik "Create new project"
5. Tunggu beberapa menit sampai project selesai dibuat

### 2. Jalankan Database Schema

1. Di Supabase Dashboard, buka **SQL Editor** (ikon database di sidebar kiri)
2. Klik "New Query"
3. Copy seluruh isi file `/supabase/schema.sql`
4. Paste ke SQL Editor
5. Klik "Run" atau tekan Ctrl+Enter
6. Pastikan semua query berhasil (cek tidak ada error)

### 3. Seed Data Awal

1. Masih di SQL Editor, buat query baru
2. Copy seluruh isi file `/supabase/seed.sql`
3. Paste ke SQL Editor
4. Klik "Run" atau tekan Ctrl+Enter
5. Data seed akan diisi:
   - 1 Akun Guru (guru@queez.com)
   - 15 Akun Murid (murid@queez.com, dan lainnya)
   - 2 Kelas Matematika
   - 4 Materi
   - 6 Quiz dengan masing-masing 5 soal
   - Sample submissions dan notifications

### 4. Konfigurasi Environment Variables

1. Di Supabase Dashboard, klik **Settings** (icon gear) di sidebar kiri
2. Klik **API** di menu Settings
3. Copy **Project URL** dan **anon public** key

4. Di project Queez, buat file `.env` (copy dari `.env.example`):

```bash
cp .env.example .env
```

5. Edit file `.env` dan isi dengan credentials dari Supabase:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Install Dependencies

```bash
npm install @supabase/supabase-js
```

### 6. Test Koneksi

1. Restart development server:

```bash
npm run dev
```

2. Buka browser console (F12)
3. Cari log: `🔌 Data Service Mode: Supabase`
4. Jika muncul "Supabase", berarti koneksi berhasil!
5. Jika muncul "LocalStorage", cek kembali `.env` file

### 7. Login dan Test

Login dengan akun yang sudah di-seed:

**Akun Guru:**
- Email: `guru@queez.com`
- Password: `password123`

**Akun Murid:**
- Email: `murid@queez.com`
- Password: `password123`

## 🔍 Verifikasi Data

### Cek di Supabase Dashboard:

1. Buka **Table Editor** di sidebar
2. Pilih table (users, classes, quizzes, dll)
3. Lihat data yang sudah di-seed

### Cek di Application:

1. Login sebagai guru
2. Lihat daftar kelas (harus ada 2 kelas)
3. Buka salah satu kelas
4. Cek materials (harus ada 2 materi)
5. Cek quizzes (harus ada 3 quiz)
6. Login sebagai murid
7. Cek daftar kelas (harus join 2 kelas)

## 📊 Struktur Database

### Tables:
- `users` - User accounts (guru dan murid)
- `classes` - Kelas yang dibuat guru
- `class_students` - Relasi many-to-many antara class dan student
- `materials` - Materi pembelajaran
- `quizzes` - Quiz/Tugas
- `questions` - Soal-soal quiz
- `quiz_submissions` - Hasil pengerjaan quiz siswa
- `notes` - Catatan user
- `notifications` - Notifikasi user

### Views:
- `class_details` - Class dengan info teacher dan student count
- `quiz_details` - Quiz dengan info teacher dan question count
- `leaderboard` - Leaderboard quiz dengan ranking

## 🔐 Security (Row Level Security)

Database sudah dilengkapi dengan RLS policies:

- Users hanya bisa update data mereka sendiri
- Teachers bisa CRUD classes, materials, dan quizzes mereka
- Students bisa view semua data tapi hanya bisa create submissions
- Notifications dan notes hanya bisa diakses oleh owner

## 🔄 Sync Mode

Aplikasi menggunakan **hybrid sync mode**:

- **Jika Supabase configured**: Data disimpan ke Supabase + localStorage (backup)
- **Jika tidak configured**: Hanya menggunakan localStorage

Ini memastikan aplikasi tetap berfungsi meskipun offline atau Supabase down.

## 🐛 Troubleshooting

### "Data Service Mode: LocalStorage" padahal sudah set .env

**Solusi:**
1. Pastikan file `.env` ada di root project (sejajar dengan package.json)
2. Restart development server (`npm run dev`)
3. Hard refresh browser (Ctrl+Shift+R)
4. Cek nilai environment variable di console: `console.log(import.meta.env.VITE_SUPABASE_URL)`

### Query Error saat run schema.sql

**Solusi:**
1. Pastikan copy schema.sql dengan lengkap
2. Run script satu per satu jika perlu
3. Cek error message untuk detail

### Data tidak muncul setelah seed

**Solusi:**
1. Cek Table Editor apakah data ada
2. Clear browser cache dan localStorage
3. Re-run seed.sql
4. Cek RLS policies tidak terlalu ketat

### CORS Error

**Solusi:**
1. Pastikan menggunakan anon key yang benar
2. Cek Project Settings > API > Allowed domains
3. Tambahkan `localhost` ke allowed domains jika perlu

## 📝 Notes

- Semua data seed menggunakan ID yang sama dengan localStorage untuk konsistensi
- Password di database tidak di-hash (untuk demo saja, di production harus di-hash!)
- Timestamps menggunakan PostgreSQL `TIMESTAMPTZ` untuk timezone support
- JSONB digunakan untuk array data (answers, options) untuk query flexibility

## 🎯 Next Steps

Setelah setup berhasil:

1. Test semua fitur (login, create class, create quiz, submit quiz, dll)
2. Monitor Supabase Dashboard untuk usage
3. Setup backup database (optional)
4. Configure email notifications (optional)
5. Setup production deployment

## 💡 Tips

- Gunakan Supabase Studio untuk manage data secara visual
- Enable Database Webhooks untuk real-time features
- Use Supabase Storage untuk upload file materi
- Setup proper database backups di production

## 📞 Support

Jika ada masalah:
1. Cek Supabase Logs di Dashboard
2. Cek browser console untuk error messages
3. Verify API keys dan URL
4. Test koneksi dengan simple query di SQL Editor
