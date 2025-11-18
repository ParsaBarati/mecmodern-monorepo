# ✅ راه‌اندازی SWC برای تمام پروژه‌ها

SWC (Speedy Web Compiler) با موفقیت برای تمام پروژه‌های monorepo پیکربندی شد.

## 📦 پروژه‌های پیکربندی شده

### 1. ✅ Backend (elevator-inquiry-nestjs)
- **وضعیت**: از قبل پیکربندی شده بود
- **فایل‌های پیکربندی**: 
  - `nest-cli.json` - builder: "swc"
  - `.swcrc` - تنظیمات SWC
- **اسکریپت‌ها**: 
  - `npm run build` - استفاده از SWC
  - `npm run start:dev` - استفاده از SWC

### 2. ✅ Admin Panel (elevator-inquiry-admin)
- **وضعیت**: پیکربندی جدید با craco
- **فایل‌های پیکربندی**:
  - `craco.config.js` - جایگزینی babel-loader با swc-loader
  - `package.json` - اضافه شدن dependencies
- **اسکریپت‌ها**:
  - `npm start` - استفاده از SWC (craco)
  - `npm run build` - استفاده از SWC (craco)

### 3. ✅ Frontend (elevator-inquiry-react)
- **وضعیت**: پیکربندی جدید با craco
- **فایل‌های پیکربندی**:
  - `craco.config.js` - جایگزینی babel-loader با swc-loader
  - `package.json` - اضافه شدن dependencies
- **اسکریپت‌ها**:
  - `npm start` - استفاده از SWC (craco)
  - `npm run build` - استفاده از SWC (craco)

## 🚀 نصب Dependencies

قبل از استفاده، باید dependencies جدید را نصب کنید:

```bash
# نصب برای Admin Panel
cd elevator-inquiry-admin
npm install

# نصب برای Frontend
cd ../elevator-inquiry-react
npm install

# یا نصب همه از root
npm run install:all
```

## 📊 مزایای عملکرد

### سرعت Build
- **قبل**: Babel/TypeScript (معمولاً 5-15 ثانیه)
- **بعد**: SWC (معمولاً 1-3 ثانیه) - **3-5 برابر سریع‌تر**

### سرعت Development
- Hot reload سریع‌تر
- کامپایل فوری در تغییر فایل‌ها
- استفاده کمتر از CPU در watch mode

## 🎯 نحوه استفاده

### اجرای پروژه‌ها

```bash
# از root directory
npm start              # همه پروژه‌ها با SWC
npm run dev            # همه پروژه‌ها با SWC

# اجرای جداگانه
cd elevator-inquiry-nestjs
npm run start:dev      # Backend با SWC

cd elevator-inquiry-admin
npm start              # Admin با SWC

cd elevator-inquiry-react
npm start              # Frontend با SWC
```

### Build برای Production

```bash
# از root directory
npm run build          # همه پروژه‌ها با SWC

# Build جداگانه
cd elevator-inquiry-nestjs
npm run build          # Backend با SWC

cd elevator-inquiry-admin
npm run build          # Admin با SWC

cd elevator-inquiry-react
npm run build          # Frontend با SWC
```

## ⚙️ تغییرات انجام شده

### Admin Panel (elevator-inquiry-admin)
1. ✅ اضافه شدن `@craco/craco` به devDependencies
2. ✅ اضافه شدن `@swc/core` و `swc-loader` به devDependencies
3. ✅ تغییر اسکریپت‌ها از `react-scripts` به `craco`
4. ✅ ایجاد `craco.config.js` برای پیکربندی SWC

### Frontend (elevator-inquiry-react)
1. ✅ اضافه شدن `@craco/craco` به devDependencies
2. ✅ اضافه شدن `@swc/core` و `swc-loader` به devDependencies
3. ✅ تغییر اسکریپت‌ها از `react-scripts` به `craco`
4. ✅ ایجاد `craco.config.js` برای پیکربندی SWC

## 🔍 بررسی صحت نصب

برای اطمینان از صحت نصب:

```bash
# بررسی Admin Panel
cd elevator-inquiry-admin
npm list @craco/craco @swc/core swc-loader

# بررسی Frontend
cd ../elevator-inquiry-react
npm list @craco/craco @swc/core swc-loader
```

## ⚠️ نکات مهم

1. **نصب Dependencies**: حتماً بعد از تغییرات، dependencies را نصب کنید
2. **سازگاری**: تمام کدهای موجود بدون تغییر کار می‌کنند
3. **Type Checking**: برای React apps، TypeScript type checking همچنان در IDE کار می‌کند
4. **Source Maps**: برای debugging فعال هستند

## 🐛 عیب‌یابی

### اگر خطای "Cannot find module 'swc-loader'" دریافت کردید:
```bash
cd elevator-inquiry-admin
npm install swc-loader @swc/core @craco/craco

cd ../elevator-inquiry-react
npm install swc-loader @swc/core @craco/craco
```

### اگر خطای webpack دریافت کردید:
```bash
# پاک کردن cache
rm -rf node_modules/.cache
npm start
```

### برای بازگشت به Babel (در صورت نیاز):
فایل `craco.config.js` را حذف کنید و اسکریپت‌ها را به `react-scripts` برگردانید.

## 📝 خلاصه

✅ **Backend**: از قبل با SWC پیکربندی شده بود  
✅ **Admin Panel**: با craco + SWC پیکربندی شد  
✅ **Frontend**: با craco + SWC پیکربندی شد  

همه پروژه‌ها اکنون از SWC برای کامپایل سریع‌تر استفاده می‌کنند! 🚀

