#!/bin/bash

set -e

echo "🔍 Checking PM2 processes and services..."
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
print_warning() { echo -e "${YELLOW}⚠${NC} $1"; }

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo -e "${BLUE}📍 Working directory: $SCRIPT_DIR${NC}"
echo ""

# 1. Check PM2 process details
echo "1. Checking PM2 process details..."
echo "-----------------------------------"
pm2 describe elevator-front 2>/dev/null | grep -E "script path|exec cwd|status|restarts" || print_warning "elevator-front not found in PM2"
echo ""
pm2 describe elevator-admin 2>/dev/null | grep -E "script path|exec cwd|status|restarts" || print_warning "elevator-admin not found in PM2"
echo ""

# 2. Check if build folders exist
echo "2. Checking build folders..."
echo "----------------------------"
if [ -d "elevator-inquiry-react/.next" ]; then
    print_success "Frontend .next folder exists"
else
    print_error "Frontend .next folder missing!"
    print_info "Frontend needs to be built"
fi

if [ -d "elevator-inquiry-admin/.next" ]; then
    print_success "Admin .next folder exists"
else
    print_error "Admin .next folder missing!"
    print_info "Admin needs to be built"
fi
echo ""

# 3. Check if ports are listening
echo "3. Checking if ports are listening..."
echo "------------------------------------"
if netstat -tuln 2>/dev/null | grep -q ":3355" || ss -tuln 2>/dev/null | grep -q ":3355"; then
    print_success "Port 3355 is listening"
    netstat -tuln 2>/dev/null | grep ":3355" || ss -tuln 2>/dev/null | grep ":3355"
else
    print_error "Port 3355 is NOT listening"
fi
echo ""

if netstat -tuln 2>/dev/null | grep -q ":4468" || ss -tuln 2>/dev/null | grep -q ":4468"; then
    print_success "Port 4468 is listening"
    netstat -tuln 2>/dev/null | grep ":4468" || ss -tuln 2>/dev/null | grep ":4468"
else
    print_error "Port 4468 is NOT listening"
fi
echo ""

# 4. Test if services respond
echo "4. Testing service responses..."
echo "--------------------------------"
FRONTEND_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3355 2>/dev/null || echo "000")
if [ "$FRONTEND_RESPONSE" = "200" ] || [ "$FRONTEND_RESPONSE" = "304" ]; then
    print_success "Frontend responding (HTTP $FRONTEND_RESPONSE)"
else
    print_error "Frontend NOT responding (HTTP $FRONTEND_RESPONSE)"
fi

ADMIN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4468 2>/dev/null || echo "000")
if [ "$ADMIN_RESPONSE" = "200" ] || [ "$ADMIN_RESPONSE" = "304" ]; then
    print_success "Admin responding (HTTP $ADMIN_RESPONSE)"
else
    print_error "Admin NOT responding (HTTP $ADMIN_RESPONSE)"
fi
echo ""

# 5. Check recent logs
echo "5. Checking recent logs (last 5 lines)..."
echo "-----------------------------------------"
print_info "Frontend logs:"
pm2 logs elevator-front --lines 5 --nostream 2>/dev/null || print_warning "No frontend logs"
echo ""
print_info "Admin logs:"
pm2 logs elevator-admin --lines 5 --nostream 2>/dev/null || print_warning "No admin logs"
echo ""

# 6. Recommendations
echo "6. Recommendations..."
echo "---------------------"
if [ ! -d "elevator-inquiry-react/.next" ] || [ ! -d "elevator-inquiry-admin/.next" ]; then
    print_warning "Build folders are missing. You need to rebuild:"
    echo "  cd elevator-inquiry-react && npm run build"
    echo "  cd elevator-inquiry-admin && npm run build"
    echo ""
fi

if [ "$FRONTEND_RESPONSE" != "200" ] && [ "$FRONTEND_RESPONSE" != "304" ] || [ "$ADMIN_RESPONSE" != "200" ] && [ "$ADMIN_RESPONSE" != "304" ]; then
    print_warning "Services are not responding. Try restarting:"
    echo "  pm2 delete elevator-front elevator-admin"
    echo "  pm2 start ecosystem.config.js"
    echo "  pm2 save"
    echo ""
fi

echo "=========================================="
echo "✅ Diagnostic complete!"
echo "=========================================="

