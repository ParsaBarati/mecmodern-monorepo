#!/bin/bash

# 🔒 اسکریپت اجرای یکباره seed در سرور
# این اسکریپت فقط یکبار اجرا می‌شود و داده‌های اولیه را بارگذاری می‌کند

set -e  # در صورت خطا متوقف شود

# ✅ تنظیمات دیتابیس (از environment variables یا .env)
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-Elevator}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-123456}"

# 📁 مسیر فایل‌ها
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATION_GUARD_FILE="$SCRIPT_DIR/migration-guard.sql"
SEED_DATA_FILE="$SCRIPT_DIR/production-seed-data.sql"

# 🎨 رنگ‌ها
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🌱 بررسی و اجرای Seed داده‌های اولیه${NC}"
echo -e "${BLUE}========================================${NC}"

# ✅ بررسی وجود psql
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ خطا: psql یافت نشد. لطفاً PostgreSQL Client را نصب کنید.${NC}"
    exit 1
fi

# ✅ بررسی وجود فایل‌ها
if [ ! -f "$MIGRATION_GUARD_FILE" ]; then
    echo -e "${RED}❌ خطا: فایل migration-guard.sql یافت نشد!${NC}"
    exit 1
fi

if [ ! -f "$SEED_DATA_FILE" ]; then
    echo -e "${RED}❌ خطا: فایل production-seed-data.sql یافت نشد!${NC}"
    echo -e "${YELLOW}💡 راهنما: ابتدا باید داده‌های خود را export کنید:${NC}"
    echo -e "${YELLOW}   ./export-current-data.sh${NC}"
    echo -e "${YELLOW}   سپس فایل را به 'production-seed-data.sql' تغییر نام دهید${NC}"
    exit 1
fi

# ✅ اتصال به دیتابیس
export PGPASSWORD="$DB_PASSWORD"

echo -e "\n${YELLOW}🔌 اتصال به دیتابیس...${NC}"
echo -e "   Host: $DB_HOST:$DB_PORT"
echo -e "   Database: $DB_NAME"
echo -e "   User: $DB_USER"

# ✅ ایجاد جدول migration guard
echo -e "\n${YELLOW}📋 ایجاد جدول seed_migrations...${NC}"
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
     -c "CREATE TABLE IF NOT EXISTS seed_migrations (
           id SERIAL PRIMARY KEY,
           migration_name VARCHAR(255) UNIQUE NOT NULL,
           executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
           description TEXT
         );" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ جدول seed_migrations آماده است${NC}"
else
    echo -e "${RED}❌ خطا در ایجاد جدول seed_migrations${NC}"
    exit 1
fi

# ✅ بررسی اینکه آیا seed قبلاً اجرا شده
echo -e "\n${YELLOW}🔍 بررسی وضعیت seed...${NC}"
ALREADY_SEEDED=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
                      -t -c "SELECT EXISTS(SELECT 1 FROM seed_migrations WHERE migration_name = 'initial-production-data');" \
                      | xargs)

if [ "$ALREADY_SEEDED" = "t" ]; then
    echo -e "${GREEN}✅ داده‌های اولیه قبلاً بارگذاری شده‌اند${NC}"
    echo -e "${YELLOW}💡 اگر می‌خواهید دوباره seed کنید، ابتدا این دستور را اجرا کنید:${NC}"
    echo -e "${YELLOW}   psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c \"DELETE FROM seed_migrations WHERE migration_name = 'initial-production-data';\"${NC}"
    exit 0
fi

# ✅ اجرای seed
echo -e "\n${BLUE}========================================${NC}"
echo -e "${YELLOW}🌱 بارگذاری داده‌های اولیه...${NC}"
echo -e "${BLUE}========================================${NC}"

psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$SEED_DATA_FILE"

if [ $? -eq 0 ]; then
    echo -e "\n${GREEN}✅ داده‌ها با موفقیت بارگذاری شدند!${NC}"
    
    # ✅ ثبت رکورد در جدول seed_migrations
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
         -c "INSERT INTO seed_migrations (migration_name, description) 
             VALUES ('initial-production-data', 'Initial production data seeded from backup');" > /dev/null 2>&1
    
    echo -e "${GREEN}✅ رکورد seed ثبت شد${NC}"
    
    # ✅ نمایش تعداد رکوردها
    echo -e "\n${BLUE}📊 آمار داده‌های بارگذاری شده:${NC}"
    
    USERS_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM users;" | xargs)
    echo -e "   👤 کاربران: ${GREEN}$USERS_COUNT${NC}"
    
    INQUIRIES_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM inquiries;" | xargs)
    echo -e "   📋 استعلام‌ها: ${GREEN}$INQUIRIES_COUNT${NC}"
    
    CATEGORIES_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM categories;" | xargs)
    echo -e "   📂 دسته‌بندی‌ها: ${GREEN}$CATEGORIES_COUNT${NC}"
    
    echo -e "\n${GREEN}========================================${NC}"
    echo -e "${GREEN}✅ Seed با موفقیت اجرا شد!${NC}"
    echo -e "${GREEN}========================================${NC}"
else
    echo -e "\n${RED}❌ خطا در بارگذاری داده‌ها${NC}"
    exit 1
fi

# پاک کردن password از environment
unset PGPASSWORD

