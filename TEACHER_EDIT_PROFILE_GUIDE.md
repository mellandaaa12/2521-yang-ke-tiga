# 📝 Teacher Edit Profile - Complete Guide

## 🎯 Overview
Halaman Edit Profile memungkinkan guru untuk mengubah data profil mereka termasuk nama, email, nomor telepon, kata sandi, dan foto avatar.

---

## ✅ Features Implemented

### 1. **Editable Fields**
- ✅ **Nama Pengguna** - dapat diubah
- ✅ **E-Mail** - dapat diubah (dengan validasi unique)
- ✅ **Nomor Telepon** - dapat diubah
- ✅ **Kata Sandi** - dapat diubah dengan show/hide toggle
- ❌ **Jenis Akun** - TIDAK dapat diubah (readonly - permanent)

### 2. **Password Show/Hide**
- Icon mata (eye) untuk show password
- Icon mata coret (eye-slash) untuk hide password
- Sama seperti halaman login

### 3. **Avatar Upload**
- Klik avatar untuk upload foto
- Preview image sebelum save
- Support: JPG, PNG, GIF
- Max size: 5MB
- Otomatis ganti inisial jadi foto

### 4. **Auto-Save & Redirect**
- Klik "Simpan" → otomatis save ke database
- Auto redirect ke halaman profile
- Data langsung terupdate

---

## 🚀 How to Use

### **Step 1: Navigate to Edit Profile**
1. Login sebagai teacher
2. Di Dashboard, klik **avatar/nama** → ke Profile
3. Di Profile, klik button **"Edit"** → ke Edit Profile

### **Step 2: Edit Data**
```
1. Edit Nama: Ketik nama baru
2. Edit Email: Ketik email baru
3. Edit Telepon: Ketik nomor baru
4. Edit Password: 
   - Ketik password baru
   - Klik icon mata untuk show/hide
   - Kosongkan jika tidak ingin mengubah
5. Jenis Akun: Tidak bisa diubah (readonly)
```

### **Step 3: Upload Avatar**
```
1. Klik pada avatar (lingkaran dengan inisial)
2. Pilih foto dari komputer
3. Preview muncul otomatis
4. Foto akan di-upload saat klik "Simpan"
```

### **Step 4: Save Changes**
```
1. Klik button "Simpan" (warna biru)
2. Loading... "Menyimpan..."
3. Auto redirect ke halaman Profile
4. Data sudah terupdate!
```

---

## 📁 Files Created

### **Frontend (React + TypeScript)**
```
/pages/TeacherEditProfile.tsx    - Main edit profile page
/pages/TeacherProfile.tsx        - Updated with Edit button
/services/api.ts                 - Updated with updateProfile & uploadAvatar
/App.tsx                         - Updated with route /teacher/edit-profile
```

### **Backend (PHP)**
```
/backend-php/api/teacher/update-profile.php  - Update profile API
/backend-php/api/teacher/upload-avatar.php   - Upload avatar API
/backend-php/database_avatar_update.sql      - Add avatar column
```

---

## 🔄 Data Flow

### **1. Load Profile Data**
```
TeacherEditProfile.tsx
  ↓ (useEffect)
teacherAPI.getProfile()
  ↓
localStorage.getItem('user_data')
  ↓
Fill form dengan data existing
```

### **2. Save Profile Changes**
```
User klik "Simpan"
  ↓
handleSave()
  ↓
teacherAPI.updateProfile(data)
  ↓ (if DEMO_MODE)
Update localStorage
  ↓ (if PHP backend)
PUT /api/teacher/update-profile.php
  ↓
Update database MySQL
  ↓
navigate('/teacher/profile')
```

### **3. Upload Avatar**
```
User klik avatar
  ↓
fileInputRef.click()
  ↓
handleAvatarChange()
  ↓
Create preview (base64)
  ↓ (on save)
teacherAPI.uploadAvatar(file)
  ↓ (if DEMO_MODE)
URL.createObjectURL(file)
  ↓ (if PHP backend)
POST /api/teacher/upload-avatar.php
  ↓
Save to /uploads/avatars/
  ↓
Update users.avatar in database
```

---

## 🗄️ Database Schema

### **users table - Updated**
```sql
ALTER TABLE users 
ADD COLUMN avatar VARCHAR(255) DEFAULT NULL AFTER phone;
```

### **Updated user record**
```sql
SELECT id, name, email, phone, avatar, role 
FROM users 
WHERE id = ?;
```

---

## 🔐 Security Features

### **1. Authentication**
- ✅ Token verification (Bearer token)
- ✅ Role verification (must be teacher)
- ✅ Token expiry check

### **2. Validation**
```php
// Email uniqueness
SELECT id FROM users WHERE email = ? AND id != ?;

// File type validation
$allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

// File size validation
if ($file['size'] > 5 * 1024 * 1024) { // Max 5MB

// Password hashing
password_hash($data['password'], PASSWORD_DEFAULT);
```

### **3. File Upload Security**
- MIME type check
- File size limit (5MB)
- Unique filename (avatar_userid_timestamp.ext)
- Old avatar deletion

---

