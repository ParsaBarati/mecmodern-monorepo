# رفع مشکل Dependencies

## مشکل
Next.js 14 با React 19 سازگار نیست. Next.js 14 نیاز به React 18 دارد اما پروژه از React 19 استفاده می‌کند.

## راه حل
Next.js به نسخه 15 آپدیت شد که از React 19 پشتیبانی می‌کند.

## تغییرات انجام شده

1. **Next.js آپدیت شد:**
   - `elevator-inquiry-react/package.json`: Next.js از `^14.2.0` به `^15.0.0`
   - `elevator-inquiry-admin/package.json`: Next.js از `^14.2.0` به `^15.0.0`

2. **فایل `.npmrc` ایجاد شد:**
   - `legacy-peer-deps=true` برای حل مشکلات peer dependencies

## نصب مجدد

حالا می‌توانید dependencies را نصب کنید:

```bash
npm run install:all
```

یا به صورت جداگانه:

```bash
# Root
npm install

# Backend
cd elevator-inquiry-nestjs
npm install

# Frontend
cd ../elevator-inquiry-react
npm install

# Admin
cd ../elevator-inquiry-admin
npm install
```

## نکات مهم

- Next.js 15 از React 19 پشتیبانی می‌کند
- فایل `.npmrc` در root برای حل مشکلات peer dependencies استفاده می‌شود
- اگر هنوز مشکل دارید، می‌توانید از `npm install --legacy-peer-deps` استفاده کنید

