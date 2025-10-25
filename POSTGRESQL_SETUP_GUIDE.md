# 🐘 راهنمای راه‌اندازی PostgreSQL

## مشکل: جداول وجود ندارند

خطا: `relation "ropes" does not exist`

این یعنی TypeORM نتوانسته جداول را در PostgreSQL بسازد.

## ✅ راه‌حل 1: استفاده از SQLite (ساده‌تر برای توسعه)

### مرحله 1: تغییر database config

```bash
cd elevator-inquiry-nestjs
```

ویرایش `src/config/database.config.ts`:

```typescript
// Comment out PostgreSQL config
/*
export const DatabaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.USERNAME_PG_DB || 'postgres',
  password: process.env.PASSWORD_PG_DB || '123456',
  database: process.env.DATABASE_PG_DB || 'Elevator',
  
  entities: [User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry, Category, CategoryRow, Formula, LookupTable],
  synchronize: true,
  logging: false,
  
  extra: {
    max: 10,
    idleTimeoutMillis: 30000,
  },
};
*/

// Enable SQLite config
export const DatabaseConfig: TypeOrmModuleOptions = {
  type: 'sqljs',
  location: 'elevator_inquiry.db',
  autoSave: true,
  entities: [User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry, Category, CategoryRow, Formula, LookupTable],
  synchronize: true,
};
```

### مرحله 2: نصب SQLite dependencies

```bash
npm install sql.js
```

### مرحله 3: ری‌استارت backend

```bash
npm start
```

---

## ✅ راه‌حل 2: ادامه با PostgreSQL (نیاز به seed data)

اگر می‌خواهید PostgreSQL را نگه دارید:

### مرحله 1: اطمینان از راه‌اندازی PostgreSQL

```powershell
# Check if PostgreSQL is running
Get-Service postgresql*
```

### مرحله 2: اتصال به PostgreSQL و ساخت دیتابیس

```bash
# Open psql
psql -U postgres

# Create database
CREATE DATABASE "Elevator";

# Connect to database
\c Elevator

# Exit
\q
```

### مرحله 3: توقف NestJS

در terminal که NestJS اجرا می‌شود `Ctrl+C` بزنید.

### مرحله 4: پاک کردن کش TypeORM

```powershell
cd elevator-inquiry-nestjs
Remove-Item -Recurse -Force dist
npm run build
```

### مرحله 5: اجرای مجدد با dropSchema

موقتاً در `database.config.ts` اضافه کنید:

```typescript
export const DatabaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.USERNAME_PG_DB || 'postgres',
  password: process.env.PASSWORD_PG_DB || '123456',
  database: process.env.DATABASE_PG_DB || 'Elevator',
  
  entities: [User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry, Category, CategoryRow, Formula, LookupTable],
  synchronize: true,
  dropSchema: true,  // ⚠️ ADD THIS LINE - Will drop all tables and recreate
  logging: true,     // Enable to see SQL queries
  
  extra: {
    max: 10,
    idleTimeoutMillis: 30000,
  },
};
```

### مرحله 6: اجرا

```bash
npm start
```

بعد از اولین اجرای موفق، **حتماً** `dropSchema: true` را حذف کنید!

---

## 🎯 توصیه من: استفاده از SQLite

برای توسعه و تست، SQLite بسیار ساده‌تر است:
- ✅ نیازی به نصب و راه‌اندازی PostgreSQL نیست
- ✅ فایل دیتابیس در پروژه است
- ✅ راه‌اندازی خودکار جداول
- ✅ مناسب برای توسعه محلی

برای production می‌توانید به PostgreSQL برگردید.

---

## 🔧 اگر همچنان مشکل دارید:

1. Check PostgreSQL connection:
```bash
psql -U postgres -d Elevator -c "SELECT version();"
```

2. Check if tables exist:
```bash
psql -U postgres -d Elevator -c "\dt"
```

3. Manual create tables (if needed):
```sql
-- Run in psql
\c Elevator

-- This will be done automatically by TypeORM if synchronize is true
-- But you can check the structure
```

---

## 📝 Seed Data

بعد از ساخت جداول، برای seed data از admin panel استفاده کنید یا:

```bash
# در آینده می‌توانید seed script اجرا کنید
npm run seed
```

