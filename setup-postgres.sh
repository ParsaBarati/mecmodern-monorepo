#!/bin/bash

echo "=========================================="
echo "🐘 PostgreSQL Setup for Elevator Inquiry"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }

# Database Configuration (from production.env)
DB_NAME="Elevator"
DB_USER="postgres"
DB_PASSWORD="123456"

echo "=========================================="
echo "Step 1: Check PostgreSQL Installation"
echo "=========================================="

if command -v psql &> /dev/null; then
    print_status "PostgreSQL is installed"
    psql --version
else
    print_info "PostgreSQL not found. Installing..."
    
    # Install PostgreSQL
    sudo yum install -y postgresql-server postgresql-contrib
    
    if [ $? -eq 0 ]; then
        print_status "PostgreSQL installed successfully"
    else
        print_error "Failed to install PostgreSQL"
        exit 1
    fi
fi

echo ""
echo "=========================================="
echo "Step 2: Initialize PostgreSQL"
echo "=========================================="

# Check if PostgreSQL is initialized
if [ ! -d "/var/lib/pgsql/data/base" ]; then
    print_info "Initializing PostgreSQL database..."
    sudo postgresql-setup initdb
    print_status "PostgreSQL initialized"
else
    print_status "PostgreSQL already initialized"
fi

echo ""
echo "=========================================="
echo "Step 3: Configure Authentication"
echo "=========================================="

print_info "Configuring pg_hba.conf for password authentication..."

# Backup original pg_hba.conf
sudo cp /var/lib/pgsql/data/pg_hba.conf /var/lib/pgsql/data/pg_hba.conf.backup

# Update pg_hba.conf to use md5 authentication
sudo bash -c 'cat > /var/lib/pgsql/data/pg_hba.conf' << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# "local" is for Unix domain socket connections only
local   all             all                                     md5
# IPv4 local connections:
host    all             all             127.0.0.1/32            md5
# IPv6 local connections:
host    all             all             ::1/128                 md5
# Allow replication connections from localhost
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            md5
host    replication     all             ::1/128                 md5
EOF

print_status "pg_hba.conf configured"

echo ""
echo "=========================================="
echo "Step 4: Start PostgreSQL Service"
echo "=========================================="

sudo systemctl start postgresql

if [ $? -eq 0 ]; then
    print_status "PostgreSQL service started"
else
    print_error "Failed to start PostgreSQL"
    exit 1
fi

# Enable PostgreSQL to start on boot
sudo systemctl enable postgresql
print_status "PostgreSQL enabled on boot"

echo ""
echo "=========================================="
echo "Step 5: Set PostgreSQL Password"
echo "=========================================="

print_info "Setting password for postgres user..."

# Set password for postgres user
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '${DB_PASSWORD}';" 2>/dev/null

if [ $? -eq 0 ]; then
    print_status "Password set successfully"
else
    print_info "Attempting alternative method..."
    # Alternative method if the first one fails
    sudo -u postgres psql << EOF
ALTER USER postgres PASSWORD '${DB_PASSWORD}';
\q
EOF
    print_status "Password configured"
fi

echo ""
echo "=========================================="
echo "Step 6: Create Elevator Database"
echo "=========================================="

# Check if database exists
DB_EXISTS=$(sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -qw ${DB_NAME} && echo "yes" || echo "no")

if [ "$DB_EXISTS" = "yes" ]; then
    print_info "Database '${DB_NAME}' already exists"
else
    print_info "Creating database '${DB_NAME}'..."
    sudo -u postgres psql -c "CREATE DATABASE \"${DB_NAME}\";"
    
    if [ $? -eq 0 ]; then
        print_status "Database '${DB_NAME}' created"
    else
        print_error "Failed to create database"
        exit 1
    fi
fi

echo ""
echo "=========================================="
echo "Step 7: Test Connection"
echo "=========================================="

print_info "Testing database connection..."

PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    print_status "Connection test successful!"
else
    print_error "Connection test failed"
    print_info "You may need to restart PostgreSQL: sudo systemctl restart postgresql"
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
print_info "PostgreSQL Service Commands:"
echo "  Status:  sudo systemctl status postgresql"
echo "  Start:   sudo systemctl start postgresql"
echo "  Stop:    sudo systemctl stop postgresql"
echo "  Restart: sudo systemctl restart postgresql"
echo ""
print_info "Next steps:"
echo "  1. Run: cd /home/swaggerlexaplus/mecmodern-monorepo"
echo "  2. Run: ./deploy.sh"
echo ""

