# ✅ BACKEND VERIFICATION GUIDE

## 🎯 **TUJUAN:**
Memastikan backend PHP API sudah berfungsi sebelum test frontend.

---

## 📋 **CHECKLIST VERIFIKASI:**

### **✅ Step 1: XAMPP/Apache Running**
```
1. Buka XAMPP Control Panel
2. Start Apache (harus hijau)
3. Start MySQL (harus hijau)
```

**Test:**
```
Buka browser: http://localhost/
Expected: XAMPP dashboard muncul
```

---

### **✅ Step 2: Database Exists**
```
1. Buka phpMyAdmin: http://localhost/phpmyadmin
2. Lihat di sidebar kiri
3. Cari database: queez_learning
```

**Jika tidak ada:**
```sql
CREATE DATABASE queez_learning;
```

---

### **✅ Step 3: Import NOTIFICATIONS_SETUP.sql**

#### **Via phpMyAdmin:**
```
1. Klik database "queez_learning"
2. Tab "Import"
3. Choose file: backend/database/NOTIFICATIONS_SETUP.sql
4. Click "Go"
5. Wait for "Import has been successfully finished"
```

#### **Via MySQL CLI:**
```bash
mysql -u root -p queez_learning < backend/database/NOTIFICATIONS_SETUP.sql
```

**Verify:**
```sql
-- Cek tabel ada
SHOW TABLES LIKE 'notifications';
-- Expected: notifications

-- Cek data ada
SELECT COUNT(*) as total FROM notifications;
-- Expected: 12

-- Cek data untuk teacher Mellanda
SELECT COUNT(*) as total FROM notifications WHERE teacher_id = 2;
-- Expected: 12
```

---

### **✅ Step 4: Verify File Structure**

Pastikan file-file ini ada di folder backend:

```
backend/
├── api/
│   └── teacher/
│       ├── test.php ✅ HARUS ADA
│       ├── notifications.php ✅ HARUS ADA
│       └── delete-notification.php ✅ HARUS ADA
└── database/
    └── NOTIFICATIONS_SETUP.sql ✅ HARUS ADA
```

**Cara Cek:**
1. Buka File Explorer
2. Navigate ke folder `backend/api/teacher/`
3. Pastikan ada 3 file: `test.php`, `notifications.php`, `delete-notification.php`

---

### **✅ Step 5: Test Backend API Endpoint**

#### **Test 1: Simple Test Endpoint**
```
Browser: http://localhost/queez-learning/backend/api/teacher/test.php

Expected Response:
{
  "success": true,
  "message": "Teacher API is working!",
  "timestamp": "2024-11-17 12:34:56"
}
```

**Jika Error 404:**
- Path backend salah
- Cek apakah folder `queez-learning` ada di `C:\xampp\htdocs\`
- Restart Apache

**Jika Blank/No Response:**
- Apache tidak running
- PHP tidak terinstall
- File `test.php` tidak ada

---

#### **Test 2: Notifications API (Without Token)**
```
Browser: http://localhost/queez-learning/backend/api/teacher/notifications.php

Expected Response:
{
  "success": false,
  "message": "No token provided"
}
```

**INI NORMAL!** Karena API butuh authentication token.

**Jika dapat response ini, artinya backend OK!**

---

### **✅ Step 6: Test with Token (Optional)**

Jika ingin test dengan token:

#### **6.1. Login untuk dapat token:**
```bash
curl -X POST http://localhost/queez-learning/backend/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "mellanda.kurniawati@teacher.com",
    "password": "queez2521"
  }'
```

Response akan berisi:
```json
{
  "success": true,
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc..." 
  }
}
```

#### **6.2. Copy token, test notifications:**
```bash
curl -X GET http://localhost/queez-learning/backend/api/teacher/notifications.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Expected:
```json
{
  "success": true,
  "data": {
    "notifications": [...12 items...],
    "unread_count": 8
  }
}
```

---

## ✅ **CHECKLIST FINAL:**

Pastikan semua ini **✅ CENTANG** sebelum test frontend:

- [ ] XAMPP Apache running (hijau)
- [ ] XAMPP MySQL running (hijau)
- [ ] Database `queez_learning` exists
- [ ] Table `notifications` ada dan berisi 12 rows
- [ ] File `test.php` exists
- [ ] File `notifications.php` exists
- [ ] File `delete-notification.php` exists
- [ ] Test endpoint return: `{"success": true, "message": "Teacher API is working!"}`
- [ ] Notifications endpoint return: `{"success": false, "message": "No token provided"}`

---

## ❌ **JIKA MASIH ERROR:**

### **Error: "Failed to fetch"**
**Penyebab:** Backend tidak accessible

**Fix:**
```
1. Cek XAMPP Apache running
2. Test endpoint: http://localhost/queez-learning/backend/api/teacher/test.php
3. Jika 404: Path salah atau file tidak ada
4. Jika blank: Apache tidak running
```

### **Error: "No token provided"**
**Ini BUKAN error!** Artinya API berfungsi, hanya perlu token.

**Fix:** Login dari frontend, token akan otomatis digunakan.

### **Error: "Database error"**
**Penyebab:** Database belum diimport

**Fix:**
```sql
-- Import ulang
SOURCE backend/database/NOTIFICATIONS_SETUP.sql;
```

---

## 🎉 **SUCCESS INDICATORS:**

Ketika semua OK, Anda akan lihat:

### **Test Endpoint:**
```
✅ http://localhost/queez-learning/backend/api/teacher/test.php
→ { "success": true, "message": "Teacher API is working!" }
```

### **Notifications Endpoint:**
```
✅ http://localhost/queez-learning/backend/api/teacher/notifications.php
→ { "success": false, "message": "No token provided" }
```

### **Database:**
```sql
✅ SELECT COUNT(*) FROM notifications;
→ 12 rows
```

---

## 🚀 **NEXT STEP:**

Setelah backend verified, baru test frontend:

```
1. Login: mellanda.kurniawati@teacher.com / queez2521
2. Dashboard: Badge "8" muncul (atau 0 jika API belum siap)
3. Click notification icon: 12 notifikasi tampil
4. Console: NO red errors
```

---

## 📞 **STILL STUCK?**

Jika sudah follow semua step tapi masih error:

1. Screenshot console browser (F12)
2. Screenshot Network tab (failed requests)
3. Verify file structure: `backend/api/teacher/` ada 3 file
4. Verify database: 12 rows in `notifications` table
5. Test endpoint manual di browser

---

**Backend verification complete! Lanjut ke frontend testing!** 🎉
