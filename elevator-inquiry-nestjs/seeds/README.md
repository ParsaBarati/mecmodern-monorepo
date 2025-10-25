# 📦 Export کردن داده‌های فعلی PostgreSQL

این راهنما به شما کمک می‌کند داده‌های موجود در PostgreSQL را export کنید.

## 🚀 روش استفاده:

### **Windows (PowerShell):**
```powershell
cd elevator-inquiry-nestjs
.\seeds\export-current-data.ps1
```

### **Linux/Mac (Bash):**
```bash
cd elevator-inquiry-nestjs
chmod +x seeds/export-current-data.sh
./seeds/export-current-data.sh
```

---

## 📁 فایل‌های خروجی:

بعد از اجرا، این فایل‌ها ایجاد می‌شوند:

1. **`seeds/current-data-backup.sql`** - فایل اصلی (همیشه جدیدترین)
2. **`seeds/backup-YYYY-MM-DD_HH-MM-SS.sql`** - نسخه پشتیبان با تاریخ

---

## 📊 داده‌های Export شده:

فایل شامل:
- ✅ تمام کاربران (جدول `users`)
- ✅ تمام استعلام‌ها (جدول `inquiries`)
- ✅ دستورات reset کردن sequences
- ✅ query های بررسی

---

## 🔄 بارگذاری در دیتابیس دیگر:

```bash
# روش 1: از طریق psql
psql -U postgres -d Elevator -f seeds/current-data-backup.sql

# روش 2: از طریق command line
PGPASSWORD=123456 psql -U postgres -d Elevator -f seeds/current-data-backup.sql
```

---

## ⚙️ تنظیمات:

اگر اطلاعات دیتابیس شما متفاوت است، فایل‌های script را ویرایش کنید:

```powershell
# در فایل export-current-data.ps1 یا .sh
$DB_USER = "postgres"      # نام کاربری
$DB_NAME = "Elevator"      # نام دیتابیس
$DB_PASSWORD = "123456"    # رمز عبور
$DB_HOST = "localhost"     # آدرس سرور
$DB_PORT = "5432"          # پورت
```

---

## ✅ موفق باشید!

حالا می‌توانید داده‌های خود را export و در جای دیگر import کنید! 🎉

