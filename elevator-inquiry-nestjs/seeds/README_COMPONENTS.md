# راهنمای Seed مولفه‌ها و فرمول‌های پایه

## اجرای سریع 🚀

```bash
cd elevator-inquiry-nestjs
npx ts-node seeds/seed-basic-components-formulas.ts
```

## چه چیزی ایجاد می‌شود؟

این seed موارد زیر را به صورت خودکار ایجاد می‌کند:

### 1. Lookup Table (1 عدد)
- **buildingTypeHeights**: نگاشت نوع کاربری به ارتفاع طبقه

### 2. مولفه‌های ورودی (4 عدد)
- `buildingType`: نوع کاربری (مسکونی/اداری/تجاری)
- `floors`: تعداد طبقات
- `speed`: سرعت آسانسور
- `capacity`: ظرفیت بارگذاری

### 3. فرمول‌ها (2 عدد)
- **فرمول 1**: محاسبه ارتفاع میانگین طبقات
- **فرمول 2**: محاسبه طول چاله آسانسور

### 4. مولفه‌های خروجی (2 عدد)
- `floorHeight`: ارتفاع میانگین طبقات (محاسبه شده)
- `pitDepth`: طول چاله آسانسور (محاسبه شده)

## پیش‌نیازها

1. دیتابیس PostgreSQL در حال اجرا باشد
2. فایل `production.env` یا تنظیمات دیتابیس درست باشد
3. `npm install` انجام شده باشد

## بعد از اجرا

می‌توانید در Admin Panel موارد زیر را ببینید:

1. `/admin/components` - لیست مولفه‌ها
2. `/admin/formulas` - لیست فرمول‌ها و جداول lookup

## تست کردن

بعد از seed، می‌توانید API را تست کنید:

```bash
POST http://localhost:5522/api/public/calculate-parts
Content-Type: application/json

{
  "capacity": 630,
  "floors": 5,
  "buildingType": "مسکونی",
  "speed": 1.0
}
```

**پاسخ مورد انتظار**:
```json
{
  "buildingInfo": {
    "capacity": 630,
    "floors": 5,
    "floorHeight": 3.0,
    "pitDepth": 1.8
  }
}
```

## نکات مهم ⚠️

- اگر داده‌ها قبلاً وجود داشته باشند، seed آن‌ها را رد می‌کند (skip)
- برای اجرای مجدد، نیازی به پاک کردن داده‌های قبلی نیست
- Priority ها برای ترتیب اجرای صحیح تنظیم شده‌اند

## عیب‌یابی

### خطا: Cannot connect to database
```bash
# بررسی کنید PostgreSQL در حال اجرا باشد
# و تنظیمات در config/database.config.ts صحیح باشد
```

### خطا: Module not found
```bash
cd elevator-inquiry-nestjs
npm install
```

## مشاهده در Admin Panel

بعد از seed موفق:
1. مرورگر را باز کنید: `http://79.132.193.248:4468`
2. وارد شوید با اکانت ادمین
3. برو به **مولفه‌ها** (🧩)
4. برو به **فرمول‌ها** (🔣)

همه چیز آماده است! 🎉

