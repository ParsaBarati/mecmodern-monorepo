# راهنمای میگرت به Next.js

این پروژه از Create React App به Next.js میگرت شده است.

## تغییرات انجام شده

### اپلیکیشن کاربر (elevator-inquiry-react)

1. **ساختار Next.js ایجاد شد:**
   - `app/` directory با App Router
   - `app/layout.tsx` - Layout اصلی
   - `app/page.tsx` - صفحه اصلی
   - `app/inquiry/new/page.tsx` - صفحه استعلام جدید

2. **کامپوننت‌ها:**
   - `src/components/pages/InquiriesPage.tsx` - تبدیل شده به Next.js
   - استفاده از `useRouter` از `next/navigation` به جای `useNavigate`

3. **پیکربندی:**
   - `next.config.js` - پیکربندی Next.js
   - `tsconfig.json` - پیکربندی TypeScript
   - `package.json` - به‌روزرسانی وابستگی‌ها

### اپلیکیشن ادمین (elevator-inquiry-admin)

1. **ساختار Next.js ایجاد شد:**
   - `app/` directory با App Router
   - `app/layout.tsx` - Layout اصلی
   - `app/login/page.tsx` - صفحه لاگین
   - `app/admin/` - صفحات ادمین با layout مشترک

2. **صفحات ادمین:**
   - `/admin` - Dashboard
   - `/admin/inquiries` - استعلام‌ها
   - `/admin/users` - کاربران
   - `/admin/categories` - دسته‌بندی‌ها
   - `/admin/category/[id]` - نمایش دسته‌بندی
   - `/admin/formulas` - فرمول‌ها
   - `/admin/components` - کامپوننت‌ها

3. **کامپوننت‌ها:**
   - تمام صفحات به `src/components/pages/` منتقل شدند
   - استفاده از `useRouter` از `next/navigation`
   - `CategoryView` حالا `categoryId` را به عنوان prop دریافت می‌کند

## نصب و راه‌اندازی

### اپلیکیشن کاربر

```bash
cd elevator-inquiry-react
npm install
npm run dev  # اجرا روی پورت 3355
```

### اپلیکیشن ادمین

```bash
cd elevator-inquiry-admin
npm install
npm run dev  # اجرا روی پورت 4468
```

## متغیرهای محیطی

برای هر دو اپلیکیشن، می‌توانید از متغیرهای محیطی استفاده کنید:

```env
NEXT_PUBLIC_API_URL=http://localhost:5522
```

یا در فایل `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5522
```

## تغییرات مهم

1. **Routing:**
   - از `react-router-dom` به Next.js App Router تغییر کرد
   - استفاده از `useRouter` از `next/navigation`
   - استفاده از `useParams` از `next/navigation` (در صفحات dynamic)

2. **Environment Variables:**
   - از `REACT_APP_*` به `NEXT_PUBLIC_*` تغییر کرد
   - پشتیبانی از هر دو برای سازگاری

3. **Client Components:**
   - تمام کامپوننت‌هایی که از hooks استفاده می‌کنند باید `'use client'` داشته باشند

4. **Styled Components:**
   - استفاده از `StyledComponentsRegistry` برای SSR

## نکات مهم

- فایل‌های قدیمی React Router هنوز در `src/pages/` موجود هستند
- کامپوننت‌های جدید در `src/components/pages/` هستند
- برای build production از `npm run build` استفاده کنید
- برای اجرای production از `npm start` استفاده کنید

## مشکلات احتمالی

اگر با خطا مواجه شدید:

1. مطمئن شوید که تمام dependencies نصب شده‌اند
2. فایل `.env.local` را بررسی کنید
3. مطمئن شوید که backend در حال اجرا است
4. Console را برای خطاها بررسی کنید

