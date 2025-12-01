#!/bin/bash

# Bash script to start all services
echo "🚀 Starting all services..."
echo ""

# Check if concurrently is installed
if [ ! -d "node_modules/concurrently" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🔵 Backend: http://localhost:5522"
echo "🟢 Frontend: http://localhost:3355"
echo "🟡 Admin: http://localhost:4468"
echo ""

npm run dev

