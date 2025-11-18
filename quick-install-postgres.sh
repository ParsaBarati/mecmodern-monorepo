#!/bin/bash

echo "=========================================="
echo "🐘 Quick PostgreSQL Installation"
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

# Step 1: Install PostgreSQL
echo "Step 1: Installing PostgreSQL..."
if command -v psql &> /dev/null; then
    print_status "PostgreSQL is already installed"
    psql --version
else
    print_info "Installing PostgreSQL..."
    sudo yum install -y postgresql-server postgresql-contrib
    if [ $? -eq 0 ]; then
        print_status "PostgreSQL installed"
    else
        print_error "Installation failed"
        exit 1
    fi
fi

# Step 2: Initialize
echo ""
echo "Step 2: Initializing PostgreSQL..."
if [ -d "/var/lib/pgsql/15/data" ]; then
    PG_DATA="/var/lib/pgsql/15/data"
    PG_SERVICE="postgresql-15"
    print_info "Found PostgreSQL 15"
elif [ -d "/var/lib/pgsql/data" ]; then
    PG_DATA="/var/lib/pgsql/data"
    PG_SERVICE="postgresql"
    print_info "Found standard PostgreSQL"
else
    print_info "Initializing PostgreSQL..."
    if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
        sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
        PG_DATA="/var/lib/pgsql/15/data"
        PG_SERVICE="postgresql-15"
    else
        sudo postgresql-setup initdb
        PG_DATA="/var/lib/pgsql/data"
        PG_SERVICE="postgresql"
    fi
    if [ $? -eq 0 ]; then
        print_status "PostgreSQL initialized"
    else
        print_error "Initialization failed"
        exit 1
    fi
fi

# Step 3: Configure authentication
echo ""
echo "Step 3: Configuring authentication..."
if [ -f "$PG_DATA/pg_hba.conf" ]; then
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
else
    print_error "pg_hba.conf not found"
    exit 1
fi

# Step 4: Start service
echo ""
echo "Step 4: Starting PostgreSQL..."
sudo systemctl start $PG_SERVICE
sudo systemctl enable $PG_SERVICE
if systemctl is-active --quiet $PG_SERVICE; then
    print_status "PostgreSQL is running"
else
    print_error "Failed to start PostgreSQL"
    exit 1
fi

# Step 5: Set password
echo ""
echo "Step 5: Setting password..."
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '${DB_PASSWORD}';" 2>/dev/null || \
sudo -u postgres psql << EOF
ALTER USER postgres PASSWORD '${DB_PASSWORD}';
\q
EOF
print_status "Password set"

# Step 6: Create database
echo ""
echo "Step 6: Creating database..."
DB_EXISTS=$(sudo -u postgres psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw "${DB_NAME}" && echo "yes" || echo "no")
if [ "$DB_EXISTS" != "yes" ]; then
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";"
    print_status "Database created"
else
    print_status "Database already exists"
fi

# Step 7: Test
echo ""
echo "Step 7: Testing connection..."
sleep 2
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "Connection successful!"
else
    print_error "Connection failed"
    exit 1
fi

echo ""
echo "=========================================="
echo "✅ PostgreSQL Installation Complete!"
echo "=========================================="
echo ""
print_info "Service: $PG_SERVICE"
print_info "Database: $DB_NAME"
print_info "User: $DB_USER"
print_info "Password: $DB_PASSWORD"
echo ""

