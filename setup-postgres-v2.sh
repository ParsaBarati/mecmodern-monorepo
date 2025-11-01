#!/bin/bash

echo "=========================================="
echo "🐘 PostgreSQL Setup v2 (PostgreSQL 15)"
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

# PostgreSQL 15 uses different paths
PG_DATA="/var/lib/pgsql/15/data"
PG_SERVICE="postgresql-15"

echo "=========================================="
echo "Step 1: Check Installation"
echo "=========================================="
print_status "PostgreSQL 15 is installed"
psql --version

echo ""
echo "=========================================="
echo "Step 2: Initialize Database"
echo "=========================================="

if [ ! -d "$PG_DATA" ]; then
    print_info "Initializing PostgreSQL 15..."
    sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
    print_status "Database initialized"
else
    print_status "Database already initialized at $PG_DATA"
fi

echo ""
echo "=========================================="
echo "Step 3: Configure Authentication"
echo "=========================================="

if [ -f "$PG_DATA/pg_hba.conf" ]; then
    print_info "Backing up pg_hba.conf..."
    sudo cp "$PG_DATA/pg_hba.conf" "$PG_DATA/pg_hba.conf.backup"
    
    print_info "Configuring authentication..."
    sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            md5
host    replication     all             ::1/128                 md5
EOF
    print_status "Authentication configured"
else
    print_error "pg_hba.conf not found at $PG_DATA/pg_hba.conf"
    exit 1
fi

echo ""
echo "=========================================="
echo "Step 4: Start PostgreSQL Service"
echo "=========================================="

sudo systemctl start $PG_SERVICE
if [ $? -eq 0 ]; then
    print_status "PostgreSQL service started"
else
    print_error "Failed to start PostgreSQL"
    print_info "Checking status..."
    sudo systemctl status $PG_SERVICE
    exit 1
fi

sudo systemctl enable $PG_SERVICE
print_status "PostgreSQL enabled on boot"

echo ""
echo "=========================================="
echo "Step 5: Set Password"
echo "=========================================="

print_info "Setting password for postgres user..."

# Try to set password
sudo -u postgres psql << EOF
ALTER USER postgres PASSWORD '${DB_PASSWORD}';
\q
EOF

if [ $? -eq 0 ]; then
    print_status "Password set successfully"
else
    print_error "Failed to set password"
fi

echo ""
echo "=========================================="
echo "Step 6: Create Database"
echo "=========================================="

# Check if database exists
DB_EXISTS=$(sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -qw ${DB_NAME} && echo "yes" || echo "no")

if [ "$DB_EXISTS" = "yes" ]; then
    print_info "Database '${DB_NAME}' already exists"
else
    print_info "Creating database '${DB_NAME}'..."
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";"
    
    if [ $? -eq 0 ]; then
        print_status "Database created"
    else
        print_error "Failed to create database"
    fi
fi

echo ""
echo "=========================================="
echo "Step 7: Restart PostgreSQL"
echo "=========================================="

print_info "Restarting to apply changes..."
sudo systemctl restart $PG_SERVICE
print_status "PostgreSQL restarted"

echo ""
echo "=========================================="
echo "Step 8: Test Connection"
echo "=========================================="

sleep 2

print_info "Testing connection..."
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    print_status "Connection test successful!"
else
    print_error "Connection test failed"
    print_info "Try: sudo systemctl status postgresql-15"
    exit 1
fi

echo ""
echo "=========================================="
echo "✅ PostgreSQL Setup Complete!"
echo "=========================================="
echo ""
print_info "Database Configuration:"
echo "  Host:     localhost"
echo "  Port:     5432"
echo "  Database: ${DB_NAME}"
echo "  User:     ${DB_USER}"
echo "  Password: ${DB_PASSWORD}"
echo ""
print_info "Service: $PG_SERVICE"
echo "  Status:  sudo systemctl status $PG_SERVICE"
echo "  Start:   sudo systemctl start $PG_SERVICE"
echo "  Stop:    sudo systemctl stop $PG_SERVICE"
echo "  Restart: sudo systemctl restart $PG_SERVICE"
echo ""

