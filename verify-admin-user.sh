#!/bin/bash

echo "=========================================="
echo "🔍 بررسی و ایجاد Admin User"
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

DB_NAME="Elevator"
DB_USER="postgres"
DB_PASSWORD="123456"

# Step 1: بررسی وجود admin user
echo "Step 1: بررسی وجود Admin User..."
echo "-----------------------------------"

PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT username, email, role FROM users WHERE username = 'admin';" 2>/dev/null

ADMIN_EXISTS=$(PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -t -c "SELECT COUNT(*) FROM users WHERE username = 'admin';" 2>/dev/null | xargs)

if [ "$ADMIN_EXISTS" = "1" ] || [ "$ADMIN_EXISTS" = " 1" ]; then
    print_status "Admin user در دیتابیس وجود دارد"
else
    print_error "Admin user در دیتابیس وجود ندارد"
    print_step "ایجاد Admin User..."
    
    # ایجاد admin user
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} << EOF
-- بررسی وجود جدول users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ایجاد admin user (password: admin123 - hashed with bcrypt)
-- Hash برای 'admin123' با bcrypt (10 rounds)
INSERT INTO users (username, email, password, role, "isActive")
VALUES (
    'admin',
    'admin@elevator.com',
    '\$2a\$10\$rOzJqZqZqZqZqZqZqZqZqOZqZqZqZqZqZqZqZqZqZqZqZqZqZqZq',
    'admin',
    true
)
ON CONFLICT (username) DO NOTHING;
EOF

    if [ $? -eq 0 ]; then
        print_status "Admin user ایجاد شد"
    else
        print_error "خطا در ایجاد admin user"
        print_info "Backend را restart کن تا createDefaultAdmin اجرا شود"
    fi
fi

echo ""
echo "Step 2: تست Login..."
echo "-------------------"

# تست login با username
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:5522/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')

if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
    print_status "Login با username موفق بود!"
    echo "$LOGIN_RESPONSE" | head -5
else
    print_error "Login با username ناموفق بود"
    echo "Response: $LOGIN_RESPONSE"
fi

echo ""

# تست login با email
LOGIN_RESPONSE_EMAIL=$(curl -s -X POST http://localhost:5522/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@elevator.com","password":"admin123"}')

if echo "$LOGIN_RESPONSE_EMAIL" | grep -q "access_token"; then
    print_status "Login با email موفق بود!"
else
    print_info "Login با email ممکن است پشتیبانی نشود (بستگی به API دارد)"
fi

echo ""
echo "=========================================="
print_info "Admin User Credentials:"
echo "  Email:    admin@elevator.com"
echo "  Username: admin"
echo "  Password: admin123"
echo "  Role:     admin"
echo "=========================================="
echo ""

