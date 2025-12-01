# راهنمای اجرای پروژه

این پروژه شامل سه بخش اصلی است:
- **Backend (NestJS)**: پورت 5522
- **Frontend (Next.js - کاربر)**: پورت 3355
- **Admin (Next.js - ادمین)**: پورت 4468

## 🚀 اجرای سریع

### روش 1: استفاده از npm (پیشنهادی)

```bash
# از دایرکتوری root پروژه
npm run dev
```

این دستور همه سرویس‌ها را به صورت همزمان اجرا می‌کند.

### روش 2: استفاده از اسکریپت PowerShell (Windows)

```powershell
.\start-all.ps1
```

### روش 3: استفاده از اسکریپت Bash (Linux/Mac)

```bash
chmod +x start-all.sh
./start-all.sh
```

## 📋 دستورات مفید

### نصب همه dependencies
```bash
npm run install:all
```

### اجرای جداگانه هر سرویس

```bash
# Backend
npm run backend

# Frontend (کاربر)
npm run frontend

# Admin
npm run admin
```

### Build برای production
```bash
npm run build
```

## 🌐 آدرس‌های دسترسی

بعد از اجرا، می‌توانید به آدرس‌های زیر دسترسی داشته باشید:

- **Backend API**: http://localhost:5522
- **Frontend (کاربر)**: http://localhost:3355
- **Admin Panel**: http://localhost:4468

## 🔐 اطلاعات ورود پیش‌فرض

### Admin Panel
- **Email**: admin@elevator.com
- **Password**: admin123

## ⚙️ متغیرهای محیطی

برای تنظیم URL API، می‌توانید فایل `.env.local` در هر پروژه ایجاد کنید:

### Frontend (elevator-inquiry-react/.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5522
```

### Admin (elevator-inquiry-admin/.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5522
```

## 🛠️ عیب‌یابی

### مشکل: پورت در حال استفاده است
اگر پورتی در حال استفاده است، می‌توانید:
1. پروسه‌ای که از پورت استفاده می‌کند را ببندید
2. یا پورت را در تنظیمات تغییر دهید

### مشکل: Dependencies نصب نشده
```bash
npm run install:all
```

### مشکل: Backend اجرا نمی‌شود
1. مطمئن شوید PostgreSQL در حال اجرا است
2. تنظیمات دیتابیس را در `elevator-inquiry-nestjs/.env` بررسی کنید

## 📝 نکات

- برای توقف همه سرویس‌ها، `Ctrl+C` را در ترمینال فشار دهید
- در development mode، تغییرات به صورت خودکار reload می‌شوند
- لاگ‌های هر سرویس با رنگ متفاوت نمایش داده می‌شوند:
  - 🔵 آبی: Backend
  - 🟢 سبز: Frontend
  - 🟡 زرد: Admin

