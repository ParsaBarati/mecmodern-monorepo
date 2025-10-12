# 🚀 Elevator Inquiry System - Complete Setup Guide

Complete setup guide for the Elevator Inquiry System with React frontend, Node.js backend, and TypeScript admin panel.

## 📋 System Overview

This system consists of three main components:

1. **React Frontend** (`elevator-inquiry-react`) - Customer inquiry form
2. **Node.js Backend** (`elevator-inquiry-backend`) - API server with database
3. **TypeScript Admin Panel** (`elevator-inquiry-admin`) - Management interface

## 🛠️ Prerequisites

- **Node.js** (v16 or higher)
- **npm** (v8 or higher)
- **Git** (for cloning repositories)

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
# Navigate to backend directory
cd elevator-inquiry-backend

# Make startup script executable
chmod +x start.sh

# Start the server
./start.sh
```

The backend will:
- Install dependencies automatically
- Create database and seed with real data
- Start server on port 5522
- Create default admin user

**Default Admin Credentials:**
- Email: `admin@elevator.com`
- Password: `admin123`

### 2. Start the React Frontend

```bash
# Navigate to frontend directory
cd elevator-inquiry-react

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will start on `http://localhost:3000`

### 3. Start the Admin Panel

```bash
# Navigate to admin directory
cd elevator-inquiry-admin

# Install dependencies
npm install

# Start the development server
npm start
```

The admin panel will start on `http://localhost:3001`

## 🔧 Manual Setup (Step by Step)

### Backend Setup

```bash
cd elevator-inquiry-backend

# Install dependencies
npm install

# Create environment file
cat > .env << EOF
PORT=5522
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
EOF

# Start the server
npm start
```

### Frontend Setup

```bash
cd elevator-inquiry-react

# Install dependencies
npm install

# Start development server
npm start
```

### Admin Panel Setup

```bash
cd elevator-inquiry-admin

# Install dependencies
npm install

# Start development server
npm start
```

## 🧪 Testing the System

### Test Backend API

```bash
cd elevator-inquiry-backend

# Run the test script
node test-api.js
```

### Test Frontend Connection

1. Open `http://localhost:3000`
2. Fill out the inquiry form
3. Submit and check browser console for API calls

### Test Admin Panel

1. Open `http://localhost:3001`
2. Login with admin credentials
3. Check dashboard and component management

## 📊 Database Information

The system uses SQLite database with comprehensive real-world data:

- **6 Motor Brands**: KONE, OTIS, Schindler, ThyssenKrupp, Mitsubishi, Fujitec
- **8 Sheave Sizes**: 400mm to 1200mm diameter
- **12 Rope Types**: 8mm to 22mm diameter, multiple brands
- **8 Liner Models**: Various materials and sizes
- **12 Switch Types**: All elevator switch categories
- **13 Drive Models**: 3VF, AC2, VFD, Servo types

## 🔌 API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/catalog` - Get all components
- `POST /api/inquiry` - Submit inquiry

### Admin Endpoints (Authentication Required)
- `POST /api/auth/login` - Admin login
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/inquiries` - Manage inquiries
- CRUD operations for all components

## 🌐 Access URLs

- **Frontend**: http://localhost:3000
- **Admin Panel**: http://localhost:3001
- **Backend API**: http://localhost:5522
- **Health Check**: http://localhost:5522/api/health

## 🔑 Default Credentials

- **Admin Email**: `admin@elevator.com`
- **Admin Password**: `admin123`

## 🚨 Troubleshooting

### Backend Issues

1. **Port 5522 already in use**:
   ```bash
   # Kill process using port 5522
   lsof -ti:5522 | xargs kill -9
   ```

2. **Database issues**:
   ```bash
   # Delete database and restart
   rm database.sqlite
   npm start
   ```

3. **Dependencies issues**:
   ```bash
   # Clean install
   rm -rf node_modules package-lock.json
   npm install
   ```

### Frontend Issues

1. **API connection failed**:
   - Ensure backend is running on port 5522
   - Check browser console for CORS errors
   - Verify API endpoints in `useElevatorData.js`

2. **Build issues**:
   ```bash
   # Clean build
   rm -rf build node_modules package-lock.json
   npm install
   npm start
   ```

### Admin Panel Issues

1. **Authentication failed**:
   - Verify backend is running
   - Check admin credentials
   - Clear browser localStorage

2. **API connection failed**:
   - Ensure backend is running on port 5522
   - Check `api.ts` configuration
   - Verify JWT token in localStorage

## 📱 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use production database (PostgreSQL/MySQL)
3. Set secure JWT secret
4. Use PM2 for process management

### Frontend
1. Build for production: `npm run build`
2. Serve with nginx or Apache
3. Configure API endpoints for production

### Admin Panel
1. Build for production: `npm run build`
2. Serve with nginx or Apache
3. Configure API endpoints for production

## 🔄 Development Workflow

1. **Start backend first** (port 5522)
2. **Start frontend** (port 3000)
3. **Start admin panel** (port 3001)
4. **Test all connections**
5. **Make changes and test**

## 📞 Support

For issues or questions:
- Check the console logs
- Verify all services are running
- Test API endpoints manually
- Check database connectivity

## 🎯 System Features

✅ **Complete API Implementation**
✅ **Real Database with Seeded Data**
✅ **Frontend-Backend Integration**
✅ **Admin Panel Connectivity**
✅ **Authentication System**
✅ **Comprehensive Component Catalog**
✅ **Inquiry Management**
✅ **Error Handling**
✅ **Fallback Systems**

Your elevator inquiry system is now fully operational! 🎉
