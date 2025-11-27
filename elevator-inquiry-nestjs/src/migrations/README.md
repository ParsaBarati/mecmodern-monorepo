# Database Migrations

این پوشه شامل migration های دیتابیس برای به‌روزرسانی ساختار جداول است.

## Migration موجود

### AddDefaultFieldsToCategoryRow
**فایل:** `1732656000000-AddDefaultFieldsToCategoryRow.ts`  
**تاریخ:** 2025-11-26  
**توضیحات:** اضافه کردن فیلدهای `defaultPriority` و `defaultModel` به جدول `category_rows`

#### فیلدهای اضافه شده:
- `defaultPriority` (INTEGER, NULLABLE): اولویت پیش‌فرض برای ردیف در دسته‌بندی (1، 2 یا 3)
- `defaultModel` (VARCHAR(50), NULLABLE): مدل برای پیش‌فرض‌های دسته‌بندی ریل (T5T9، T5T16، T9T16)

## نحوه اجرای Migration

### روش 1: استفاده از TypeORM CLI (پیشنهادی)

```bash
# نصب TypeORM CLI (اگر نصب نشده)
npm install -g typeorm

# اجرای migration
npm run typeorm migration:run -- -d src/config/database.config.ts
```

### روش 2: اجرای دستی SQL

می‌توانید فایل SQL را مستقیماً در PostgreSQL اجرا کنید:

```bash
# Windows PowerShell
psql -U postgres -d Elevator -f src/migrations/add-default-fields-to-category-rows.sql

# Linux/Mac
psql -U postgres -d Elevator -f src/migrations/add-default-fields-to-category-rows.sql
```

یا مستقیماً در psql:

```sql
\c Elevator
\i src/migrations/add-default-fields-to-category-rows.sql
```

### روش 3: استفاده از synchronize (فقط برای Development)

اگر `synchronize: true` در `database.config.ts` فعال باشد، TypeORM به صورت خودکار فیلدهای جدید را اضافه می‌کند. اما این روش برای production توصیه نمی‌شود.

## Rollback (بازگشت)

برای بازگشت migration:

```bash
npm run typeorm migration:revert -- -d src/config/database.config.ts
```

یا به صورت دستی:

```sql
ALTER TABLE category_rows DROP COLUMN IF EXISTS "defaultPriority";
ALTER TABLE category_rows DROP COLUMN IF EXISTS "defaultModel";
```

## بررسی وضعیت Migration

برای بررسی اینکه آیا migration اجرا شده است:

```sql
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'category_rows' 
AND column_name IN ('defaultPriority', 'defaultModel');
```

اگر هر دو ستون را ببینید، migration با موفقیت اجرا شده است.

