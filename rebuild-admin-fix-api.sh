#!/bin/bash

echo "=========================================="
echo "🔨 Rebuild Admin Panel با API URL صحیح"
echo "=========================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }

cd /home/swaggerlexaplus/mecmodern-monorepo/elevator-inquiry-admin

# Step 1: کپی production.env به .env
print_info "کپی production.env به .env..."
cp -f production.env .env
print_status "Environment configured"

# Step 2: بررسی محتوای .env
print_info "بررسی محتوای .env..."
grep REACT_APP_API_URL .env

# Step 2.5: بررسی node_modules
if [ ! -d "node_modules" ]; then
    print_info "node_modules وجود ندارد، نصب dependencies..."
    NODE_OPTIONS="--max-old-space-size=1024" npm install --legacy-peer-deps --no-audit --no-fund
    if [ $? -eq 0 ]; then
        print_status "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        exit 1
    fi
else
    print_status "Dependencies already installed"
fi

# Step 3: حذف build قدیمی
print_info "حذف build قدیمی..."
rm -rf build
print_status "Build قدیمی حذف شد"

# Step 4: Build مجدد
print_info "Building Admin Panel..."
NODE_OPTIONS="--max-old-space-size=2048" npm run build

if [ $? -eq 0 ]; then
    print_status "Build successful"
    
    # بررسی build output
    if [ -d "build" ] && [ -d "build/static" ]; then
        print_status "Build output verified"
        ls -la build/static/css/ 2>/dev/null | head -5
        ls -la build/static/js/ 2>/dev/null | head -5
    else
        print_error "Build output not found"
        exit 1
    fi
else
    print_error "Build failed"
    exit 1
fi

cd ..

# Step 5: Restart Admin
print_info "Restarting Admin Panel..."
pm2 restart elevator-admin
pm2 save

echo ""
print_status "✅ Admin Panel rebuild complete!"
print_info "API URL: http://79.132.193.248:5522"
echo ""

