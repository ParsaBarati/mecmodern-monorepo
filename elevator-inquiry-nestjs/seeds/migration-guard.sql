-- ✅ جدول برای جلوگیری از اجرای مجدد seed
CREATE TABLE IF NOT EXISTS seed_migrations (
  id SERIAL PRIMARY KEY,
  migration_name VARCHAR(255) UNIQUE NOT NULL,
  executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  description TEXT
);

-- ✅ بررسی اینکه آیا این seed قبلاً اجرا شده یا نه
-- اگر رکوردی پیدا شد، یعنی قبلاً اجرا شده
SELECT EXISTS(
  SELECT 1 FROM seed_migrations 
  WHERE migration_name = 'initial-production-data'
) AS already_seeded;

