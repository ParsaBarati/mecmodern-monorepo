#!/bin/bash

echo "=========================================="
echo "🔨 Building Frontend & Admin Panel"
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

# Build Frontend
echo "========================================"
echo "📦 Building Frontend (React)..."
echo "========================================"
cd elevator-inquiry-react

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
    npm install --legacy-peer-deps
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
print_info "Building frontend..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Frontend build successful"
    
    # Verify build output
    if [ -d "build" ] && [ "$(ls -A build)" ]; then
        print_status "Build output verified: build directory exists and is not empty"
    else
        print_error "Build output not found or empty!"
        exit 1
    fi
else
    print_error "Frontend build failed"
    exit 1
fi

cd ..
echo ""

# Build Admin Panel
echo "========================================"
echo "📦 Building Admin Panel (React)..."
echo "========================================"
cd elevator-inquiry-admin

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
    npm install --legacy-peer-deps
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
print_info "Building admin panel..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Admin panel build successful"
    
    # Verify build output
    if [ -d "build" ] && [ "$(ls -A build)" ]; then
        print_status "Build output verified: build directory exists and is not empty"
    else
        print_error "Build output not found or empty!"
        exit 1
    fi
else
    print_error "Admin panel build failed"
    exit 1
fi

cd ..

echo ""
echo "=========================================="
print_status "✅ Build Complete!"
echo "=========================================="
echo ""
print_info "Next step: Restart Frontend & Admin with PM2"
echo "  pm2 restart elevator-front elevator-admin"
echo "  pm2 save"
echo ""