## 📊 Demo Mode

### **Current Demo Account**
```javascript
{
  name: 'Mellanda Kurniawati',
  email: 'demo.teacher@queez.com',
  password: 'teacher123',
  phone: '081234567890',
  role: 'teacher'
}
```

### **Demo Mode Behavior**
```javascript
// On save
localStorage.setItem('user_data', JSON.stringify(updatedData));

// Avatar
URL.createObjectURL(file) // temporary URL for demo

// Redirect
navigate('/teacher/profile') // with updated data
```

---

## 🎨 UI/UX Features

### **1. Input Fields**
- White background untuk editable fields
- Gray background untuk readonly field (Jenis Akun)
- Placeholder text untuk guidance

### **2. Password Field**
- Toggle icon di kanan field
- Opacity 0.6 normal, 1.0 on hover
- Click to toggle show/hide

### **3. Avatar Upload**
- Hover effect (scale 1.05)
- Overlay dengan icon camera
- Preview otomatis setelah pilih file

### **4. Save Button**
- Blue background (#4fb6e1)
- Hover: darker blue + translateY(-5px)
- Loading state: opacity 0.5, pointer-events none
- Text "Menyimpan..." saat saving

### **5. Sidebar Navigation**
- Konsisten dengan halaman lain
- Tooltips pada icons
- Hover effect naik ke atas
- Icon dashboard dapat kembali ke dashboard

---

## 🐛 Error Handling

### **Frontend**
```javascript
try {
  await teacherAPI.updateProfile(data);
  navigate('/teacher/profile');
} catch (error) {
  alert('Gagal menyimpan profile. Silakan coba lagi.');
}
```

### **Backend**
```php
// Email already exists
if ($stmt->fetch()) {
    echo json_encode([
        'message' => 'Email sudah digunakan oleh user lain'
    ]);
}

// File upload errors
if (!move_uploaded_file($file['tmp_name'], $filepath)) {
    echo json_encode([
        'message' => 'Gagal menyimpan file'
    ]);
}
```

---

## 🔧 PHP Backend Setup

### **1. Database Update**
```bash
# Run SQL update
mysql -u root -p queez_db < backend-php/database_avatar_update.sql
```

### **2. Create Upload Directory**
```bash
# Create directory
mkdir -p backend-php/uploads/avatars

# Set permissions
chmod 777 backend-php/uploads/avatars
```

### **3. PHP Configuration**
```ini
; php.ini
upload_max_filesize = 5M
post_max_size = 6M
file_uploads = On
```

---

## 🧪 Testing Guide

### **Test 1: Edit Name**
```
1. Klik Edit di profile
2. Ubah nama: "Mellanda Kurniawati" → "Mellanda K"
3. Klik Simpan
4. ✅ Redirect ke profile
5. ✅ Nama berubah jadi "Mellanda K"
```

### **Test 2: Edit Email**
```
1. Klik Edit
2. Ubah email: "demo.teacher@queez.com" → "newteacher@queez.com"
3. Klik Simpan
4. ✅ Email terupdate
5. ✅ Bisa login dengan email baru
```

### **Test 3: Change Password**
```
1. Klik Edit
2. Klik icon mata (show password)
3. Ketik password baru: "newpassword123"
4. Klik Simpan
5. ✅ Logout dan login dengan password baru
```

### **Test 4: Upload Avatar**
```
1. Klik Edit
2. Klik avatar
3. Pilih foto JPG/PNG (< 5MB)
4. ✅ Preview muncul
5. Klik Simpan
6. ✅ Redirect ke profile dengan foto baru
```

### **Test 5: Readonly Field**
```
1. Klik Edit
2. Coba ubah "Jenis Akun"
3. ✅ Field disabled, tidak bisa diubah
4. ✅ Background gray (readonly)
```

---

## 📝 API Endpoints

### **GET /api/teacher/profile.php**
```
Headers: Authorization: Bearer <token>
Response: { success: true, data: { name, email, phone, role } }
```

### **PUT /api/teacher/update-profile.php**
```
Headers: Authorization: Bearer <token>
Body: { name, email, phone, password? }
Response: { success: true, data: { updated_profile } }
```

### **POST /api/teacher/upload-avatar.php**
```
Headers: Authorization: Bearer <token>
Body: FormData with 'avatar' file
Response: { success: true, data: { avatar_url } }
```

---

## ✨ Summary

### **✅ Completed Features**
1. ✅ Edit Profile form dengan validasi
2. ✅ Password show/hide toggle
3. ✅ Avatar upload dengan preview
4. ✅ Auto-save & redirect
5. ✅ Readonly Jenis Akun field
6. ✅ Backend PHP API endpoints
7. ✅ Database avatar column
8. ✅ Demo mode support
9. ✅ Error handling
10. ✅ Consistent sidebar navigation

### **🎯 User Flow**
```
Profile → Edit → Change Data → Upload Avatar → Save → Profile (Updated)
```

### **🔒 Security**
- Token authentication
- Role-based access
- Email uniqueness validation
- Password hashing
- File upload security

---

**Semua sudah berfungsi dengan maksimal! 🎉**
