#!/bin/bash

set -e

echo "🔧 Fixing Admin Panel Service..."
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

# 1. Stop the admin process
print_info "Stopping admin PM2 process..."
pm2 delete elevator-admin 2>/dev/null || true
print_success "Admin process stopped"
echo ""

# 2. Rebuild admin (since we changed next.config.js)
print_info "Rebuilding admin panel..."
cd elevator-inquiry-admin
npm run build
cd ..
print_success "Admin panel rebuilt"
echo ""

# 3. Start with the updated ecosystem.config.js
print_info "Starting admin PM2 process..."
pm2 start ecosystem.config.js --only elevator-admin
print_success "Admin process started"
echo ""

# 4. Save PM2 configuration
print_info "Saving PM2 configuration..."
pm2 save
print_success "PM2 configuration saved"
echo ""

# 5. Wait a moment for service to start
print_info "Waiting for service to start..."
sleep 5
echo ""

# 6. Check status
print_info "Checking PM2 status..."
pm2 list | grep elevator-admin || true
echo ""

# 7. Test service
print_info "Testing admin service..."
ADMIN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4468 2>/dev/null || echo "000")

if [ "$ADMIN_RESPONSE" = "200" ] || [ "$ADMIN_RESPONSE" = "304" ]; then
    print_success "Admin responding (HTTP $ADMIN_RESPONSE)"
else
    print_error "Admin NOT responding (HTTP $ADMIN_RESPONSE)"
    print_info "Check logs: pm2 logs elevator-admin --lines 50"
fi
echo ""

# 8. Show recent logs
print_info "Recent admin logs (last 20 lines):"
pm2 logs elevator-admin --lines 20 --nostream 2>/dev/null || echo "No logs yet"
echo ""

# 9. Check if port is listening
print_info "Checking if port 4468 is listening..."
if netstat -tuln 2>/dev/null | grep -q ":4468" || ss -tuln 2>/dev/null | grep -q ":4468"; then
    print_success "Port 4468 is listening"
    netstat -tuln 2>/dev/null | grep ":4468" || ss -tuln 2>/dev/null | grep ":4468"
else
    print_error "Port 4468 is NOT listening"
fi
echo ""

echo "=========================================="
echo -e "${GREEN}✅ Admin fix complete!${NC}"
echo "=========================================="
echo ""
print_info "Admin should now be accessible at:"
echo "  http://79.132.193.248:4468"
echo ""
print_info "To monitor:"
echo "  pm2 logs elevator-admin"
echo "  pm2 list"
echo ""

