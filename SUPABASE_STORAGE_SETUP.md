# 🗄️ SUPABASE STORAGE SETUP GUIDE - QUEEZ

## 📋 OVERVIEW

Guide ini akan membantu Anda setup Supabase Storage untuk fitur upload file (PDF, PPT, DOC, Images) di aplikasi Queez.

---

## 🎯 MENGAPA PERLU STORAGE?

Storage digunakan untuk:
- ✅ Upload file materi (PDF, PPT, DOC, Images)
- ✅ Preview file langsung di browser
- ✅ Public URL untuk akses file
- ✅ Unlimited storage (sesuai plan Supabase)

---

## 🚀 LANGKAH-LANGKAH SETUP

### 1️⃣ **Login ke Supabase Dashboard**

1. Buka: https://app.supabase.com
2. Login dengan akun Anda
3. Pilih project **2521 Learning** / **Queez**

---

### 2️⃣ **Buka Storage Section**

1. Di sidebar kiri, klik **"Storage"**
2. Anda akan melihat halaman Storage Management

---

### 3️⃣ **Create Bucket untuk Materials**

#### **Bucket #1: `materials`**

1. Klik tombol **"New bucket"** atau **"Create a new bucket"**
2. Isi form dengan:
   ```
   Name: materials
   Public bucket: ✅ (CENTANG/CHECK)
   File size limit: 10 MB
   Allowed MIME types: (kosongkan untuk allow all)
   ```
3. Klik **"Create bucket"**
4. Bucket `materials` akan muncul di list

#### **Screenshot Expected:**
```
┌──────────────────────────────────┐
│  Storage                          │
├──────────────────────────────────┤
│  📦 materials        (Public)     │
│     10 MB limit                   │
└──────────────────────────────────┘
```

---

### 4️⃣ **Create Bucket untuk Files (Optional)**

Jika Anda ingin bucket terpisah untuk file types lain:

#### **Bucket #2: `files`**

1. Klik **"New bucket"** lagi
2. Isi form:
   ```
   Name: files
   Public bucket: ✅ (CENTANG/CHECK)
   File size limit: 10 MB
   Allowed MIME types: (kosongkan)
   ```
3. Klik **"Create bucket"**

---

### 5️⃣ **Verify Bucket Settings**

#### **Check Public Access:**

1. Klik bucket **`materials`**
2. Klik **"Policies"** tab
3. Pastikan ada policy untuk public access:
   ```
   ✅ Allow public read access
   ✅ Allow authenticated users to upload
   ```

#### **If No Policies Exist, Create Them:**

**Policy 1: Public Read Access**
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'materials' );
```

**Policy 2: Authenticated Upload**
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'materials' 
  AND auth.role() = 'authenticated'
);
```

**Policy 3: Authenticated Delete**
```sql
CREATE POLICY "Authenticated users can delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'materials' 
  AND auth.role() = 'authenticated'
);
```

---

### 6️⃣ **Test Upload via Dashboard**

1. Klik bucket **`materials`**
2. Klik **"Upload file"**
3. Upload file test (PDF, image, dll)
4. File akan muncul di bucket
5. Klik file → Copy public URL
6. Paste URL di browser → File harus bisa diakses

#### **Expected URL Format:**
```
https://[PROJECT_ID].supabase.co/storage/v1/object/public/materials/[filename]
```

---

## ✅ VERIFICATION CHECKLIST

Sebelum lanjut, pastikan:

- [ ] ✅ Bucket `materials` sudah dibuat
- [ ] ✅ Bucket setting: **Public = true**
- [ ] ✅ File size limit: **10 MB**
- [ ] ✅ Policies sudah setup (public read, authenticated upload)
- [ ] ✅ Test upload berhasil
- [ ] ✅ Public URL bisa diakses di browser

---

## 🔧 TROUBLESHOOTING

### ❌ Error: "Bucket not found"

**Solusi:**
1. Pastikan bucket `materials` sudah dibuat
2. Check spelling (harus lowercase)
3. Refresh halaman Storage di dashboard
4. Restart aplikasi

### ❌ Error: "Access denied"

**Solusi:**
1. Pastikan bucket setting: **Public = true**
2. Check policies (CREATE POLICY di atas)
3. Pastikan user sudah login (authenticated)

### ❌ Error: "File too large"

**Solusi:**
1. Check file size limit di bucket settings
2. Naikkan limit jika perlu (max 50 MB recommended)
3. Compress file jika terlalu besar

### ❌ Public URL tidak bisa diakses

**Solusi:**
1. Pastikan bucket = **Public**
2. Check policy "Public Access" sudah ada
3. Tunggu beberapa detik (propagation delay)
4. Clear browser cache

---

## 📊 BUCKET STRUCTURE

```
materials/
├── pdfs/
│   ├── materi-matematika.pdf
│   ├── materi-fisika.pdf
│   └── ...
├── images/
│   ├── diagram-1.png
│   ├── chart-2.jpg
│   └── ...
├── documents/
│   ├── presentasi.pptx
│   ├── worksheet.docx
│   └── ...
└── ...
```

**Auto-organized by upload function!**

---

## 🎓 USAGE IN CODE

### Upload File:
```typescript
import { uploadFileToStorage } from './services/supabase';

const result = await uploadFileToStorage(
  file,                    // File object
  `pdfs/${file.name}`,     // Path in bucket
  'materials'              // Bucket name
);

if (result.url) {
  console.log('✅ File uploaded:', result.url);
} else {
  console.error('❌ Upload failed:', result.error);
}
```

### Delete File:
```typescript
import { deleteFileFromStorage } from './services/supabase';

await deleteFileFromStorage('pdfs/materi.pdf', 'materials');
```

---

## 📝 BUCKET RECOMMENDATIONS

### **Production:**
```
materials/     → Public, 10 MB, PDF/DOC/PPT/Images
avatars/       → Public, 2 MB, Images only
attachments/   → Private, 50 MB, All files
```

### **Development:**
```
materials/     → Public, 10 MB, All files (for testing)
```

---

## 🚨 IMPORTANT NOTES

### **Security:**
- ✅ Always use **policies** to control access
- ✅ Never store sensitive data in public buckets
- ✅ Validate file types before upload
- ✅ Set appropriate file size limits

### **Performance:**
- ✅ Use CDN URLs for faster access
- ✅ Compress images before upload
- ✅ Delete unused files regularly
- ✅ Monitor storage usage

### **Best Practices:**
- ✅ Organize files in folders (pdfs/, images/, etc)
- ✅ Use meaningful file names
- ✅ Add timestamps to prevent overwrites
- ✅ Keep track of uploaded files in database

---

## 📚 HELPFUL LINKS

- 📖 Supabase Storage Docs: https://supabase.com/docs/guides/storage
- 📖 Storage Policies: https://supabase.com/docs/guides/storage/security/access-control
- 📖 File Upload: https://supabase.com/docs/guides/storage/uploads
- 🎥 Video Tutorial: https://www.youtube.com/watch?v=J9mTPY8rIXE

---

## ✅ SETUP COMPLETE!

Setelah mengikuti guide ini:
- ✅ Storage bucket sudah siap
- ✅ File upload akan berfungsi
- ✅ File preview akan muncul
- ✅ Tidak ada lagi error "Bucket not found"

**Happy coding! 🚀**

---

## 🆘 NEED HELP?

Jika masih ada masalah:
1. Check console log (F12) untuk error details
2. Verify bucket settings di Supabase Dashboard
3. Test upload manual di dashboard dulu
4. Check Supabase project status (tidak maintenance)

---

*Last updated: 2024*
