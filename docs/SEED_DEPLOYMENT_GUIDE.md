# 🚀 راهنمای Deploy کردن داده‌های Production

این راهنما نحوه **export، commit، و deploy** یکباره داده‌های شما را توضیح می‌دهد.

---

## 📋 **مراحل کامل:**

### **مرحله 1️⃣: Export کردن داده‌های فعلی**

```bash
cd elevator-inquiry-nestjs

# Windows:
.\seeds\export-current-data.ps1

# Linux/Mac:
chmod +x seeds/export-current-data.sh
./seeds/export-current-data.sh
```

**خروجی:** فایل `seeds/current-data-backup.sql` ایجاد می‌شود

---

### **مرحله 2️⃣: تغییر نام فایل برای Production**

```bash
cd elevator-inquiry-nestjs/seeds
cp current-data-backup.sql production-seed-data.sql
```

یا در Windows:
```powershell
cd elevator-inquiry-nestjs\seeds
copy current-data-backup.sql production-seed-data.sql
```

---

### **مرحله 3️⃣: بررسی و Commit کردن**

```bash
# بررسی فایل
cat seeds/production-seed-data.sql

# اضافه کردن به git
git add elevator-inquiry-nestjs/seeds/production-seed-data.sql
git add elevator-inquiry-nestjs/seeds/run-once-seed.sh
git add elevator-inquiry-nestjs/seeds/migration-guard.sql

# Commit
git commit -m "Add production seed data for deployment"

# Push
git push origin main
```

---

### **مرحله 4️⃣: Deploy در سرور**

بعد از `git pull` در سرور:

```bash
cd elevator-inquiry-nestjs/seeds

# اجرای سریع با اطلاعات پیش‌فرض
chmod +x run-once-seed.sh
./run-once-seed.sh
```

**یا با environment variables:**

```bash
DB_HOST=localhost \
DB_PORT=5432 \
DB_NAME=Elevator \
DB_USER=postgres \
DB_PASSWORD=your_password \
./run-once-seed.sh
```

---

## 🔒 **مکانیزم محافظت از اجرای مجدد:**

### ✅ **چطور کار می‌کند؟**

1. اولین بار اجرا → داده‌ها بارگذاری می‌شوند ✓
2. یک رکورد در جدول `seed_migrations` ثبت می‌شود
3. دفعات بعدی → اسکریپت می‌گوید: "قبلاً اجرا شده" ✓

### 🔄 **اگر خواستید دوباره seed کنید:**

```bash
psql -U postgres -d Elevator -c "DELETE FROM seed_migrations WHERE migration_name = 'initial-production-data';"
./run-once-seed.sh
```

---

## 🎯 **اتوماتیک کردن در Deploy Script:**

### **اضافه کردن به `deploy-setup.sh`:**

```bash
# در فایل deploy-setup.sh این خطوط را اضافه کنید:

echo "🌱 بررسی و اجرای seed داده‌های اولیه..."
cd elevator-inquiry-nestjs/seeds
chmod +x run-once-seed.sh

# اجرای seed با اطلاعات از production.env
source ../production.env
DB_HOST=$DB_HOST \
DB_PORT=$DB_PORT \
DB_NAME=$DB_DATABASE \
DB_USER=$DB_USERNAME \
DB_PASSWORD=$DB_PASSWORD \
./run-once-seed.sh

cd ../..
```

---

## 📊 **بررسی موفقیت Seed:**

```bash
# اتصال به دیتابیس
psql -U postgres -d Elevator

# بررسی تعداد رکوردها
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM inquiries;
SELECT COUNT(*) FROM categories;

# بررسی seed migrations
SELECT * FROM seed_migrations;
```

---

## ⚠️ **نکات مهم:**

### ✅ **انجام دهید:**
- ✓ فایل `production-seed-data.sql` را قبل از commit بررسی کنید
- ✓ مطمئن شوید اطلاعات حساس (مثل passwords) hash شده‌اند
- ✓ یک backup از دیتابیس production بگیرید قبل از seed

### ❌ **انجام ندهید:**
- ✗ رمزهای عبور plain text را commit نکنید
- ✗ فایل seed را روی دیتابیسی که داده دارد اجرا نکنید (بدون بررسی)
- ✗ `production.env` را به git اضافه نکنید

---

## 🔐 **امنیت:**

### **1️⃣ حذف داده‌های حساس:**

قبل از commit، فایل `production-seed-data.sql` را باز کنید و:
- رمزهای عبور واقعی را با رمزهای hash شده جایگزین کنید
- شماره موبایل‌های واقعی را تغییر دهید (اختیاری)

### **2️⃣ استفاده از .gitignore:**

اگر نمی‌خواهید فایل seed را commit کنید، در `.gitignore` اضافه کنید:
```
# در .gitignore
elevator-inquiry-nestjs/seeds/production-seed-data.sql
elevator-inquiry-nestjs/seeds/*-backup.sql
```

و در سرور manually آپلود کنید.

---

## 📝 **مثال کامل Deploy Workflow:**

```bash
# 1️⃣ در سیستم Local
cd g:\Moein\Programming\Work\mecmodern-monorepo
cd elevator-inquiry-nestjs
.\seeds\export-current-data.ps1
cd seeds
copy current-data-backup.sql production-seed-data.sql

# 2️⃣ Commit & Push
git add seeds/production-seed-data.sql
git commit -m "Add production seed data"
git push origin main

# 3️⃣ در سرور
cd /var/www/mecmodern-monorepo
git pull origin main
cd elevator-inquiry-nestjs/seeds
chmod +x run-once-seed.sh
./run-once-seed.sh

# ✅ موفق! داده‌ها فقط یکبار بارگذاری شدند
```

---

## 🎉 **موفق باشید!**

حالا سیستم seed شما:
- ✅ فقط یکبار اجرا می‌شود
- ✅ از اجرای مجدد محافظت می‌کند
- ✅ قابل اتوماتیک کردن در deploy است
- ✅ قابل بازگشت (rollback) است

