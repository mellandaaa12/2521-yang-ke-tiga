# 🔧 TROUBLESHOOTING - Notification Error Fix

## ❌ Error: "Failed to fetch" pada notification count

### **ROOT CAUSE:**
Error ini terjadi karena backend PHP API belum accessible atau belum diimport ke database.

---

## ✅ **SOLUSI LENGKAP:**

### **Step 1: Setup Database**
```bash
# 1. Buka phpMyAdmin atau MySQL CLI
# 2. Pastikan database queez_learning sudah ada
# 3. Import file SQL

# Via MySQL CLI:
mysql -u root -p queez_learning < backend/database/NOTIFICATIONS_SETUP.sql

# Via phpMyAdmin:
# - Pilih database queez_learning
# - Tab Import
# - Choose file: backend/database/NOTIFICATIONS_SETUP.sql
# - Click Go
```

### **Step 2: Verifikasi Database**
```sql
-- Cek apakah tabel notifications ada
SHOW TABLES LIKE 'notifications';

-- Cek data di tabel notifications
SELECT COUNT(*) FROM notifications;
-- Expected: 12 rows

-- Cek notifikasi untuk teacher Mellanda (ID: 2)
SELECT * FROM notifications WHERE teacher_id = 2;
```

### **Step 3: Test Backend API**
```bash
# Test endpoint sederhana dulu
# Buka browser:
http://localhost/queez-learning/backend/api/teacher/test.php

# Expected Response:
{
  "success": true,
  "message": "Teacher API is working!",
  "timestamp": "2024-11-17 12:34:56"
}
```

### **Step 4: Test Notifications API**
```bash
# CARA 1: Via browser (hanya untuk cek CORS)
http://localhost/queez-learning/backend/api/teacher/notifications.php

# Expected Response (tanpa auth):
{
  "success": false,
  "message": "No token provided"
}

# Ini NORMAL karena butuh authentication token!
```

### **Step 5: Test dengan Token**
```bash
# CARA 2: Via Postman atau curl (dengan token)
# 1. Login dulu untuk dapatkan token:

curl -X POST http://localhost/queez-learning/backend/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "mellanda.kurniawati@teacher.com",
    "password": "queez2521"
  }'

# Response akan ada: "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."

# 2. Copy token, lalu test notifications:
curl -X GET http://localhost/queez-learning/backend/api/teacher/notifications.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Expected Response:
{
  "success": true,
  "data": {
    "notifications": [...],
    "unread_count": 8
  }
}
```

---

## 🔍 **COMMON ISSUES & FIXES:**

### **Issue 1: CORS Error**
```
Error: Access to fetch... has been blocked by CORS policy
```

**Fix:**
Pastikan file PHP sudah ada header CORS:
```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
```

### **Issue 2: 404 Not Found**
```
Error: HTTP error! status: 404
```

**Fix:**
- Cek path backend benar: `http://localhost/queez-learning/backend/api/teacher/notifications.php`
- Pastikan file ada di folder backend
- Restart Apache/XAMPP

### **Issue 3: Database Connection Error**
```
Error: Database error: SQLSTATE[HY000] [1049] Unknown database 'queez_learning'
```

**Fix:**
```sql
-- Buat database dulu
CREATE DATABASE queez_learning;

-- Lalu import NOTIFICATIONS_SETUP.sql
```

### **Issue 4: Authentication Error**
```
Error: Invalid token / Unauthorized
```

**Fix:**
- Login ulang untuk refresh token
- Cek localStorage ada `auth_token`
- Clear cache & cookies browser

### **Issue 5: Empty Notifications**
```
Response: { "notifications": [], "unread_count": 0 }
```

**Fix:**
```sql
-- Import ulang demo data
SOURCE backend/database/NOTIFICATIONS_SETUP.sql;

-- Atau manual insert:
INSERT INTO notifications (teacher_id, student_id, course_id, type, title, message, is_read, created_at)
VALUES (2, 3, 1, 'assignment_completed', 'Test Notification', 'This is a test', 0, NOW());
```

---

## 🎯 **TESTING CHECKLIST:**

Ikuti checklist ini untuk memastikan semua OK:

### **✅ Backend:**
- [ ] XAMPP/Apache running
- [ ] MySQL service running
- [ ] Database `queez_learning` exists
- [ ] Tabel `notifications` ada dan berisi 12 rows
- [ ] File `/backend/api/teacher/notifications.php` exists
- [ ] File `/backend/api/teacher/delete-notification.php` exists
- [ ] Test endpoint `/test.php` return success

