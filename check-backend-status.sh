#!/bin/bash

echo "=========================================="
echo "🔍 بررسی وضعیت Backend"
echo "=========================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }
print_step() { echo -e "${BLUE}▶${NC} $1"; }

# 1. بررسی PM2
echo "1. بررسی PM2 Status:"
echo "-------------------"
pm2 list | grep elevator-backend
if pm2 list | grep -q "elevator-backend.*online"; then
    print_status "Backend در PM2 به صورت 'online' است"
else
    print_error "Backend در PM2 online نیست!"
fi
echo ""

# 2. بررسی Process
echo "2. بررسی Process:"
echo "-----------------"
BACKEND_PID=$(pm2 jlist | grep -A 10 "elevator-backend" | grep "pid" | head -1 | grep -oE '[0-9]+')
if [ ! -z "$BACKEND_PID" ]; then
    print_status "Process ID: $BACKEND_PID"
    if ps -p $BACKEND_PID > /dev/null 2>&1; then
        print_status "Process در حال اجرا است"
    else
        print_error "Process متوقف شده است"
    fi
else
    print_error "Process ID پیدا نشد"
fi
echo ""

# 3. بررسی Port
echo "3. بررسی Port 5522:"
echo "-------------------"
if netstat -tuln 2>/dev/null | grep -q ":5522" || ss -tuln 2>/dev/null | grep -q ":5522"; then
    print_status "Port 5522 در حال گوش دادن است"
    netstat -tuln 2>/dev/null | grep ":5522" || ss -tuln 2>/dev/null | grep ":5522"
else
    print_error "Port 5522 در حال گوش دادن نیست"
fi
echo ""

# 4. تست API
echo "4. تست API Health Check:"
echo "-----------------------"
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5522/api/health 2>/dev/null)
if [ "$HEALTH_RESPONSE" = "200" ]; then
    print_status "API Health Check موفق (HTTP 200)"
    curl -s http://localhost:5522/api/health | head -3
else
    print_error "API Health Check ناموفق (HTTP $HEALTH_RESPONSE)"
fi
echo ""

# 5. بررسی لاگ‌های اخیر
echo "5. بررسی لاگ‌های اخیر (10 خط آخر):"
echo "-----------------------------------"
pm2 logs elevator-backend --lines 10 --nostream 2>/dev/null | tail -10
echo ""

# 6. بررسی خطاها
echo "6. بررسی خطاهای اخیر:"
echo "---------------------"
ERROR_COUNT=$(pm2 logs elevator-backend --err --lines 20 --nostream 2>/dev/null | grep -i "error\|failed\|exception" | wc -l)
if [ "$ERROR_COUNT" -eq 0 ]; then
    print_status "هیچ خطایی در لاگ‌های اخیر نیست"
else
    print_error "$ERROR_COUNT خطا در لاگ‌های اخیر پیدا شد"
    pm2 logs elevator-backend --err --lines 5 --nostream 2>/dev/null | tail -5
fi
echo ""

# 7. بررسی اتصال به PostgreSQL
echo "7. بررسی اتصال به PostgreSQL:"
echo "------------------------------"
PGPASSWORD=123456 psql -h localhost -U postgres -d Elevator -c "SELECT 1;" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "اتصال به PostgreSQL موفق است"
else
    print_error "اتصال به PostgreSQL ناموفق است"
fi
echo ""

# 8. بررسی Uptime
echo "8. بررسی Uptime:"
echo "---------------"
UPTIME=$(pm2 jlist | grep -A 15 "elevator-backend" | grep "pm_uptime" | grep -oE '[0-9]+' | head -1)
if [ ! -z "$UPTIME" ]; then
    UPTIME_SEC=$((UPTIME / 1000))
    UPTIME_MIN=$((UPTIME_SEC / 60))
    UPTIME_HOUR=$((UPTIME_MIN / 60))
    UPTIME_DAY=$((UPTIME_HOUR / 24))
    
    if [ $UPTIME_DAY -gt 0 ]; then
        print_status "Uptime: $UPTIME_DAY روز و $((UPTIME_HOUR % 24)) ساعت"
    elif [ $UPTIME_HOUR -gt 0 ]; then
        print_status "Uptime: $UPTIME_HOUR ساعت و $((UPTIME_MIN % 60)) دقیقه"
    elif [ $UPTIME_MIN -gt 0 ]; then
        print_status "Uptime: $UPTIME_MIN دقیقه"
    else
        print_status "Uptime: $UPTIME_SEC ثانیه"
    fi
else
    print_error "Uptime پیدا نشد"
fi
echo ""

# 9. بررسی Restart Count
echo "9. بررسی تعداد Restart:"
echo "----------------------"
RESTART_COUNT=$(pm2 jlist | grep -A 15 "elevator-backend" | grep "restart_time" | grep -oE '[0-9]+' | head -1)
if [ ! -z "$RESTART_COUNT" ]; then
    if [ "$RESTART_COUNT" -eq 0 ]; then
        print_status "تعداد Restart: 0 (عالی! هیچ restart غیرمنتظره‌ای نداشته)"
    elif [ "$RESTART_COUNT" -lt 5 ]; then
        print_info "تعداد Restart: $RESTART_COUNT (معمولی)"
    else
        print_error "تعداد Restart: $RESTART_COUNT (زیاد! ممکن است مشکلی وجود داشته باشد)"
    fi
else
    print_error "تعداد Restart پیدا نشد"
fi
echo ""

# 10. بررسی Memory Usage
echo "10. بررسی استفاده از Memory:"
echo "---------------------------"
MEMORY=$(pm2 jlist | grep -A 15 "elevator-backend" | grep "memory" | grep -oE '[0-9]+' | head -1)
if [ ! -z "$MEMORY" ]; then
    MEMORY_MB=$((MEMORY / 1024 / 1024))
    print_info "Memory Usage: ${MEMORY_MB} MB"
    if [ $MEMORY_MB -lt 500 ]; then
        print_status "Memory usage طبیعی است"
    else
        print_info "Memory usage بالاست (ممکن است نیاز به بررسی باشد)"
    fi
else
    print_error "Memory usage پیدا نشد"
fi
echo ""

echo "=========================================="
echo "✅ بررسی کامل شد!"
echo "=========================================="
echo ""
print_info "دستورات مفید:"
echo "  pm2 list                    - لیست همه processes"
echo "  pm2 logs elevator-backend    - مشاهده لاگ‌ها"
echo "  pm2 monit                   - مانیتورینگ real-time"
echo "  pm2 restart elevator-backend - Restart کردن"
echo "  curl http://localhost:5522/api/health - تست API"
echo ""

