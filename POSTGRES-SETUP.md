# 🐘 PostgreSQL Setup for Elevator Inquiry

## Problem
Your elevator-backend is failing with:
```
error: password authentication failed for user "postgres"
```

This means PostgreSQL either:
- Is not installed
- Is not running
- Database "Elevator" doesn't exist
- Password is incorrect

---

## ✅ Quick Fix (5 minutes)

### On Your Server (via SSH):

```bash
# 1. Navigate to project
cd /home/swaggerlexaplus/mecmodern-monorepo

# 2. Make setup script executable
chmod +x setup-postgres.sh

# 3. Run PostgreSQL setup
sudo ./setup-postgres.sh
```

This script will automatically:
- ✅ Install PostgreSQL (if needed)
- ✅ Initialize database
- ✅ Configure authentication
- ✅ Start PostgreSQL service
- ✅ Set postgres password to '123456'
- ✅ Create 'Elevator' database
- ✅ Test connection

---

## 🔄 After PostgreSQL Setup

Once PostgreSQL is running, deploy your app:

```bash
cd /home/swaggerlexaplus/mecmodern-monorepo
./deploy.sh
```

---

## 🔍 Verify PostgreSQL is Working

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Test connection manually
PGPASSWORD=123456 psql -h localhost -U postgres -d Elevator -c "SELECT version();"

# List databases
sudo -u postgres psql -l
```

---

## 🛠️ Manual Setup (if script fails)

### 1. Install PostgreSQL
```bash
sudo yum install -y postgresql-server postgresql-contrib
```

### 2. Initialize Database
```bash
sudo postgresql-setup initdb
```

### 3. Configure Authentication

Edit `/var/lib/pgsql/data/pg_hba.conf`:
```bash
sudo nano /var/lib/pgsql/data/pg_hba.conf
```

Change all `ident` and `peer` to `md5`:
```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

### 4. Start PostgreSQL
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 5. Set Password
```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '123456';"
```

### 6. Create Database
```bash
sudo -u postgres psql -c 'CREATE DATABASE "Elevator";'
```

### 7. Test Connection
```bash
PGPASSWORD=123456 psql -h localhost -U postgres -d Elevator -c "SELECT version();"
```

---

## 📋 PostgreSQL Commands

```bash
# Service Management
sudo systemctl status postgresql    # Check status
sudo systemctl start postgresql     # Start service
sudo systemctl stop postgresql      # Stop service
sudo systemctl restart postgresql   # Restart service
sudo systemctl enable postgresql    # Enable on boot

# Database Commands
sudo -u postgres psql               # Open PostgreSQL prompt
sudo -u postgres psql -l            # List all databases
sudo -u postgres psql -d Elevator   # Connect to Elevator database

# Inside psql prompt:
\l                                  # List databases
\dt                                 # List tables
\d tablename                        # Describe table
\q                                  # Quit
```

---

## 🔐 Security Note

The default password is `123456`. For production, you should:
1. Change it to a strong password
2. Update `elevator-inquiry-nestjs/production.env`
3. Restart the backend

```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'your-strong-password';"
```

Then update `production.env`:
```env
PASSWORD_PG_DB=your-strong-password
```

---

## ❓ Troubleshooting

### Error: "could not connect to server"
```bash
# PostgreSQL service is not running
sudo systemctl start postgresql
```

### Error: "database does not exist"
```bash
# Create the database
sudo -u postgres psql -c 'CREATE DATABASE "Elevator";'
```

### Error: "password authentication failed"
```bash
# Reset the password
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '123456';"

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Error: "pg_hba.conf rejects connection"
```bash
# Fix authentication method
sudo nano /var/lib/pgsql/data/pg_hba.conf
# Change 'ident' to 'md5'

# Restart PostgreSQL
sudo systemctl restart postgresql
```

---

## 🎯 Expected Result

After setup, you should see:

```bash
pm2 list
```

```
┌────┬─────────────────┬─────────┬─────────┬──────────┬────────┬──────┬───────────┐
│ id │ name            │ ...     │ status  │ ...      │ ...    │ ...  │ ...       │
├────┼─────────────────┼─────────┼─────────┼──────────┼────────┼──────┼───────────┤
│ 85 │ elevator-admin  │ ...     │ online  │ ...      │ ...    │ ...  │ ...       │
│ 83 │ elevator-backend│ ...     │ online  │ ...      │ ...    │ ...  │ ...       │
│ 84 │ elevator-front  │ ...     │ online  │ ...      │ ...    │ ...  │ ...       │
└────┴─────────────────┴─────────┴─────────┴──────────┴────────┴──────┴───────────┘
```

And:
- ✅ http://79.132.193.248:3355 (Frontend)
- ✅ http://79.132.193.248:4468 (Admin)
- ✅ http://79.132.193.248:5522/api/health (Backend)

No more "password authentication failed" errors!