### **✅ Frontend:**
- [ ] React dev server running (`npm run dev`)
- [ ] Login sebagai teacher berhasil
- [ ] localStorage ada `auth_token` dan `user_data`
- [ ] Console browser tidak ada error merah
- [ ] Network tab: request ke notifications.php berhasil (status 200)

### **✅ Database:**
- [ ] Tabel `notifications` ada
- [ ] Teacher Mellanda (id: 2) ada di `users`
- [ ] Student Yoon/Siti (id: 3) ada di `users`
- [ ] Courses (id: 1, 2) ada di `courses`
- [ ] Foreign keys valid (no orphan records)

---

## 🚨 **EMERGENCY FIX:**

Jika masih error setelah semua step di atas:

### **1. Force Reload Everything**
```bash
# Stop semua service
# Restart XAMPP
# Clear browser cache (Ctrl+Shift+Delete)
# Restart React dev server (Ctrl+C, npm run dev)
```

### **2. Recreate Database**
```sql
-- DROP semua dan buat ulang
DROP DATABASE IF EXISTS queez_learning;
CREATE DATABASE queez_learning;

-- Import COMPLETE_SETUP.sql (semua data)
SOURCE backend/database/COMPLETE_SETUP.sql;

-- Import NOTIFICATIONS_SETUP.sql (notifikasi)
SOURCE backend/database/NOTIFICATIONS_SETUP.sql;
```

### **3. Login Fresh**
```bash
# 1. Logout dari aplikasi
# 2. Clear localStorage (F12 → Application → Local Storage → Clear All)
# 3. Login ulang dengan: mellanda.kurniawati@teacher.com / queez2521
# 4. Check badge notifikasi muncul
```

---

## 📊 **HOW TO DEBUG:**

### **Console Browser (F12):**
```javascript
// Cek localStorage
console.log('Token:', localStorage.getItem('auth_token'));
console.log('User:', JSON.parse(localStorage.getItem('user_data')));

// Cek API response di Network tab
// Filter: XHR
// Look for: notifications.php
// Status: should be 200
// Response: should have "success": true
```

### **Backend PHP Logs:**
```php
// Tambahkan di notifications.php untuk debug:
error_log('Teacher ID: ' . $teacher_id);
error_log('Notifications count: ' . count($notifications));

// Check PHP error log:
// XAMPP: C:\xampp\apache\logs\error.log
```

---

## ✅ **FINAL VERIFICATION:**

Setelah semua fix, verify dengan:

1. **Login Teacher:**
   - Email: `mellanda.kurniawati@teacher.com`
   - Password: `queez2521`

2. **Dashboard:**
   - Badge merah di icon notifikasi: **8**
   - Console log: `📬 Notification count response: { success: true, data: {...} }`

3. **Notifications Page:**
   - Click icon notifikasi
   - Muncul 12 notifikasi
   - No error di console

4. **Delete Functionality:**
   - Click "Delete"
   - Click trash icon
   - Click "Done"
   - Notifikasi terhapus
   - Badge count berkurang

---

## 📞 **STILL STUCK?**

Jika masih error, screenshot ini dan share:

1. **Browser Console (F12):**
   - Tab Console: error messages
   - Tab Network: failed requests (red)

2. **Backend:**
   - PHP error log
   - MySQL error (if any)

3. **Database:**
   ```sql
   SELECT COUNT(*) FROM notifications;
   SELECT * FROM notifications WHERE teacher_id = 2 LIMIT 1;
   ```

4. **File Structure:**
   ```
   backend/
   ├── api/
   │   └── teacher/
   │       ├── test.php ← should exist
   │       ├── notifications.php ← should exist
   │       └── delete-notification.php ← should exist
   └── database/
       └── NOTIFICATIONS_SETUP.sql ← should exist
   ```

---

## 🎉 **SUCCESS INDICATORS:**

Ketika semua berhasil, Anda akan lihat:

✅ Dashboard teacher: Badge **8** di icon notifikasi
✅ Console log: **NO red errors**
✅ Network tab: `notifications.php` status **200 OK**
✅ Notifications page: **12 notifikasi** tampil
✅ Delete mode: **Trash icon** muncul
✅ Done button: **Notifikasi terhapus** dari list

**Good luck! 🚀**
