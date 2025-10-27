# 🔒 اسکریپت اجرای یکباره seed در سرور (Windows)
# این اسکریپت فقط یکبار اجرا می‌شود و داده‌های اولیه را بارگذاری می‌کند

# ✅ تنظیمات دیتابیس
$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_NAME = if ($env:DB_DATABASE) { $env:DB_DATABASE } elseif ($env:DB_NAME) { $env:DB_NAME } else { "Elevator" }
$DB_USER = if ($env:DB_USERNAME) { $env:DB_USERNAME } elseif ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$DB_PASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "123456" }

# 📁 مسیر فایل‌ها
$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$SEED_DATA_FILE = Join-Path $SCRIPT_DIR "production-seed-data.sql"

Write-Host "========================================" -ForegroundColor Blue
Write-Host "🌱 بررسی و اجرای Seed داده‌های اولیه" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue

# ✅ بررسی وجود psql
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "❌ خطا: psql یافت نشد. لطفاً PostgreSQL Client را نصب کنید." -ForegroundColor Red
    exit 1
}

# ✅ بررسی وجود فایل seed
if (-not (Test-Path $SEED_DATA_FILE)) {
    Write-Host "❌ خطا: فایل production-seed-data.sql یافت نشد!" -ForegroundColor Red
    Write-Host "💡 راهنما: ابتدا باید داده‌های خود را export کنید:" -ForegroundColor Yellow
    Write-Host "   .\export-current-data.ps1" -ForegroundColor Yellow
    Write-Host "   سپس فایل را به 'production-seed-data.sql' تغییر نام دهید" -ForegroundColor Yellow
    exit 1
}

# ✅ اتصال به دیتابیس
$env:PGPASSWORD = $DB_PASSWORD

Write-Host ""
Write-Host "🔌 اتصال به دیتابیس..." -ForegroundColor Yellow
Write-Host "   Host: $DB_HOST:$DB_PORT"
Write-Host "   Database: $DB_NAME"
Write-Host "   User: $DB_USER"

# ✅ ایجاد جدول migration guard
Write-Host ""
Write-Host "📋 ایجاد جدول seed_migrations..." -ForegroundColor Yellow

$createTableQuery = @"
CREATE TABLE IF NOT EXISTS seed_migrations (
  id SERIAL PRIMARY KEY,
  migration_name VARCHAR(255) UNIQUE NOT NULL,
  executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  description TEXT
);
"@

psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c $createTableQuery 2>&1 | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ جدول seed_migrations آماده است" -ForegroundColor Green
} else {
    Write-Host "❌ خطا در ایجاد جدول seed_migrations" -ForegroundColor Red
    exit 1
}

# ✅ بررسی اینکه آیا seed قبلاً اجرا شده
Write-Host ""
Write-Host "🔍 بررسی وضعیت seed..." -ForegroundColor Yellow

$checkQuery = "SELECT EXISTS(SELECT 1 FROM seed_migrations WHERE migration_name = 'initial-production-data');"
$result = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c $checkQuery 2>&1

if ($result -match "t") {
    Write-Host "✅ داده‌های اولیه قبلاً بارگذاری شده‌اند" -ForegroundColor Green
    Write-Host "💡 اگر می‌خواهید دوباره seed کنید، ابتدا این دستور را اجرا کنید:" -ForegroundColor Yellow
    Write-Host "   psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c `"DELETE FROM seed_migrations WHERE migration_name = 'initial-production-data';`"" -ForegroundColor Yellow
    exit 0
}

# ✅ اجرای seed
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "🌱 بارگذاری داده‌های اولیه..." -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Blue

psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $SEED_DATA_FILE

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ داده‌ها با موفقیت بارگذاری شدند!" -ForegroundColor Green
    
    # ✅ ثبت رکورد در جدول seed_migrations
    $insertQuery = "INSERT INTO seed_migrations (migration_name, description) VALUES ('initial-production-data', 'Initial production data seeded from backup');"
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c $insertQuery 2>&1 | Out-Null
    
    Write-Host "✅ رکورد seed ثبت شد" -ForegroundColor Green
    
    # ✅ نمایش تعداد رکوردها
    Write-Host ""
    Write-Host "📊 آمار داده‌های بارگذاری شده:" -ForegroundColor Blue
    
    $usersCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;"
    Write-Host "   👤 کاربران: $($usersCount.Trim())" -ForegroundColor Green
    
    $inquiriesCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM inquiries;"
    Write-Host "   📋 استعلام‌ها: $($inquiriesCount.Trim())" -ForegroundColor Green
    
    $categoriesCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM categories;"
    Write-Host "   📂 دسته‌بندی‌ها: $($categoriesCount.Trim())" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✅ Seed با موفقیت اجرا شد!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ خطا در بارگذاری داده‌ها" -ForegroundColor Red
    exit 1
}

# پاک کردن password از environment
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue

