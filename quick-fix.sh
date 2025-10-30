#!/bin/bash

# Quick Fix Script - Rebuilds and restarts elevator apps
# Usage: ./quick-fix.sh

echo "🔧 Quick Fix - Rebuilding Elevator Apps..."
echo ""

# Backend
echo "Building backend..."
cd elevator-inquiry-nestjs
cp -f production.env .env 2>/dev/null || true
npm run build
cd ..

# Frontend  
echo "Building frontend..."
cd elevator-inquiry-react
cp -f production.env .env 2>/dev/null || true
npm run build
cd ..

# Admin
echo "Building admin..."
cd elevator-inquiry-admin
cp -f production.env .env 2>/dev/null || true
npm run build
cd ..

# Restart PM2
echo "Restarting PM2..."
pm2 restart elevator-backend elevator-front elevator-admin
pm2 save

echo ""
echo "✅ Done! Check: pm2 list"

