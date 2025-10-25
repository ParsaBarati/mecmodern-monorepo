# ✅ سیستم احراز هویت و مدیریت استعلام - پیاده‌سازی کامل شد

## 📋 خلاصه تغییرات

تمامی فیچرهای درخواستی با موفقیت پیاده‌سازی شدند:

### ✅ Frontend (React - User Side)
1. **صفحه ثبت نام**: `RegisterStep.js` - دریافت نام، نام خانوادگی و شماره موبایل
2. **سیستم OTP**: ارسال و تایید کد یکبار مصرف
3. **صفحه استعلام‌ها**: `InquiriesPage.js` - نمایش لیست استعلام‌ها و دکمه استعلام جدید
4. **Routing**: مسیریابی بین صفحات با React Router
5. **دکمه تکراری حذف شد**: دکمه "ارسال استعلام" از SummaryStep حذف شد

### ✅ Backend (NestJS)
1. **Auth Module**: مدیریت ثبت نام و احراز هویت
   - `auth.module.ts`
   - `auth.service.ts` - ارسال OTP، تایید OTP، صدور JWT
   - `auth.controller.ts` - API endpoints
   
2. **Inquiry Module**: مدیریت استعلام‌ها
   - `inquiry.module.ts`
   - `inquiry.service.ts` - ایجاد، دریافت و به‌روزرسانی استعلام‌ها
   - `inquiry.controller.ts` - API endpoints

3. **Entities**:
   - `user.entity.ts` - اطلاعات کاربر، OTP
   - `inquiry.entity.ts` - استعلام‌ها با شماره یکتا

### ✅ Admin Panel
1. **صفحه مدیریت استعلام‌ها** به‌روزرسانی شد:
   - نمایش لیست کامل استعلام‌ها
   - فیلتر بر اساس وضعیت
   - تغییر وضعیت استعلام
   - افزودن یادداشت ادمین

## 🚀 راه‌اندازی

### 1. Backend Setup

```bash
cd elevator-inquiry-nestjs
npm install @nestjs/jwt
npm run build
npm start
```

**توجه**: دیتابیس SQLite به‌طور خودکار جداول جدید را ایجاد می‌کند.

### 2. Frontend Setup

```bash
cd elevator-inquiry-react
npm start
```

### 3. Admin Panel

```bash
cd elevator-inquiry-admin
npm start
```

## 📡 API Endpoints

### User Authentication
- `POST /api/auth/send-otp` - ارسال OTP
  ```json
  {
    "firstName": "محمد",
    "lastName": "احمدی",
    "mobile": "09123456789"
  }
  ```

- `POST /api/auth/verify-otp` - تایید OTP
  ```json
  {
    "mobile": "09123456789",
    "otp": "123456"
  }
  ```

### Inquiries
- `POST /api/inquiries/create` - ثبت استعلام جدید (نیاز به Authorization header)
- `GET /api/inquiries/my-inquiries` - دریافت استعلام‌های کاربر
- `GET /api/inquiries/all` - دریافت همه استعلام‌ها (برای ادمین)
- `GET /api/inquiries/:id` - دریافت یک استعلام
- `PUT /api/inquiries/:id/status` - به‌روزرسانی وضعیت (برای ادمین)

## 🔐 احراز هویت

سیستم از JWT برای احراز هویت استفاده می‌کند:

1. کاربر OTP دریافت می‌کند
2. پس از تایید، JWT token صادر می‌شود
3. Token در localStorage ذخیره می‌شود
4. تمام درخواست‌های بعدی باید header زیر را داشته باشند:
   ```
   Authorization: Bearer <token>
   ```

## 📱 پیکربندی SMS

در فایل `auth.service.ts`، تابع `sendSMS` آماده است. برای فعال‌سازی:

