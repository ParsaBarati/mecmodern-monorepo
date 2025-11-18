#!/bin/bash

echo "=========================================="
echo "🔨 Building Admin Panel (Low Memory Mode)"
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

# Free up memory
print_info "Freeing up memory..."
sync
echo 3 > /proc/sys/vm/drop_caches 2>/dev/null || true

# Copy environment
if [ -f "production.env" ]; then
    print_info "Copying production.env to .env..."
    cp -f production.env .env
    print_status "Environment configured"
fi

# Remove node_modules if exists to free memory
if [ -d "node_modules" ]; then
    print_info "Removing old node_modules to free memory..."
    rm -rf node_modules
    print_status "Old node_modules removed"
fi

# Install with memory limit
print_info "Installing dependencies with memory limit..."
NODE_OPTIONS="--max-old-space-size=2048" npm install --legacy-peer-deps

if [ $? -eq 0 ]; then
    print_status "Dependencies installed"
else
    print_error "Failed to install dependencies"
    print_info "Trying with even lower memory limit..."
    NODE_OPTIONS="--max-old-space-size=1024" npm install --legacy-peer-deps --no-audit --no-fund
    if [ $? -eq 0 ]; then
        print_status "Dependencies installed with low memory mode"
    else
        print_error "Installation failed. Server may need more memory."
        exit 1
    fi
fi

# Build
print_info "Building admin panel..."
NODE_OPTIONS="--max-old-space-size=2048" npm run build

if [ $? -eq 0 ]; then
    print_status "Admin panel build successful"
    
    # Verify build output
    if [ -d "build" ] && [ "$(ls -A build)" ]; then
        print_status "Build output verified"
    else
        print_error "Build output not found or empty!"
        exit 1
    fi
else
    print_error "Admin panel build failed"
    print_info "Trying with lower memory limit..."
    NODE_OPTIONS="--max-old-space-size=1024" npm run build
    if [ $? -eq 0 ]; then
        print_status "Build successful with low memory mode"
    else
        print_error "Build failed. Server may need more memory."
        exit 1
    fi
fi

echo ""
print_status "✅ Admin Panel Build Complete!"
echo ""

