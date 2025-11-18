#!/bin/bash

echo "=========================================="
echo "🔨 Building Backend (NestJS)"
echo "=========================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

print_info "Working directory: $SCRIPT_DIR"
echo ""

# Build Backend
echo "Building Backend (NestJS)..."
cd elevator-inquiry-nestjs

# Copy production environment
if [ -f "production.env" ]; then
    print_info "Copying production.env to .env..."
    cp production.env .env
    print_status "Environment configured"
else
    print_info "production.env not found, using defaults"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_info "Installing dependencies..."
    npm install
    if [ $? -eq 0 ]; then
        print_status "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        exit 1
    fi
else
    print_status "Dependencies already installed"
fi

# Build
print_info "Building backend..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Backend build successful"
    
    # Verify build output
    if [ -f "dist/src/main.js" ]; then
        print_status "Build output verified: dist/src/main.js exists"
    elif [ -f "dist/main.js" ]; then
        print_status "Build output verified: dist/main.js exists"
        print_info "Note: Build output is at dist/main.js, not dist/src/main.js"
        print_info "You may need to update ecosystem.config.js"
    else
        print_error "Build output not found!"
        print_info "Checking dist directory..."
        ls -la dist/ 2>/dev/null || echo "dist directory not found"
        exit 1
    fi
else
    print_error "Backend build failed"
    exit 1
fi

cd ..

echo ""
echo "=========================================="
print_status "✅ Backend Build Complete!"
echo "=========================================="
echo ""
print_info "Next step: Restart Backend with PM2"
echo "  pm2 restart elevator-backend"
echo ""

