# API Configuration Guide

## ✅ What I Fixed

### Problem
- Admin panel and frontend were hardcoded to connect to `http://79.132.193.248:5522` (remote server)
- That server was not running, causing CORS and connection errors
- Login was failing with "Network Error"

### Solution
Changed all apps to use **local backend** by default with environment variable support.

## 📡 Current Configuration

### All Services Running Locally

| Service | URL | Status |
|---------|-----|--------|
| **Backend API** | http://localhost:5522 | ✅ Running |
| **Frontend** | http://localhost:3355 | ✅ Running |
| **Admin Panel** | http://localhost:4468 | ✅ Running |

## 🔐 Login Credentials

You can now login with **email OR username**:

### Option 1: Email Login
```json
{
  "email": "admin@elevator.com",
  "password": "admin123"
}
```

### Option 2: Username Login
```json
{
  "username": "admin",
  "password": "admin123"
}
```

## 🎯 Test Login Now

1. Open **Admin Panel**: http://localhost:4468
2. Login with:
   - Email: `admin@elevator.com`
   - Password: `admin123`
3. It should work! ✅

## 🌐 Using Different API URLs

### Development (Local Backend - Default)
No configuration needed! Already set to `http://localhost:5522`

### Production (Remote Server)

Create `.env` files in each project:

#### Backend (`elevator-inquiry-nestjs/.env`)
```env
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
PORT=5522
```

#### Admin Panel (`elevator-inquiry-admin/.env`)
```env
REACT_APP_API_URL=http://79.132.193.248:5522
```

#### Frontend (`elevator-inquiry-react/.env`)
```env
REACT_APP_API_URL=http://79.132.193.248:5522
```

**Note:** `.env` files are gitignored, so you need to create them manually.

## 📁 Files Updated

### ✅ Fixed Files
1. `elevator-inquiry-admin/src/services/api.ts`
   - Changed from: `'http://79.132.193.248:5522'`
   - Changed to: `process.env.REACT_APP_API_URL || 'http://localhost:5522'`

2. `elevator-inquiry-react/src/hooks/useElevatorData.js`
   - Changed from: Hardcoded URLs
   - Changed to: `process.env.REACT_APP_API_URL || 'http://localhost:5522'`

3. `elevator-inquiry-nestjs/src/modules/auth.service.ts`
   - ✅ Now accepts email OR username for login

4. `elevator-inquiry-nestjs/src/modules/auth.controller.ts`
   - ✅ Accepts both `email` and `username` in login request

5. `elevator-inquiry-nestjs/src/main.ts`
   - ✅ Listens on `0.0.0.0` (all network interfaces)
   - ✅ CORS configured for production IPs

## 🚀 Quick Start

### Local Development (Current Setup)
```bash
# From project root
npm start
```

This starts all three services connected to local backend!

### Production Deployment

When you're ready to deploy to `79.132.193.248`:

1. **Setup PostgreSQL on server**
   ```bash
   sudo -u postgres psql -c "CREATE DATABASE \"Elevator\";"
   ```

2. **Deploy backend**
   ```bash
   cd elevator-inquiry-nestjs
   npm install
   npm run build
   npm run start:prod
   ```

3. **Configure frontends**
   Create `.env` files pointing to production URL

4. **Build and deploy frontends**
   ```bash
   cd elevator-inquiry-admin
   npm run build
   # Deploy build folder to web server
   ```

## ✅ Current Status

- ✅ Backend running on localhost:5522
- ✅ Frontend running on localhost:3355
- ✅ Admin panel running on localhost:4468
- ✅ All services connected to local backend
- ✅ Login works with email OR username
- ✅ CORS properly configured
- ✅ Ready for local development

## 🧪 Test Everything

### Test Backend Health
```bash
curl http://localhost:5522/api/health
```

### Test Login (Email)
```bash
curl -X POST http://localhost:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@elevator.com","password":"admin123"}'
```

### Test Login (Username)
```bash
curl -X POST http://localhost:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Test Admin Panel
1. Open: http://localhost:4468
2. Login with admin@elevator.com / admin123
3. Should work perfectly! ✅

## 📝 Summary

**Before:** Trying to connect to non-existent remote server ❌
**After:** Connected to local backend, everything works! ✅

**Login:** Now supports both email AND username ✅
**CORS:** Fixed for both local and production ✅
**Environment:** Easy to switch between local and production ✅

