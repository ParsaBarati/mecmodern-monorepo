# 🔧 رفع مشکل اتصال به PostgreSQL

## مشکل فعلی
Backend نمی‌تواند به PostgreSQL متصل شود:
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

این یعنی PostgreSQL در حال اجرا نیست یا به درستی پیکربندی نشده است.

---

## ✅ راه حل سریع (2 دقیقه)

### روی سرور (از طریق SSH):

```bash
# 1. برو به دایرکتوری پروژه
cd /home/swaggerlexaplus/mecmodern-monorepo

# 2. اسکریپت را قابل اجرا کن
chmod +x fix-postgres-connection.sh

# 3. اسکریپت را اجرا کن
sudo ./fix-postgres-connection.sh
```

این اسکریپت به صورت خودکار:
- ✅ بررسی می‌کند PostgreSQL در حال اجرا است یا نه
- ✅ اگر نیست، آن را راه‌اندازی می‌کند
- ✅ پورت 5432 را بررسی می‌کند
- ✅ اتصال به دیتابیس را تست می‌کند
- ✅ اگر دیتابیس وجود ندارد، آن را می‌سازد
- ✅ پسورد را تنظیم می‌کند
- ✅ Backend را restart می‌کند

---

## 🔍 بررسی دستی (اگر اسکریپت کار نکرد)

### 1. بررسی وضعیت PostgreSQL

```bash
# بررسی سرویس
sudo systemctl status postgresql
# یا
sudo systemctl status postgresql-15

# اگر در حال اجرا نیست، راه‌اندازی کن:
sudo systemctl start postgresql
# یا
sudo systemctl start postgresql-15

# فعال کردن برای راه‌اندازی خودکار
sudo systemctl enable postgresql
```

### 2. بررسی پورت 5432

```bash
# بررسی که PostgreSQL روی پورت 5432 در حال گوش دادن است
netstat -tuln | grep 5432
# یا
ss -tuln | grep 5432
```

### 3. تست اتصال به دیتابیس

```bash
# تست اتصال
PGPASSWORD=123456 psql -h localhost -U postgres -d Elevator -c "SELECT version();"
```

اگر خطا داد:
- دیتابیس وجود ندارد → `sudo -u postgres psql -c "CREATE DATABASE \"Elevator\";"`
- پسورد اشتباه است → `sudo -u postgres psql -c "ALTER USER postgres PASSWORD '123456';"`

### 4. Restart Backend

```bash
# Restart کردن backend
pm2 restart elevator-backend

# بررسی لاگ‌ها
pm2 logs elevator-backend --lines 20
```

---

## 🛠️ اگر PostgreSQL نصب نیست

اگر PostgreSQL اصلاً نصب نیست:

```bash
cd /home/swaggerlexaplus/mecmodern-monorepo
chmod +x setup-postgres.sh
sudo ./setup-postgres.sh
```

---

## ✅ بررسی نهایی

بعد از رفع مشکل، این دستورات را اجرا کن:

```bash
# 1. بررسی وضعیت PostgreSQL
sudo systemctl status postgresql

# 2. بررسی PM2
pm2 list

# 3. تست Backend API
curl http://localhost:5522/api/health

# 4. بررسی لاگ‌های Backend
pm2 logs elevator-backend --lines 10
```

اگر همه چیز درست باشد:
- ✅ PostgreSQL در حال اجرا است
- ✅ Backend در PM2 به صورت "online" است
- ✅ API پاسخ می‌دهد
- ✅ لاگ‌ها خطای اتصال ندارند

---

## 📞 اگر مشکل حل نشد

1. لاگ‌های PostgreSQL را بررسی کن:
   ```bash
   sudo journalctl -u postgresql -n 50
   ```

2. لاگ‌های Backend را بررسی کن:
   ```bash
   pm2 logs elevator-backend --err --lines 50
   ```

3. فایل pg_hba.conf را بررسی کن:
   ```bash
   sudo cat /var/lib/pgsql/data/pg_hba.conf
   # یا
   sudo cat /var/lib/pgsql/15/data/pg_hba.conf
   ```

4. بررسی کن که دیتابیس وجود دارد:
   ```bash
   sudo -u postgres psql -l
   ```

