#!/bin/bash

echo "=========================================="
echo "🔧 Simple PostgreSQL Password Fix"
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
DB_PASSWORD="123456"
PG_DATA="/var/lib/pgsql/15/data"

# Step 1: Stop PostgreSQL
echo "Step 1: Stopping PostgreSQL..."
sudo systemctl stop postgresql-15
sleep 2

# Step 2: Set pg_hba.conf to trust
echo ""
echo "Step 2: Setting authentication to 'trust'..."
sudo cp "$PG_DATA/pg_hba.conf" "$PG_DATA/pg_hba.conf.backup"
sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     trust
host    all             all             127.0.0.1/32            trust
host    all             all             ::1/128                 trust
EOF
print_status "pg_hba.conf set to trust"

# Step 3: Start PostgreSQL
echo ""
echo "Step 3: Starting PostgreSQL..."
sudo systemctl start postgresql-15
sleep 3

# Step 4: Set password (no password needed now)
echo ""
echo "Step 4: Setting password..."
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '${DB_PASSWORD}';" 2>&1

if [ $? -eq 0 ]; then
    print_status "Password set successfully"
else
    print_error "Failed to set password"
    exit 1
fi

# Step 5: Create database
echo ""
echo "Step 5: Creating database..."
sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";" 2>&1 | grep -v "already exists" || true
print_status "Database check completed"

# Step 6: Set pg_hba.conf back to md5
echo ""
echo "Step 6: Setting authentication back to 'md5'..."
sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            md5
host    replication     all             ::1/128                 md5
EOF
print_status "pg_hba.conf set to md5"

# Step 7: Reload PostgreSQL
echo ""
echo "Step 7: Reloading PostgreSQL..."
sudo systemctl reload postgresql-15
sleep 2

# Step 8: Test connection
echo ""
echo "Step 8: Testing connection..."
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U postgres -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    print_status "✅ Connection test successful!"
    echo ""
    print_info "PostgreSQL is ready!"
    print_info "Database: $DB_NAME"
    print_info "User: postgres"
    print_info "Password: $DB_PASSWORD"
else
    print_error "Connection test failed"
    print_info "Trying restart..."
    sudo systemctl restart postgresql-15
    sleep 3
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U postgres -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        print_status "✅ Connection successful after restart!"
    else
        print_error "Connection still failing"
        print_info "Manual test: PGPASSWORD=${DB_PASSWORD} psql -h localhost -U postgres -d ${DB_NAME} -c \"SELECT version();\""
    fi
fi

echo ""

