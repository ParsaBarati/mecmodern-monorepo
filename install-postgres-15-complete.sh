#!/bin/bash

echo "=========================================="
echo "🐘 Complete PostgreSQL 15 Installation"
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

# Step 1: Install PostgreSQL 15 from PGDG repository
echo "Step 1: Installing PostgreSQL 15..."
echo ""

if command -v psql &> /dev/null; then
    PG_VERSION=$(psql --version | grep -oE '[0-9]+' | head -1)
    if [ "$PG_VERSION" = "15" ]; then
        print_status "PostgreSQL 15 is already installed"
        psql --version
    else
        print_info "PostgreSQL $PG_VERSION is installed, but we need version 15"
        print_info "Installing PostgreSQL 15..."
    fi
else
    print_info "PostgreSQL not found. Installing PostgreSQL 15..."
fi

# Install PostgreSQL 15 from PGDG repository
if [ ! -f "/usr/pgsql-15/bin/postgres" ]; then
    print_info "Adding PostgreSQL official repository..."
    
    # For CentOS/RHEL 7
    if [ -f "/etc/redhat-release" ] && grep -q "release 7" /etc/redhat-release; then
        sudo yum install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-7-x86_64/pgdg-redhat-repo-latest.noarch.rpm
        sudo yum install -y postgresql15-server postgresql15
    # For CentOS/RHEL 8
    elif [ -f "/etc/redhat-release" ] && grep -q "release 8" /etc/redhat-release; then
        sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-8-x86_64/pgdg-redhat-repo-latest.noarch.rpm
        sudo dnf install -y postgresql15-server postgresql15
    # For CentOS/RHEL 9
    elif [ -f "/etc/redhat-release" ] && grep -q "release 9" /etc/redhat-release; then
        sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
        sudo dnf install -y postgresql15-server postgresql15
    else
        # Try standard installation
        print_info "Trying standard yum installation..."
        sudo yum install -y postgresql15-server postgresql15
    fi
    
    if [ $? -eq 0 ] && [ -f "/usr/pgsql-15/bin/postgres" ]; then
        print_status "PostgreSQL 15 installed successfully"
    else
        print_error "Failed to install PostgreSQL 15"
        print_info "Trying alternative: installing from EPEL or standard repository..."
        sudo yum install -y postgresql-server postgresql
    fi
else
    print_status "PostgreSQL 15 binaries already exist"
fi

# Step 2: Initialize database
echo ""
echo "Step 2: Initializing PostgreSQL..."
echo ""

PG_DATA="/var/lib/pgsql/15/data"
PG_SERVICE="postgresql-15"

# Check if we have postgresql-15-setup
if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
    if [ ! -d "$PG_DATA" ] || [ ! -d "$PG_DATA/base" ]; then
        print_info "Initializing PostgreSQL 15 database..."
        sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
        if [ $? -eq 0 ]; then
            print_status "Database initialized"
        else
            print_error "Initialization failed"
            exit 1
        fi
    else
        print_status "Database already initialized"
    fi
else
    # Manual initialization
    print_info "postgresql-15-setup not found, initializing manually..."
    
    if [ ! -d "$PG_DATA" ]; then
        sudo mkdir -p "$PG_DATA"
        sudo chown postgres:postgres "$PG_DATA"
        sudo chmod 700 "$PG_DATA"
        
        print_info "Running initdb manually..."
        sudo -u postgres /usr/pgsql-15/bin/initdb -D "$PG_DATA"
        
        if [ $? -eq 0 ]; then
            print_status "Database initialized manually"
        else
            print_error "Manual initialization failed"
            exit 1
        fi
    else
        print_status "Database directory already exists"
    fi
fi

# Step 3: Configure authentication
echo ""
echo "Step 3: Configuring authentication..."
echo ""

if [ ! -f "$PG_DATA/pg_hba.conf" ]; then
    print_error "pg_hba.conf not found. Database may not be initialized."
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

# Step 4: Start and enable service
echo ""
echo "Step 4: Starting PostgreSQL service..."
echo ""

# Try to start postgresql-15 service
if systemctl list-unit-files | grep -q postgresql-15.service; then
    sudo systemctl start $PG_SERVICE
    sudo systemctl enable $PG_SERVICE
else
    print_info "Service not found, creating systemd service..."
    
    # Create systemd service file
    sudo bash -c "cat > /etc/systemd/system/postgresql-15.service" << 'EOFSERVICE'
[Unit]
Description=PostgreSQL 15 database server
After=network.target

[Service]
Type=forking
User=postgres
Group=postgres
Environment=PGDATA=/var/lib/pgsql/15/data
ExecStart=/usr/pgsql-15/bin/pg_ctl start -D ${PGDATA} -l /var/lib/pgsql/15/data/logfile
ExecStop=/usr/pgsql-15/bin/pg_ctl stop -D ${PGDATA}
ExecReload=/usr/pgsql-15/bin/pg_ctl reload -D ${PGDATA}
TimeoutSec=0

[Install]
WantedBy=multi-user.target
EOFSERVICE
    
    sudo systemctl daemon-reload
    sudo systemctl start $PG_SERVICE
    sudo systemctl enable $PG_SERVICE
fi

sleep 3

if systemctl is-active --quiet $PG_SERVICE || pgrep -f "postgres.*15" > /dev/null; then
    print_status "PostgreSQL is running"
else
    print_error "Failed to start PostgreSQL"
    print_info "Trying to start manually..."
    sudo -u postgres /usr/pgsql-15/bin/pg_ctl start -D "$PG_DATA" -l "$PG_DATA/logfile"
    sleep 2
fi

# Step 5: Set password
echo ""
echo "Step 5: Setting password..."
echo ""

sudo -u postgres psql << EOF
ALTER USER postgres PASSWORD '${DB_PASSWORD}';
\q
EOF
print_status "Password set"

# Step 6: Create database
echo ""
echo "Step 6: Creating database..."
echo ""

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
echo ""

sleep 2
PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_status "Connection test successful!"
else
    print_error "Connection test failed"
    print_info "Try manually: PGPASSWORD=${DB_PASSWORD} psql -h localhost -U ${DB_USER} -d ${DB_NAME} -c \"SELECT version();\""
fi

echo ""
echo "=========================================="
echo "✅ Installation Complete!"
echo "=========================================="
echo ""

