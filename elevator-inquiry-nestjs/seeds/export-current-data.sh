#!/bin/bash

# Bash script to export current PostgreSQL data
# این اسکریپت داده‌های فعلی شما را از PostgreSQL خارج می‌کند

echo "📦 Export داده‌های فعلی PostgreSQL..."
echo ""

# Database configuration
DB_USER="postgres"
DB_NAME="Elevator"
DB_PASSWORD="123456"
DB_HOST="localhost"
DB_PORT="5432"

# Output file
OUTPUT_FILE="seeds/current-data-backup.sql"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="seeds/backup-$TIMESTAMP.sql"

# Set environment variable for password
export PGPASSWORD=$DB_PASSWORD

echo "🔍 بررسی وجود pg_dump..."

# Check if pg_dump is available
if ! command -v pg_dump &> /dev/null; then
    echo "❌ خطا: pg_dump یافت نشد!"
    echo "لطفاً PostgreSQL را نصب کنید."
    exit 1
fi

PG_DUMP_VERSION=$(pg_dump --version)
echo "✅ pg_dump یافت شد: $PG_DUMP_VERSION"

echo ""
echo "📊 در حال export کردن داده‌های موجود..."
echo ""

# Export only data from specific tables (users and inquiries)
echo "1️⃣ Export کردن جدول users..."
pg_dump -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME \
    --table=users \
    --data-only \
    --column-inserts \
    --file=seeds/users-data.sql

if [ $? -eq 0 ]; then
    echo "   ✅ جدول users با موفقیت export شد"
else
    echo "   ❌ خطا در export جدول users"
fi

echo ""
echo "2️⃣ Export کردن جدول inquiries..."
pg_dump -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME \
    --table=inquiries \
    --data-only \
    --column-inserts \
    --file=seeds/inquiries-data.sql

if [ $? -eq 0 ]; then
    echo "   ✅ جدول inquiries با موفقیت export شد"
else
    echo "   ❌ خطا در export جدول inquiries"
fi

echo ""
echo "3️⃣ ترکیب فایل‌ها..."

# Create combined seed file
cat > $OUTPUT_FILE <<EOF
-- Seed file exported from PostgreSQL database: $DB_NAME
-- Export date: $(date +"%Y-%m-%d %H:%M:%S")
-- 
-- این فایل شامل داده‌های واقعی از دیتابیس شماست
--

-- ========================================
-- 1. USERS DATA
-- ========================================

EOF

# Add users data
if [ -f "seeds/users-data.sql" ]; then
    cat seeds/users-data.sql >> $OUTPUT_FILE
    echo "" >> $OUTPUT_FILE
    echo "" >> $OUTPUT_FILE
fi

cat >> $OUTPUT_FILE <<EOF
-- ========================================
-- 2. INQUIRIES DATA
-- ========================================

EOF

# Add inquiries data
if [ -f "seeds/inquiries-data.sql" ]; then
    cat seeds/inquiries-data.sql >> $OUTPUT_FILE
    echo "" >> $OUTPUT_FILE
    echo "" >> $OUTPUT_FILE
fi

cat >> $OUTPUT_FILE <<EOF
-- ========================================
-- 3. UPDATE SEQUENCES
-- ========================================

-- Reset sequences to continue from current max ID
SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));
SELECT setval('inquiries_id_seq', (SELECT COALESCE(MAX(id), 1) FROM inquiries));

-- ========================================
-- 4. VERIFICATION
-- ========================================

-- Show summary
SELECT 'Users' as table_name, COUNT(*) as row_count FROM users
UNION ALL
SELECT 'Inquiries' as table_name, COUNT(*) as row_count FROM inquiries;

EOF

echo "   ✅ فایل ترکیبی ایجاد شد: $OUTPUT_FILE"

# Create timestamped backup
cp $OUTPUT_FILE $BACKUP_FILE
echo "   ✅ فایل پشتیبان ایجاد شد: $BACKUP_FILE"

# Clean up temporary files
rm -f seeds/users-data.sql
rm -f seeds/inquiries-data.sql

echo ""
echo "🎉 تمام! داده‌های شما با موفقیت export شدند."
echo ""
echo "📁 فایل‌های ایجاد شده:"
echo "   • $OUTPUT_FILE (فایل اصلی)"
echo "   • $BACKUP_FILE (نسخه پشتیبان)"
echo ""
echo "📊 آمار:"

# Get counts
USER_COUNT=$(psql -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" | tr -d ' ')
INQUIRY_COUNT=$(psql -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME -t -c "SELECT COUNT(*) FROM inquiries;" | tr -d ' ')

echo "   • تعداد کاربران: $USER_COUNT"
echo "   • تعداد استعلام‌ها: $INQUIRY_COUNT"
echo ""
echo "💡 برای بارگذاری این داده‌ها در دیتابیس دیگر:"
echo "   psql -U postgres -d Elevator -f $OUTPUT_FILE"

