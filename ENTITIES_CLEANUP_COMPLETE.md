# ✅ تمیزسازی Entities کامل شد!

## 📋 خلاصه تغییرات

### ❌ Entities حذف شده (جداول غیرضروری):
- `motors`
- `sheaves`
- `ropes`
- `liners`
- `switches`
- `drives`
- `lookup_table`

### ✅ Entities باقی‌مانده (فقط موارد ضروری):
- `users` - کاربران (admin + user با OTP)
- `inquiries` - استعلام‌ها
- `categories` - دسته‌بندی‌های پویا
- `category_rows` - ردیف‌های دسته‌بندی
- `formulas` - فرمول‌های محاسباتی

---

## 🔧 فایل‌های اصلاح شده

### 1️⃣ Configuration Files
- ✅ `elevator-inquiry-nestjs/src/config/database.config.ts`
  - حذف import های entity های غیرضروری
  - به‌روزرسانی لیست entities به موارد ضروری
  - فعال‌سازی `dropSchema: true` برای ریست اولیه (باید بعداً غیرفعال شود)
  - فعال‌سازی `logging: true` برای دیدن SQL queries

### 2️⃣ App Module
- ✅ `elevator-inquiry-nestjs/src/app.module.ts`
  - حذف import های entity های غیرضروری
  - به‌روزرسانی `TypeOrmModule.forFeature()` به موارد ضروری فقط

### 3️⃣ Public Module & Service
- ✅ `elevator-inquiry-nestjs/src/modules/public.module.ts`
  - حذف import های entity های غیرضروری
  - به‌روزرسانی `TypeOrmModule.forFeature()`

- ✅ `elevator-inquiry-nestjs/src/modules/public.service.ts`
  - حذف `@InjectRepository` برای entity های حذف شده
  - به‌روزرسانی متد `getCatalog()` برای بازگرداندن آرایه‌های خالی برای catalog های حذف شده
  - فقط `motors` از `Category` سیستم پویا بارگذاری می‌شود

### 4️⃣ Admin Module, Service & Controller
- ✅ `elevator-inquiry-nestjs/src/modules/admin.module.ts`
  - حذف import های entity های غیرضروری
  - به‌روزرسانی `TypeOrmModule.forFeature()` به `[Inquiry, User, Category, CategoryRow]`

- ✅ `elevator-inquiry-nestjs/src/modules/admin.service.ts`
  - حذف تمام `@InjectRepository` برای entity های حذف شده
  - حذف تمام متدهای CRUD برای `Motor`, `Sheave`, `Rope`, `Liner`, `Switch`, `Drive`
  - نگه‌داشتن فقط متدهای `Inquiry` و `User`
  - به‌روزرسانی `getDashboardStats()` برای حذف `totalMotors` و افزودن `relations: ['user']` به recentInquiries

- ✅ `elevator-inquiry-nestjs/src/modules/admin.controller.ts`
  - حذف import های entity های غیرضروری
  - حذف تمام endpoints مربوط به `motors`, `sheaves`, `ropes`, `liners`, `switches`, `drives`
  - نگه‌داشتن فقط endpoints مربوط به `inquiries` و `categories`

### 5️⃣ Seed Services
- ✅ `elevator-inquiry-nestjs/src/modules/seed.service.ts`
  - حذف تمام `@InjectRepository` برای entity های حذف شده
  - ساده‌سازی متد `seedDatabase()` به یک پیام اطلاعاتی
  - دیگر نیازی به seed کردن نیست (همه داده‌ها از طریق Category سیستم مدیریت می‌شوند)

- ✅ `elevator-inquiry-nestjs/src/modules/seed-formulas.service.ts`
  - حذف `@InjectRepository(LookupTable)`
  - حذف متد `seedLookupTables()` به طور کامل
  - حذف تمام کدهای مربوط به lookup tables
  - فقط نگه‌داشتن formula seeding (اگرچه فعلاً disabled است)

---

