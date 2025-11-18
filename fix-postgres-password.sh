#!/bin/bash

echo "=========================================="
echo "🔧 Fix PostgreSQL Password & Setup"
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

# Step 1: Check PostgreSQL is running
echo "Step 1: Checking PostgreSQL status..."
if systemctl is-active --quiet postgresql-15; then
    print_status "PostgreSQL is running"
else
    print_info "Starting PostgreSQL..."
    sudo systemctl start postgresql-15
    sleep 2
    if systemctl is-active --quiet postgresql-15; then
        print_status "PostgreSQL started"
    else
        print_error "Failed to start PostgreSQL"
        exit 1
    fi
fi

# Step 2: Temporarily set authentication to trust, then set password
echo ""
echo "Step 2: Setting password..."

# Backup pg_hba.conf
sudo cp "$PG_DATA/pg_hba.conf" "$PG_DATA/pg_hba.conf.backup3"

# Temporarily set to trust for local connections
print_info "Temporarily setting authentication to 'trust' for password setup..."
sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     trust
host    all             all             127.0.0.1/32            trust
host    all             all             ::1/128                 trust
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            md5
host    replication     all             ::1/128                 md5
EOF

# Reload to apply trust authentication
sudo systemctl reload postgresql-15
sleep 2

# Now set password (no password needed with trust)
print_info "Setting password for postgres user..."
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '${DB_PASSWORD}';"

if [ $? -eq 0 ]; then
    print_status "Password set successfully"
else
    print_error "Failed to set password"
    # Restore backup
    sudo cp "$PG_DATA/pg_hba.conf.backup3" "$PG_DATA/pg_hba.conf"
    sudo systemctl reload postgresql-15
    exit 1
fi

# Step 3: Configure pg_hba.conf with md5 (now that password is set)
echo ""
echo "Step 3: Configuring md5 authentication..."
print_info "Setting pg_hba.conf to use md5 authentication..."
sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            md5
host    replication     all             ::1/128                 md5
EOF
print_status "md5 authentication configured"

# Step 4: Reload PostgreSQL configuration
echo ""
echo "Step 4: Reloading PostgreSQL configuration..."
sudo systemctl reload postgresql-15
sleep 2

# Step 5: Create database
echo ""
echo "Step 5: Creating database..."
DB_EXISTS=$(sudo -u postgres psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw "${DB_NAME}" && echo "yes" || echo "no")
if [ "$DB_EXISTS" != "yes" ]; then
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";"
    if [ $? -eq 0 ]; then
        print_status "Database created"
    else
        print_error "Failed to create database"
    fi
else
    print_status "Database already exists"
fi

# Step 6: Test connection with password
echo ""
echo "Step 6: Testing connection..."
sleep 2

# Test via TCP (localhost)
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "TCP connection test successful!"
else
    print_error "TCP connection test failed"
    print_info "Trying socket connection..."
    
    # Test via socket
    PGPASSWORD=${DB_PASSWORD} psql -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        print_status "Socket connection test successful!"
    else
        print_error "Both connection methods failed"
        print_info "Trying without password (local socket)..."
        sudo -u postgres psql -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
        if [ $? -eq 0 ]; then
            print_status "Local socket connection works"
            print_info "Password authentication may need restart"
        fi
    fi
fi

# Step 7: Restart PostgreSQL to ensure all changes are applied
echo ""
echo "Step 7: Restarting PostgreSQL..."
sudo systemctl restart postgresql-15
sleep 3

# Final test
echo ""
echo "Final connection test..."
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "✅ Connection successful after restart!"
    echo ""
    print_info "PostgreSQL is ready!"
    print_info "Database: $DB_NAME"
    print_info "User: $DB_USER"
    print_info "Password: $DB_PASSWORD"
else
    print_error "Connection still failing"
    print_info "Manual test:"
    echo "  PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c \"SELECT version();\""
fi

echo ""

