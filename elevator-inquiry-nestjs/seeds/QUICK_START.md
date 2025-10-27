# 🚀 راهنمای سریع Seed در سرور

## 🎯 **هدف:**
بارگذاری **یکباره** داده‌های شما در سرور بعد از deploy

---

## ⚡ **3 مرحله ساده:**

### **1️⃣ Export داده‌ها (Local):**

```bash
# Windows:
cd elevator-inquiry-nestjs
.\seeds\export-current-data.ps1

# Linux/Mac:
cd elevator-inquiry-nestjs
chmod +x seeds/export-current-data.sh
./seeds/export-current-data.sh
```

---

### **2️⃣ تغییر نام و Commit:**

```bash
cd elevator-inquiry-nestjs/seeds

# تغییر نام
cp current-data-backup.sql production-seed-data.sql

# Commit
git add production-seed-data.sql run-once-seed.sh
git commit -m "Add production seed data"
git push origin main
```

---

### **3️⃣ Deploy در سرور:**

```bash
# Pull changes
git pull origin main

# Run deploy (seed automatically runs)
./deploy-setup.sh
```

**یا اجرای دستی seed:**
```bash
cd elevator-inquiry-nestjs/seeds
chmod +x run-once-seed.sh
./run-once-seed.sh
```

---

## ✅ **تمام! داده‌ها فقط یکبار بارگذاری می‌شوند**

### 🔍 **بررسی موفقیت:**

```bash
psql -U postgres -d Elevator -c "SELECT * FROM seed_migrations;"
```

باید یک رکورد با نام `initial-production-data` ببینید.

---

## 🔄 **اگر خواستید دوباره seed کنید:**

```bash
psql -U postgres -d Elevator -c "DELETE FROM seed_migrations WHERE migration_name = 'initial-production-data';"
./run-once-seed.sh
```

---

## 📝 **نکات:**

- ✅ Seed فقط یکبار اجرا می‌شود (محافظت خودکار)
- ✅ در `deploy-setup.sh` اتوماتیک است
- ✅ اگر seed قبلاً اجرا شده، skip می‌شود
- ✅ امن و قابل بازگشت

---

**راهنمای کامل:** `SEED_DEPLOYMENT_GUIDE.md`

