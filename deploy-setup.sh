#!/bin/bash

set -e

echo "🔧 Starting deployment setup..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo -e "${BLUE}📍 Working directory: $SCRIPT_DIR${NC}"

# Install serve globally if not installed
if ! command -v serve &> /dev/null; then
    echo -e "${YELLOW}📦 Installing serve globally...${NC}"
    npm install -g serve
fi

# Backend Setup
echo -e "${BLUE}🔨 Setting up Backend (NestJS)...${NC}"
cd elevator-inquiry-nestjs
if [ -f "production.env" ]; then
    cp production.env .env
    echo -e "${GREEN}✓ Backend environment configured${NC}"
fi
npm install --production=false
npm run build
echo -e "${GREEN}✓ Backend built successfully${NC}"
cd ..

# Frontend Setup
echo -e "${BLUE}🔨 Setting up Frontend (React)...${NC}"
cd elevator-inquiry-react
if [ -f "production.env" ]; then
    cp production.env .env
    echo -e "${GREEN}✓ Frontend environment configured${NC}"
fi
npm install
npm run build
echo -e "${GREEN}✓ Frontend built successfully${NC}"
cd ..

# Admin Setup
echo -e "${BLUE}🔨 Setting up Admin Panel (React)...${NC}"
cd elevator-inquiry-admin
if [ -f "production.env" ]; then
    cp production.env .env
    echo -e "${GREEN}✓ Admin environment configured${NC}"
fi
npm install
npm run build
echo -e "${GREEN}✓ Admin panel built successfully${NC}"
cd ..

# PM2 Process Management
echo -e "${BLUE}🔄 Managing PM2 processes...${NC}"

# Delete old processes if they exist
pm2 delete elevator-backend 2>/dev/null || true
pm2 delete elevator-front 2>/dev/null || true
pm2 delete elevator-admin 2>/dev/null || true

# Start all processes with ecosystem file
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup (only needed once, but safe to run multiple times)
pm2 startup systemd -u root --hp /root 2>/dev/null || true

echo -e "${GREEN}✅ Deployment setup completed!${NC}"
echo -e "${BLUE}📊 Current PM2 status:${NC}"
pm2 list

echo ""
echo -e "${GREEN}🌐 Services running at:${NC}"
echo -e "  Backend:  http://79.132.193.248:5522"
echo -e "  Frontend: http://79.132.193.248:3355"
echo -e "  Admin:    http://79.132.193.248:4468"

