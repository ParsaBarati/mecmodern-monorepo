#!/bin/bash

echo "======================================"
echo "🚀 Elevator Inquiry - Deployment Script"
echo "======================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${YELLOW}ℹ${NC} $1"
}

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

print_info "Working directory: $SCRIPT_DIR"
echo ""

# 1. Build Backend
echo "========================================"
echo "📦 Building Backend (NestJS)..."
echo "========================================"
cd elevator-inquiry-nestjs

# Copy production environment
if [ -f "production.env" ]; then
    print_info "Copying production.env to .env..."
    cp production.env .env
    print_status "Environment configured"
fi

if [ ! -d "node_modules" ]; then
    print_info "Installing backend dependencies..."
    npm install
else
    print_status "Backend dependencies already installed"
fi

print_info "Building backend..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Backend build successful"
else
    print_error "Backend build failed"
    exit 1
fi

cd ..
echo ""

# 2. Build Frontend (React)
echo "========================================"
echo "📦 Building Frontend (React)..."
echo "========================================"
cd elevator-inquiry-react

# Copy production environment
if [ -f "production.env" ]; then
    print_info "Copying production.env to .env..."
    cp production.env .env
    print_status "Environment configured"
fi

if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install --legacy-peer-deps
else
    print_status "Frontend dependencies already installed"
fi

print_info "Building frontend..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Frontend build successful"
else
    print_error "Frontend build failed"
    exit 1
fi

cd ..
echo ""

# 3. Build Admin Panel (React)
echo "========================================"
echo "📦 Building Admin Panel (React)..."
echo "========================================"
cd elevator-inquiry-admin

# Copy production environment
if [ -f "production.env" ]; then
    print_info "Copying production.env to .env..."
    cp production.env .env
    print_status "Environment configured"
fi

if [ ! -d "node_modules" ]; then
    print_info "Installing admin dependencies..."
    npm install --legacy-peer-deps
else
    print_status "Admin dependencies already installed"
fi

print_info "Building admin panel..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Admin panel build successful"
else
    print_error "Admin panel build failed"
    exit 1
fi

cd ..
echo ""

# 4. Restart PM2 processes
echo "========================================"
echo "🔄 Restarting PM2 processes..."
echo "========================================"

print_info "Stopping existing processes..."
pm2 stop elevator-backend elevator-front elevator-admin 2>/dev/null || true

print_info "Starting processes from ecosystem config..."
pm2 start ecosystem.config.js

print_info "Saving PM2 process list..."
pm2 save

echo ""
echo "========================================"
echo "✅ Deployment Complete!"
echo "========================================"
echo ""
print_info "Services are now running:"
echo "  🌐 Frontend:    http://79.132.193.248:3355"
echo "  🔐 Admin Panel: http://79.132.193.248:4468"
echo "  🔌 Backend API: http://79.132.193.248:5522"
echo ""
print_info "To check status: pm2 list"
print_info "To view logs:    pm2 logs"
echo ""

