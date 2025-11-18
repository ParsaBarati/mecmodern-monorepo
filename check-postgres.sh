#!/bin/bash

echo "=========================================="
echo "🔍 Checking PostgreSQL Installation"
echo "=========================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() { echo -e "${GREEN}✓${NC} $1"; }
print_error() { echo -e "${RED}✗${NC} $1"; }
print_info() { echo -e "${YELLOW}ℹ${NC} $1"; }
print_step() { echo -e "${BLUE}▶${NC} $1"; }

echo "Checking PostgreSQL installation..."
echo ""

# Check psql
if command -v psql &> /dev/null; then
    print_status "psql command found"
    psql --version
    PG_VERSION=$(psql --version | grep -oE '[0-9]+' | head -1)
    echo "  Detected version: $PG_VERSION"
else
    print_error "psql command not found"
fi

echo ""
echo "Checking PostgreSQL binaries..."
echo ""

# Check for PostgreSQL 15 binaries
if [ -f "/usr/pgsql-15/bin/postgres" ]; then
    print_status "PostgreSQL 15 binaries found at /usr/pgsql-15/bin/"
    ls -la /usr/pgsql-15/bin/ | head -10
else
    print_error "PostgreSQL 15 binaries not found at /usr/pgsql-15/bin/"
fi

# Check for postgresql-15-setup
if [ -f "/usr/pgsql-15/bin/postgresql-15-setup" ]; then
    print_status "postgresql-15-setup found"
else
    print_error "postgresql-15-setup not found"
    print_info "Looking for alternative setup commands..."
    find /usr -name "*postgresql*setup*" 2>/dev/null | head -5
fi

echo ""
echo "Checking systemd services..."
echo ""

# Check services
if systemctl list-unit-files | grep -q postgresql-15; then
    print_status "postgresql-15 service exists"
    systemctl status postgresql-15 --no-pager | head -10
else
    print_error "postgresql-15 service not found"
fi

if systemctl list-unit-files | grep -q postgresql; then
    print_status "postgresql service exists"
    systemctl status postgresql --no-pager | head -10
else
    print_error "postgresql service not found"
fi

echo ""
echo "Checking data directories..."
echo ""

if [ -d "/var/lib/pgsql/15/data" ]; then
    print_status "PostgreSQL 15 data directory exists: /var/lib/pgsql/15/data"
    ls -la /var/lib/pgsql/15/data/ | head -5
else
    print_error "PostgreSQL 15 data directory not found"
fi

if [ -d "/var/lib/pgsql/data" ]; then
    print_status "Standard PostgreSQL data directory exists: /var/lib/pgsql/data"
    ls -la /var/lib/pgsql/data/ | head -5
else
    print_error "Standard PostgreSQL data directory not found"
fi

echo ""
echo "Checking installed packages..."
echo ""

if command -v rpm &> /dev/null; then
    print_info "Installed PostgreSQL packages:"
    rpm -qa | grep -i postgresql | head -10
fi

if command -v yum &> /dev/null; then
    print_info "Available PostgreSQL packages:"
    yum list available | grep -i postgresql | head -10
fi

echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="
echo ""

