#!/bin/bash

set -e

echo "🔧 Fixing PM2 services for Next.js apps..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_info() { echo -e "${BLUE}ℹ${NC} $1"; }
print_success() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo -e "${BLUE}📍 Working directory: $SCRIPT_DIR${NC}"
echo ""

# 1. Stop the old processes
print_info "Stopping old PM2 processes..."
pm2 delete elevator-front 2>/dev/null || true
pm2 delete elevator-admin 2>/dev/null || true
print_success "Old processes stopped"
echo ""

# 2. Verify build folders exist
print_info "Checking build folders..."
if [ ! -d "elevator-inquiry-react/.next" ]; then
    print_error "Frontend .next folder missing! Building..."
    cd elevator-inquiry-react
    npm run build
    cd ..
else
    print_success "Frontend .next folder exists"
fi

if [ ! -d "elevator-inquiry-admin/.next" ]; then
    print_error "Admin .next folder missing! Building..."
    cd elevator-inquiry-admin
    npm run build
    cd ..
else
    print_success "Admin .next folder exists"
fi
echo ""

# 3. Start with the updated ecosystem.config.js
print_info "Starting PM2 processes with updated configuration..."
pm2 start ecosystem.config.js
print_success "PM2 processes started"
echo ""

# 4. Save PM2 configuration
print_info "Saving PM2 configuration..."
pm2 save
print_success "PM2 configuration saved"
echo ""

# 5. Wait a moment for services to start
print_info "Waiting for services to start..."
sleep 3
echo ""

# 6. Check status
print_info "Checking PM2 status..."
pm2 list | grep -E "elevator-front|elevator-admin" || true
echo ""

# 7. Test services
print_info "Testing services..."
FRONTEND_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3355 2>/dev/null || echo "000")
ADMIN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4468 2>/dev/null || echo "000")

if [ "$FRONTEND_RESPONSE" = "200" ] || [ "$FRONTEND_RESPONSE" = "304" ]; then
    print_success "Frontend responding (HTTP $FRONTEND_RESPONSE)"
else
    print_error "Frontend NOT responding (HTTP $FRONTEND_RESPONSE)"
    print_info "Check logs: pm2 logs elevator-front"
fi

if [ "$ADMIN_RESPONSE" = "200" ] || [ "$ADMIN_RESPONSE" = "304" ]; then
    print_success "Admin responding (HTTP $ADMIN_RESPONSE)"
else
    print_error "Admin NOT responding (HTTP $ADMIN_RESPONSE)"
    print_info "Check logs: pm2 logs elevator-admin"
fi
echo ""

# 8. Show recent logs
print_info "Recent logs (last 10 lines):"
echo "--- Frontend ---"
pm2 logs elevator-front --lines 10 --nostream 2>/dev/null || echo "No logs yet"
echo ""
echo "--- Admin ---"
pm2 logs elevator-admin --lines 10 --nostream 2>/dev/null || echo "No logs yet"
echo ""

echo "=========================================="
echo -e "${GREEN}✅ Fix complete!${NC}"
echo "=========================================="
echo ""
print_info "Services should now be accessible at:"
echo "  Frontend: http://79.132.193.248:3355"
echo "  Admin:    http://79.132.193.248:4468"
echo ""
print_info "To monitor:"
echo "  pm2 list"
echo "  pm2 logs elevator-front"
echo "  pm2 logs elevator-admin"
echo ""

