# حذف موتورهای قدیمی از Database

## مشکل
موتورهای قدیمی با کشور Germany و Japan هنوز در database هستند و نمایش داده می‌شوند.

## راه حل

### گزینه 1: حذف از پنل ادمین (توصیه می‌شود)
1. وارد پنل ادمین شوید
2. به بخش "موتورها" بروید (از legacy motors table)
3. موتورهای قدیمی را یکی یکی حذف کنید

### گزینه 2: Reset کامل Database
```bash
# در پوشه elevator-inquiry-nestjs

# 1. توقف backend
# Ctrl+C در terminal

# 2. حذف database
rm elevator_inquiry.db

# 3. راه‌اندازی مجدد backend
npm run start:dev
```

### گزینه 3: حذف فقط موتورهای legacy با SQL
```bash
# در پوشه elevator-inquiry-nestjs

# نصب sqlite3 (اگر نصب نیست)
npm install -g sqlite3

# اجرای دستور SQL
sqlite3 elevator_inquiry.db "DELETE FROM motors WHERE country IN ('Germany', 'Japan');"
```

## توجه
بعد از هر کدام از این گزینه‌ها، backend را restart کنید.

