#!/bin/bash

# Elevator Inquiry System - Complete Startup Script
echo "🚀 Starting Complete Elevator Inquiry System..."
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_info "Node.js version: $(node --version)"
print_info "npm version: $(npm --version)"

# Install root dependencies
print_info "Installing root dependencies..."
npm install

# Install backend dependencies
print_info "Installing NestJS backend dependencies..."
cd elevator-inquiry-nestjs
if [ ! -d "node_modules" ]; then
    npm install
    print_status "NestJS backend dependencies installed"
else
    print_info "NestJS backend dependencies already installed"
fi

cd ..

# Install frontend dependencies
print_info "Installing frontend dependencies..."
cd elevator-inquiry-react
if [ ! -d "node_modules" ]; then
    npm install
    print_status "Frontend dependencies installed"
else
    print_info "Frontend dependencies already installed"
fi
cd ..

# Install admin panel dependencies
print_info "Installing admin panel dependencies..."
cd elevator-inquiry-admin
if [ ! -d "node_modules" ]; then
    npm install
    print_status "Admin panel dependencies installed"
else
    print_info "Admin panel dependencies already installed"
fi
cd ..

# Start all services
print_info "Starting all services..."
echo ""
print_info "Services will start on the following ports:"
print_info "  🔧 NestJS Backend API: http://localhost:5522"
print_info "  🌐 React Frontend: http://localhost:3000"
print_info "  👨‍💼 Admin Panel: http://localhost:3001"
echo ""
print_info "Default Admin Credentials:"
print_info "  📧 Email: admin@elevator.com"
print_info "  🔑 Password: admin123"
echo ""
print_warning "Press Ctrl+C to stop all services"
echo ""

# Start all services concurrently
npm start
