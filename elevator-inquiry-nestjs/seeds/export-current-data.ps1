# PowerShell script to export current PostgreSQL data
# این اسکریپت داده‌های فعلی شما را از PostgreSQL خارج می‌کند

Write-Host "📦 Export داده‌های فعلی PostgreSQL..." -ForegroundColor Green
Write-Host ""

# Database configuration
$DB_USER = "postgres"
$DB_NAME = "Elevator"
$DB_PASSWORD = "123456"
$DB_HOST = "localhost"
$DB_PORT = "5432"

# Output file
$OUTPUT_FILE = "seeds/current-data-backup.sql"
$TIMESTAMP = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$BACKUP_FILE = "seeds/backup-$TIMESTAMP.sql"

# Set environment variable for password
$env:PGPASSWORD = $DB_PASSWORD

Write-Host "🔍 بررسی وجود pg_dump..." -ForegroundColor Cyan

# Check if pg_dump is available
try {
    $pgDumpVersion = pg_dump --version
    Write-Host "✅ pg_dump یافت شد: $pgDumpVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ خطا: pg_dump یافت نشد!" -ForegroundColor Red
    Write-Host "لطفاً PostgreSQL را نصب کنید و pg_dump را به PATH اضافه کنید." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📊 در حال export کردن داده‌های موجود..." -ForegroundColor Yellow
Write-Host ""

# Export only data from specific tables (users and inquiries)
Write-Host "1️⃣ Export کردن جدول users..." -ForegroundColor Cyan
pg_dump -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME `
    --table=users `
    --data-only `
    --column-inserts `
    --file="seeds/users-data.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ جدول users با موفقیت export شد" -ForegroundColor Green
} else {
    Write-Host "   ❌ خطا در export جدول users" -ForegroundColor Red
}

Write-Host ""
Write-Host "2️⃣ Export کردن جدول inquiries..." -ForegroundColor Cyan
pg_dump -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME `
    --table=inquiries `
    --data-only `
    --column-inserts `
    --file="seeds/inquiries-data.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ جدول inquiries با موفقیت export شد" -ForegroundColor Green
} else {
    Write-Host "   ❌ خطا در export جدول inquiries" -ForegroundColor Red
}

Write-Host ""
Write-Host "3️⃣ ترکیب فایل‌ها..." -ForegroundColor Cyan

# Create combined seed file
$combinedContent = @"
-- Seed file exported from PostgreSQL database: $DB_NAME
-- Export date: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
-- 
-- این فایل شامل داده‌های واقعی از دیتابیس شماست
--

-- ========================================
-- 1. USERS DATA
-- ========================================

"@

# Add users data
if (Test-Path "seeds/users-data.sql") {
    $usersData = Get-Content "seeds/users-data.sql" -Raw
    $combinedContent += $usersData
    $combinedContent += "`n`n"
}

$combinedContent += @"
-- ========================================
-- 2. INQUIRIES DATA
-- ========================================

"@

# Add inquiries data
if (Test-Path "seeds/inquiries-data.sql") {
    $inquiriesData = Get-Content "seeds/inquiries-data.sql" -Raw
    $combinedContent += $inquiriesData
    $combinedContent += "`n`n"
}

$combinedContent += @"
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

"@

# Save combined file
$combinedContent | Out-File -FilePath $OUTPUT_FILE -Encoding UTF8

Write-Host "   ✅ فایل ترکیبی ایجاد شد: $OUTPUT_FILE" -ForegroundColor Green

# Create timestamped backup
$combinedContent | Out-File -FilePath $BACKUP_FILE -Encoding UTF8
Write-Host "   ✅ فایل پشتیبان ایجاد شد: $BACKUP_FILE" -ForegroundColor Green

# Clean up temporary files
Remove-Item "seeds/users-data.sql" -ErrorAction SilentlyContinue
Remove-Item "seeds/inquiries-data.sql" -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "🎉 تمام! داده‌های شما با موفقیت export شدند." -ForegroundColor Green
Write-Host ""
Write-Host "📁 فایل‌های ایجاد شده:" -ForegroundColor Cyan
Write-Host "   • $OUTPUT_FILE (فایل اصلی)" -ForegroundColor White
Write-Host "   • $BACKUP_FILE (نسخه پشتیبان)" -ForegroundColor White
Write-Host ""
Write-Host "📊 آمار:" -ForegroundColor Cyan

# Get counts
$userCount = psql -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;"
$inquiryCount = psql -U $DB_USER -h $DB_HOST -p $DB_PORT -d $DB_NAME -t -c "SELECT COUNT(*) FROM inquiries;"

Write-Host "   • تعداد کاربران: $userCount" -ForegroundColor White
Write-Host "   • تعداد استعلام‌ها: $inquiryCount" -ForegroundColor White
Write-Host ""
Write-Host "💡 برای بارگذاری این داده‌ها در دیتابیس دیگر:" -ForegroundColor Yellow
Write-Host "   psql -U postgres -d Elevator -f $OUTPUT_FILE" -ForegroundColor White