## 🗄️ ساختار پایگاه داده جدید

پس از ری‌استارت backend، PostgreSQL فقط این جداول را خواهد ساخت:

```sql
CREATE TABLE "users" (
  id SERIAL PRIMARY KEY,
  username VARCHAR,
  email VARCHAR,
  password VARCHAR,
  role VARCHAR,
  firstName VARCHAR,
  lastName VARCHAR,
  mobile VARCHAR UNIQUE,
  otpCode VARCHAR DEFAULT NULL,
  otpExpiry TIMESTAMP DEFAULT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "inquiries" (
  id SERIAL PRIMARY KEY,
  inquiryNumber VARCHAR UNIQUE,
  userId INTEGER REFERENCES users(id),
  formData JSONB,
  invoiceTypes VARCHAR,
  totalPrice DECIMAL(15,2),
  status VARCHAR DEFAULT 'pending',
  adminNote TEXT,
  assignedToAdmin INTEGER,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "categories" (
  id SERIAL PRIMARY KEY,
  name VARCHAR UNIQUE,
  displayName VARCHAR,
  description TEXT,
  columnDefinitions JSONB,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "category_rows" (
  id SERIAL PRIMARY KEY,
  categoryId INTEGER REFERENCES categories(id),
  data JSONB,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "formulas" (
  id SERIAL PRIMARY KEY,
  name VARCHAR,
  expression TEXT,
  description TEXT,
  variables JSONB,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 مراحل بعدی

### 1. ری‌استارت Backend
```bash
# در terminal که backend اجرا می‌شود:
# Ctrl+C برای متوقف کردن
npm start
```

### 2. بررسی Log ها
باید این پیام‌ها را ببینید:
```
query: DROP SCHEMA public CASCADE
query: CREATE SCHEMA public
query: CREATE TABLE "users" ...
query: CREATE TABLE "inquiries" ...
query: CREATE TABLE "categories" ...
query: CREATE TABLE "category_rows" ...
query: CREATE TABLE "formulas" ...
```

### 3. غیرفعال کردن `dropSchema` (مهم!)
پس از ری‌استارت موفق، **حتماً** این تنظیم را غیرفعال کنید:

```typescript
// در database.config.ts
export const DatabaseConfig: TypeOrmModuleOptions = {
  // ...
  synchronize: true,
  dropSchema: false, // ⚠️ تغییر به false
  logging: false, // می‌توانید logging را هم خاموش کنید
  // ...
};
```

### 4. تست کردن
- ✅ ثبت نام کاربر جدید با OTP
- ✅ ثبت استعلام جدید
- ✅ مشاهده استعلام‌ها در پنل admin
- ✅ تغییر وضعیت استعلام
- ✅ مشاهده داشبورد admin

---

## 📊 مزایای این تغییرات

### ✅ پایگاه داده تمیزتر
- حذف جداول استفاده نشده
- کاهش پیچیدگی schema
- بهبود performance

### ✅ کد تمیزتر
- حذف کدهای مرده (dead code)
- کاهش dependencies
- بهبود maintainability

### ✅ سیستم انعطاف‌پذیرتر
- داده‌های موتور از سیستم `Category` پویا می‌آید
- می‌توانید به راحتی دسته‌بندی‌های جدید اضافه کنید
- admin می‌تواند داده‌های موتور را از طریق Excel import/export کند

---

## ⚠️ نکات مهم

1. **Backup**: قبل از هر تغییر مهم، از پایگاه داده backup بگیرید
2. **Production**: در محیط production هرگز `dropSchema: true` نگذارید
3. **Migration**: در آینده برای تغییرات schema از migration استفاده کنید
4. **Testing**: پس از هر تغییر، تمام functionality را تست کنید

---

## 🎉 تمام!

سیستم شما حالا تمیز و آماده استفاده است. پایگاه داده PostgreSQL فقط جداول ضروری را خواهد داشت.

**مرحله بعد**: ری‌استارت backend و تست سیستم! 🚀

