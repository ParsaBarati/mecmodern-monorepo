#!/bin/bash

echo "=========================================="
echo "🐘 PostgreSQL 15 Setup for Elevator"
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
PG_DATA="/var/lib/pgsql/15/data"
PG_SERVICE="postgresql-15"

# Step 1: Initialize
echo "Step 1: Initializing PostgreSQL 15..."
if [ -d "$PG_DATA" ] && [ -d "$PG_DATA/base" ]; then
    print_status "PostgreSQL already initialized"
else
    if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
        sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
        if [ $? -eq 0 ]; then
            print_status "PostgreSQL initialized"
        else
            print_error "Initialization failed"
            exit 1
        fi
    else
        print_error "postgresql-15-setup not found"
        exit 1
    fi
fi

# Step 2: Configure authentication
echo ""
echo "Step 2: Configuring authentication..."
if [ ! -f "$PG_DATA/pg_hba.conf" ]; then
    print_error "pg_hba.conf not found. PostgreSQL may not be initialized."
    exit 1
fi

sudo cp "$PG_DATA/pg_hba.conf" "$PG_DATA/pg_hba.conf.backup"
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

# Step 3: Start service
echo ""
echo "Step 3: Starting PostgreSQL..."
sudo systemctl start $PG_SERVICE
sudo systemctl enable $PG_SERVICE

if systemctl is-active --quiet $PG_SERVICE; then
    print_status "PostgreSQL is running"
else
    print_error "Failed to start PostgreSQL"
    sudo systemctl status $PG_SERVICE
    exit 1
fi

# Step 4: Set password
echo ""
echo "Step 4: Setting password..."
sudo -u postgres psql << EOF
ALTER USER postgres PASSWORD '${DB_PASSWORD}';
\q
EOF
print_status "Password set"

# Step 5: Create database
echo ""
echo "Step 5: Creating database..."
DB_EXISTS=$(sudo -u postgres psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw "${DB_NAME}" && echo "yes" || echo "no")
if [ "$DB_EXISTS" != "yes" ]; then
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";"
    print_status "Database created"
else
    print_status "Database already exists"
fi

# Step 6: Restart and test
echo ""
echo "Step 6: Restarting and testing..."
sudo systemctl restart $PG_SERVICE
sleep 3

PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "Connection test successful!"
else
    print_error "Connection test failed"
    print_info "Try manually: PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c \"SELECT version();\""
fi

echo ""
echo "=========================================="
echo "✅ PostgreSQL 15 Setup Complete!"
echo "=========================================="
echo ""
print_info "Service: $PG_SERVICE"
print_info "Data: $PG_DATA"
print_info "Database: $DB_NAME"
print_info "User: $DB_USER"
print_info "Password: $DB_PASSWORD"
echo ""

