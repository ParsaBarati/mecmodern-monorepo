# Login Troubleshooting Guide

## ✅ Login Now Supports Email OR Username!

You can now login with **either**:

### Option 1: Using Email
```json
{
  "email": "admin@elevator.com",
  "password": "admin123"
}
```

### Option 2: Using Username
```json
{
  "username": "admin",
  "password": "admin123"
}
```

## 🔴 Fixing 503 Service Unavailable Error

The 503 error you're getting means the backend service is either:
1. Not running on the server
2. Can't connect to the database
3. The application crashed during startup

### Step 1: Check if Backend is Running

**On your server (79.132.193.248):**
```bash
# Check if the service is running
netstat -tulpn | grep 5522

# Or check Node processes
ps aux | grep node
```

### Step 2: Check PostgreSQL Database

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Or
pg_isready

# Test database connection
psql -U postgres -d Elevator -c "SELECT 1;"
```

### Step 3: Check Application Logs

```bash
# If running with npm
cd /path/to/elevator-inquiry-nestjs
npm run start:dev

# Check for errors in console output
```

### Step 4: Verify Database Configuration

Make sure your server has the correct database credentials:

**Create `.env` file on server:**
```bash
cd /path/to/elevator-inquiry-nestjs
nano .env
```

Add:
```env
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
DB_HOST=localhost
DB_PORT=5432
PORT=5522
```

### Step 5: Restart the Backend

```bash
# Stop any running instances
pkill -f "node.*nest"

# Start the backend
cd elevator-inquiry-nestjs
npm run start:dev

# Or for production
npm run build
npm run start:prod
```

## 🧪 Test Login (Both Methods Work!)

### Test 1: Login with Email
```bash
curl -X POST http://79.132.193.248:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@elevator.com",
    "password": "admin123"
  }'
```

### Test 2: Login with Username
```bash
curl -X POST http://79.132.193.248:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

### Test 3: Check Health Endpoint
```bash
curl http://79.132.193.248:5522/api/health
```

### Expected Success Response
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@elevator.com",
    "role": "admin"
  }
}
```

## 🔍 Common Issues & Solutions

### Issue: "Username or email is required"
**Solution:** Make sure you send either `username` OR `email` in the request body.

### Issue: "Invalid credentials"
**Solution:** 
- Check password is correct: `admin123`
- Make sure admin user was created (check logs on startup)
- Verify user exists in database:
  ```sql
  psql -U postgres -d Elevator -c "SELECT * FROM users WHERE email='admin@elevator.com';"
  ```

### Issue: Connection Timeout
**Solution:**
- Check firewall allows port 5522
- Verify backend is listening on 0.0.0.0 (not just localhost)
- Update main.ts to listen on all interfaces:
  ```typescript
  await app.listen(port, '0.0.0.0');
  ```

### Issue: CORS Error
**Solution:** Already fixed! Added your production IP to CORS whitelist.

## 📋 Deployment Checklist

- [ ] PostgreSQL installed and running
- [ ] Database "Elevator" created
- [ ] Backend dependencies installed (`npm install`)
- [ ] `.env` file configured with correct credentials
- [ ] Backend running (`npm run start:dev` or `npm run start:prod`)
- [ ] Port 5522 accessible (firewall rules)
- [ ] Admin user created (check startup logs)
- [ ] Test login endpoint with curl

## 🚀 Quick Deployment Script

```bash
#!/bin/bash
# Run this on your server (79.132.193.248)

cd /path/to/mecmodern-monorepo/elevator-inquiry-nestjs

# Install dependencies
npm install

# Create database (if not exists)
sudo -u postgres psql -c "CREATE DATABASE \"Elevator\";" 2>/dev/null || true

# Create .env file
cat > .env << EOF
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
DB_HOST=localhost
DB_PORT=5432
PORT=5522
NODE_ENV=production
JWT_SECRET=$(openssl rand -base64 32)
EOF

# Build and start
npm run build
npm run start:prod
```

## 📞 Need Help?

If backend is still not starting, check the console output for specific errors:
- Database connection errors
- Port already in use
- Missing dependencies
- TypeScript compilation errors

Share the error logs for more specific help!

