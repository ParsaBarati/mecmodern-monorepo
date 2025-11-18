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

# Detect PostgreSQL version and paths
PG_SERVICE=""
PG_DATA=""
PG_SETUP_CMD=""

if command -v psql &> /dev/null; then
    PG_VERSION=$(psql --version | grep -oE '[0-9]+' | head -1)
    print_status "PostgreSQL is installed (version detected: $PG_VERSION)"
    psql --version
else
    print_info "PostgreSQL not found. Installing..."
    
    # Install PostgreSQL
    sudo yum install -y postgresql-server postgresql-contrib
    
    if [ $? -eq 0 ]; then
        print_status "PostgreSQL installed successfully"
        # Try to detect version after installation
        if command -v psql &> /dev/null; then
            PG_VERSION=$(psql --version | grep -oE '[0-9]+' | head -1)
        fi
    else
        print_error "Failed to install PostgreSQL"
        exit 1
    fi
fi

# Determine PostgreSQL paths based on version
if [ "$PG_VERSION" = "15" ] || [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
    PG_DATA="/var/lib/pgsql/15/data"
    PG_SERVICE="postgresql-15"
    PG_SETUP_CMD="/usr/pgsql-15/bin/postgresql-15-setup"
    print_info "Detected PostgreSQL 15"
elif [ -d "/var/lib/pgsql/data" ]; then
    PG_DATA="/var/lib/pgsql/data"
    PG_SERVICE="postgresql"
    if command -v postgresql-setup &> /dev/null; then
        PG_SETUP_CMD="postgresql-setup"
    else
        PG_SETUP_CMD="postgresql-setup"
    fi
    print_info "Detected standard PostgreSQL"
else
    # Check if PostgreSQL 15 setup exists
    if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
        PG_DATA="/var/lib/pgsql/15/data"
        PG_SERVICE="postgresql-15"
        PG_SETUP_CMD="/usr/pgsql-15/bin/postgresql-15-setup"
        print_info "Using PostgreSQL 15 (default)"
    else
        PG_DATA="/var/lib/pgsql/data"
        PG_SERVICE="postgresql"
        PG_SETUP_CMD="postgresql-setup"
        print_info "Using standard PostgreSQL (default)"
    fi
fi

echo ""
echo "=========================================="
echo "Step 2: Initialize PostgreSQL"
echo "=========================================="

# Check if PostgreSQL is initialized
if [ ! -d "$PG_DATA" ] || [ ! -d "$PG_DATA/base" ]; then
    print_info "Initializing PostgreSQL database..."
    
    # Use the correct setup command based on version
    if [ "$PG_SERVICE" = "postgresql-15" ]; then
        if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
            sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
        else
            print_error "postgresql-15-setup not found at /usr/pgsql-15/bin/postgresql-15-setup"
            exit 1
        fi
    else
        if command -v postgresql-setup &> /dev/null; then
            sudo postgresql-setup initdb
        else
            print_error "postgresql-setup command not found"
            exit 1
        fi
    fi
    
    if [ $? -eq 0 ]; then
        print_status "PostgreSQL initialized at $PG_DATA"
        # Verify the directory was created
        if [ -d "$PG_DATA" ]; then
            print_status "Data directory confirmed: $PG_DATA"
        else
            print_error "Data directory not found after initialization"
            exit 1
        fi
    else
        print_error "Failed to initialize PostgreSQL"
        exit 1
    fi
else
    print_status "PostgreSQL already initialized at $PG_DATA"
fi

echo ""
echo "=========================================="
echo "Step 3: Configure Authentication"
echo "=========================================="

print_info "Configuring pg_hba.conf for password authentication..."

# Ensure pg_hba.conf exists
if [ ! -f "$PG_DATA/pg_hba.conf" ]; then
    print_error "pg_hba.conf not found at $PG_DATA/pg_hba.conf"
    print_info "PostgreSQL may not be initialized. Trying to initialize..."
    if [ "$PG_SERVICE" = "postgresql-15" ]; then
        sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
    else
        sudo postgresql-setup initdb
    fi
    sleep 2
fi

# Backup original pg_hba.conf
if [ -f "$PG_DATA/pg_hba.conf" ]; then
    sudo cp "$PG_DATA/pg_hba.conf" "$PG_DATA/pg_hba.conf.backup"
else
    print_error "Cannot find pg_hba.conf. PostgreSQL may not be properly initialized."
    exit 1
fi

# Update pg_hba.conf to use md5 authentication
sudo bash -c "cat > $PG_DATA/pg_hba.conf" << 'EOF'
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

sudo systemctl start $PG_SERVICE

if [ $? -eq 0 ]; then
    print_status "PostgreSQL service started ($PG_SERVICE)"
else
    print_error "Failed to start PostgreSQL ($PG_SERVICE)"
    print_info "Checking service status..."
    sudo systemctl status $PG_SERVICE
    exit 1
fi

# Enable PostgreSQL to start on boot
sudo systemctl enable $PG_SERVICE
print_status "PostgreSQL enabled on boot ($PG_SERVICE)"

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
echo "Step 7: Restart PostgreSQL"
echo "=========================================="

print_info "Restarting PostgreSQL to apply all changes..."
sudo systemctl restart $PG_SERVICE
sleep 3

if systemctl is-active --quiet $PG_SERVICE; then
    print_status "PostgreSQL restarted successfully"
else
    print_error "PostgreSQL failed to restart"
    sudo systemctl status $PG_SERVICE
    exit 1
fi

echo ""
echo "=========================================="
echo "Step 8: Test Connection"
echo "=========================================="

print_info "Testing database connection..."

# Try connection multiple times with delays
for i in 1 2 3; do
    PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        print_status "Connection test successful!"
        break
    else
        if [ $i -lt 3 ]; then
            print_info "Connection test failed, retrying in 2 seconds... (attempt $i/3)"
            sleep 2
        else
            print_error "Connection test failed after 3 attempts"
            print_info "Trying manual connection test..."
            echo ""
            echo "Manual test command:"
            echo "  PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c \"SELECT version();\""
            echo ""
            print_info "If manual test works, you can proceed. The issue might be timing-related."
            print_info "You can try: sudo systemctl restart $PG_SERVICE"
        fi
    fi
done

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
echo "  Service: $PG_SERVICE"
echo "  Status:  sudo systemctl status $PG_SERVICE"
echo "  Start:   sudo systemctl start $PG_SERVICE"
echo "  Stop:    sudo systemctl stop $PG_SERVICE"
echo "  Restart: sudo systemctl restart $PG_SERVICE"
echo ""
print_info "Next steps:"
echo "  1. Run: cd /home/swaggerlexaplus/mecmodern-monorepo"
echo "  2. Run: ./deploy.sh"
echo ""