### استفاده از کاوه‌نگار:
```typescript
const response = await axios.post(
  `https://api.kavenegar.com/v1/${process.env.KAVENEGAR_API_KEY}/sms/send.json`,
  {
    receptor: mobile,
    message: message,
  }
);
```

### متغیر محیطی:
در فایل `.env` اضافه کنید:
```
KAVENEGAR_API_KEY=your_api_key_here
JWT_SECRET=your_secret_key_here
```

## 🗄️ ساختار دیتابیس

### جدول users
- id (شناسه کاربر)
- firstName (نام)
- lastName (نام خانوادگی)
- mobile (شماره موبایل - یکتا)
- otpCode (کد OTP)
- otpExpiry (زمان انقضای OTP)
- isActive (فعال/غیرفعال)
- createdAt / updatedAt

### جدول inquiries
- id (شناسه)
- inquiryNumber (شماره استعلام یکتا - مثال: INQ-20240101-001)
- userId (شناسه کاربر)
- formData (JSON - تمام اطلاعات فرم)
- invoiceTypes (نوع درخواست‌ها)
- totalPrice (مبلغ کل)
- status (وضعیت: pending, in_progress, approved, rejected, completed)
- adminNote (یادداشت ادمین)
- createdAt / updatedAt

## 🎨 تجربه کاربری

### فلوی کاربر:
1. باز کردن سایت → صفحه ثبت نام
2. وارد کردن نام و شماره موبایل
3. دریافت و تایید OTP
4. هدایت به انتخاب نوع درخواست
5. تکمیل مراحل فرم
6. ارسال استعلام
7. هدایت به صفحه "استعلام‌های شما"
8. مشاهده لیست استعلام‌ها یا ثبت استعلام جدید

### فلوی ادمین:
1. ورود به پنل ادمین
2. مشاهده لیست استعلام‌ها
3. فیلتر بر اساس وضعیت
4. کلیک روی "ویرایش"
5. مشاهده جزئیات کامل
6. تغییر وضعیت و افزودن یادداشت
7. ذخیره تغییرات

## 🐛 دیباگ و مانیتورینگ

### لاگ‌های مهم:
- `✅ OTP sent successfully`
- `✅ OTP verified successfully`
- `✅ سرعت و قیمت خودکار تنظیم شد`

### مشاهده OTP در حالت توسعه:
در کنسول سرور پیام زیر نمایش داده می‌شود:
```
📱 OTP for 09123456789: کد تایید شما: 123456
```

## 🔄 وضعیت‌های استعلام

| وضعیت | توضیح | رنگ |
|-------|-------|-----|
| pending | در انتظار بررسی | زرد |
| in_progress | در حال بررسی | آبی |
| approved | تأیید شده | سبز |
| rejected | رد شده | قرمز |
| completed | تکمیل شده | بنفش |

## 📝 نکات مهم

1. **امنیت**: در production حتماً از HTTPS استفاده کنید
2. **JWT Secret**: کلید JWT را در production تغییر دهید
3. **OTP Expiry**: زمان انقضای OTP را در `auth.service.ts` تنظیم کنید (فعلاً 2 دقیقه)
4. **Rate Limiting**: برای جلوگیری از spam OTP، rate limiting اضافه کنید
5. **Database**: در production از PostgreSQL یا MySQL استفاده کنید

## ✨ ویژگی‌های اضافی قابل پیاده‌سازی

- [ ] ارسال ایمیل برای ادمین هنگام دریافت استعلام جدید
- [ ] نوتیفیکیشن برای کاربر هنگام تغییر وضعیت
- [ ] دانلود PDF از استعلام
- [ ] چت آنلاین بین کاربر و ادمین
- [ ] داشبورد آماری برای ادمین

## 🎉 همه چیز آماده است!

سیستم کامل شده و آماده استفاده است. برای تست:

1. Backend را اجرا کنید
2. Frontend را اجرا کنید  
3. یک استعلام جدید ثبت کنید
4. در Admin Panel وضعیت را تغییر دهید
5. در صفحه کاربر تغییرات را مشاهده کنید

**موفق باشید! 🚀**

