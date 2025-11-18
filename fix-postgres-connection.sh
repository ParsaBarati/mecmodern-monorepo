#!/bin/bash

echo "=========================================="
echo "🔧 Fix PostgreSQL Connection Issue"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }
print_step() { echo -e "${BLUE}▶${NC} $1"; }

# Database Configuration
DB_NAME="Elevator"
DB_USER="postgres"
DB_PASSWORD="123456"

echo "=========================================="
echo "Step 1: Check PostgreSQL Service Status"
echo "=========================================="

if systemctl is-active --quiet postgresql || systemctl is-active --quiet postgresql-15; then
    print_status "PostgreSQL service is running"
    if systemctl is-active --quiet postgresql; then
        PG_SERVICE="postgresql"
    else
        PG_SERVICE="postgresql-15"
    fi
else
    print_error "PostgreSQL service is NOT running"
    print_step "Attempting to start PostgreSQL..."
    
    # Try to start postgresql service
    if sudo systemctl start postgresql 2>/dev/null; then
        PG_SERVICE="postgresql"
        print_status "PostgreSQL started successfully"
    elif sudo systemctl start postgresql-15 2>/dev/null; then
        PG_SERVICE="postgresql-15"
        print_status "PostgreSQL 15 started successfully"
    else
        print_error "Failed to start PostgreSQL automatically"
        print_info "Checking if PostgreSQL is installed..."
        
        if ! command -v psql &> /dev/null; then
            print_error "PostgreSQL is not installed!"
            print_info "Please run: sudo ./setup-postgres.sh"
            exit 1
        fi
        
        # Try to find PostgreSQL data directory
        if [ -d "/var/lib/pgsql/data" ]; then
            PG_DATA="/var/lib/pgsql/data"
        elif [ -d "/var/lib/pgsql/15/data" ]; then
            PG_DATA="/var/lib/pgsql/15/data"
            PG_SERVICE="postgresql-15"
        else
            print_error "PostgreSQL data directory not found!"
            print_info "Please run: sudo ./setup-postgres.sh"
            exit 1
        fi
        
        print_info "Trying to start PostgreSQL manually..."
        sudo systemctl start $PG_SERVICE
        sleep 2
        
        if systemctl is-active --quiet $PG_SERVICE; then
            print_status "PostgreSQL started successfully"
        else
            print_error "Still cannot start PostgreSQL"
            print_info "Check logs: sudo journalctl -u $PG_SERVICE -n 50"
            exit 1
        fi
    fi
fi

# Enable PostgreSQL on boot
sudo systemctl enable $PG_SERVICE 2>/dev/null || true

echo ""
echo "=========================================="
echo "Step 2: Check PostgreSQL Port"
echo "=========================================="

if netstat -tuln 2>/dev/null | grep -q ":5432" || ss -tuln 2>/dev/null | grep -q ":5432"; then
    print_status "PostgreSQL is listening on port 5432"
else
    print_error "PostgreSQL is NOT listening on port 5432"
    print_info "Restarting PostgreSQL service..."
    sudo systemctl restart $PG_SERVICE
    sleep 3
    
    if netstat -tuln 2>/dev/null | grep -q ":5432" || ss -tuln 2>/dev/null | grep -q ":5432"; then
        print_status "PostgreSQL is now listening on port 5432"
    else
        print_error "PostgreSQL still not listening on port 5432"
        print_info "Check PostgreSQL configuration and logs"
        exit 1
    fi
fi

echo ""
echo "=========================================="
echo "Step 3: Test Database Connection"
echo "=========================================="

print_info "Testing connection with password: ${DB_PASSWORD}"

# Test connection
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    print_status "Database connection successful!"
else
    print_error "Database connection failed"
    
    echo ""
    print_step "Attempting to fix connection issues..."
    
    # Check if database exists
    DB_EXISTS=$(sudo -u postgres psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw "${DB_NAME}" && echo "yes" || echo "no")
    
    if [ "$DB_EXISTS" != "yes" ]; then
        print_info "Database '${DB_NAME}' does not exist. Creating..."
        sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";" 2>/dev/null
        if [ $? -eq 0 ]; then
            print_status "Database '${DB_NAME}' created"
        else
            print_error "Failed to create database"
        fi
    else
        print_status "Database '${DB_NAME}' exists"
    fi
    
    # Try to set password again
    print_info "Setting postgres user password..."
    sudo -u postgres psql -c "ALTER USER postgres PASSWORD '${DB_PASSWORD}';" 2>/dev/null || true
    
    # Test connection again
    sleep 1
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1
    
    if [ $? -eq 0 ]; then
        print_status "Database connection successful after fix!"
    else
        print_error "Connection still failing"
        print_info "Trying to restart PostgreSQL..."
        sudo systemctl restart $PG_SERVICE
        sleep 3
        
        # Final test
        PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1
        if [ $? -eq 0 ]; then
            print_status "Database connection successful after restart!"
        else
            print_error "Connection still failing. Please check:"
            echo "  1. PostgreSQL is running: sudo systemctl status $PG_SERVICE"
            echo "  2. Password is correct: sudo -u postgres psql -c \"\\du\""
            echo "  3. Database exists: sudo -u postgres psql -l"
            echo "  4. pg_hba.conf allows connections: sudo cat /var/lib/pgsql/*/data/pg_hba.conf"
            exit 1
        fi
    fi
fi

echo ""
echo "=========================================="
echo "Step 4: Restart PM2 Services"
echo "=========================================="

print_info "Restarting elevator-backend to reconnect to database..."

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Restart backend
pm2 restart elevator-backend 2>/dev/null

if [ $? -eq 0 ]; then
    print_status "Backend restarted"
else
    print_info "Backend not found in PM2, starting from ecosystem config..."
    pm2 start ecosystem.config.js --only elevator-backend 2>/dev/null || true
fi

# Wait a moment for backend to start
sleep 3

# Check backend status
pm2 list | grep -q "elevator-backend.*online"

if [ $? -eq 0 ]; then
    print_status "Backend is online"
else
    print_error "Backend is not online. Check logs: pm2 logs elevator-backend"
fi

echo ""
echo "=========================================="
echo "✅ Fix Complete!"
echo "=========================================="
echo ""
print_info "PostgreSQL Status:"
systemctl is-active --quiet $PG_SERVICE && echo "  Service: Running ✓" || echo "  Service: Stopped ✗"
netstat -tuln 2>/dev/null | grep -q ":5432" && echo "  Port 5432: Listening ✓" || echo "  Port 5432: Not listening ✗"
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1 && echo "  Connection: OK ✓" || echo "  Connection: Failed ✗"

echo ""
print_info "PM2 Status:"
pm2 list | grep elevator

echo ""
print_info "Test Backend API:"
echo "  curl http://localhost:5522/api/health"

echo ""

