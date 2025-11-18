#!/bin/bash

echo "=========================================="
echo "🔧 Test PostgreSQL & Restart Backend"
echo "=========================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }

DB_NAME="Elevator"
DB_USER="postgres"
DB_PASSWORD="123456"

# Step 1: Restart PostgreSQL
echo "Step 1: Restarting PostgreSQL..."
sudo systemctl restart postgresql-15
sleep 3

if systemctl is-active --quiet postgresql-15; then
    print_status "PostgreSQL is running"
else
    print_error "PostgreSQL is not running"
    sudo systemctl status postgresql-15
    exit 1
fi

# Step 2: Test connection
echo ""
echo "Step 2: Testing connection..."
for i in 1 2 3; do
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        print_status "Connection successful!"
        break
    else
        if [ $i -lt 3 ]; then
            print_info "Retrying... (attempt $i/3)"
            sleep 2
        else
            print_error "Connection failed after 3 attempts"
            echo ""
            print_info "Manual test command:"
            echo "  PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c \"SELECT version();\""
            echo ""
            print_info "Checking PostgreSQL status..."
            sudo systemctl status postgresql-15 --no-pager -l
            exit 1
        fi
    fi
done

# Step 3: Restart Backend
echo ""
echo "Step 3: Restarting Backend..."
pm2 restart elevator-backend

if [ $? -eq 0 ]; then
    print_status "Backend restarted"
else
    print_info "Backend not found, starting from ecosystem..."
    cd /home/swaggerlexaplus/mecmodern-monorepo
    pm2 start ecosystem.config.js --only elevator-backend
fi

# Step 4: Check Backend status
echo ""
echo "Step 4: Checking Backend status..."
sleep 3
pm2 list | grep elevator-backend

echo ""
print_info "View logs: pm2 logs elevator-backend --lines 20"
echo ""

