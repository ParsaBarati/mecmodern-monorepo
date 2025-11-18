#!/bin/bash

echo "=========================================="
echo "🔐 بررسی و اطمینان از وجود Admin User"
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

DB_NAME="Elevator"
DB_USER="postgres"
DB_PASSWORD="123456"

# بررسی وجود admin user
echo "بررسی وجود Admin User در دیتابیس..."
ADMIN_COUNT=$(PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -t -c "SELECT COUNT(*) FROM users WHERE username = 'admin';" 2>/dev/null | xargs)

if [ "$ADMIN_COUNT" = "1" ] || [ "$ADMIN_COUNT" = " 1" ]; then
    print_status "Admin user در دیتابیس وجود دارد"
    
    # نمایش اطلاعات admin
    echo ""
    echo "اطلاعات Admin User:"
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT id, username, email, role, \"isActive\" FROM users WHERE username = 'admin';" 2>/dev/null
else
    print_error "Admin user در دیتابیس وجود ندارد"
    print_info "Backend را restart می‌کنم تا admin user ایجاد شود..."
    
    # Restart Backend
    pm2 restart elevator-backend
    sleep 5
    
    # بررسی دوباره
    ADMIN_COUNT=$(PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -t -c "SELECT COUNT(*) FROM users WHERE username = 'admin';" 2>/dev/null | xargs)
    
    if [ "$ADMIN_COUNT" = "1" ] || [ "$ADMIN_COUNT" = " 1" ]; then
        print_status "Admin user ایجاد شد!"
    else
        print_error "Admin user هنوز ایجاد نشده"
        print_info "بررسی لاگ‌های Backend..."
        pm2 logs elevator-backend --lines 20 --nostream | grep -i "admin\|user\|create"
    fi
fi

echo ""
echo "=========================================="
echo "🧪 تست Login"
echo "=========================================="
echo ""

# تست login
print_info "تست Login با username: admin"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:5522/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')

if echo "$LOGIN_RESPONSE" | grep -q -E "(access_token|token|success.*true)"; then
    print_status "✅ Login موفق بود!"
    echo ""
    echo "Response:"
    echo "$LOGIN_RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$LOGIN_RESPONSE"
    echo ""
    print_info "✅ می‌توانی با این اطلاعات وارد شوی:"
    echo "  Email:    admin@elevator.com"
    echo "  Username: admin"
    echo "  Password: admin123"
    echo ""
    print_status "Admin User آماده است و می‌تواند وارد شود!"
else
    print_error "Login ناموفق بود"
    echo "Response: $LOGIN_RESPONSE"
    echo ""
    print_info "بررسی لاگ‌های Backend..."
    pm2 logs elevator-backend --lines 10 --nostream | tail -10
fi

echo ""

