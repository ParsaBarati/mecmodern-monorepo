# 🚀 Elevator Inquiry System

Complete elevator inquiry system with React frontend, NestJS backend, and TypeScript admin panel.

## 📋 System Overview

This system consists of three main components:

1. **React Frontend** (`elevator-inquiry-react`) - Customer inquiry form
2. **NestJS Backend** (`elevator-inquiry-nestjs`) - API server with TypeORM and SQLite database
3. **TypeScript Admin Panel** (`elevator-inquiry-admin`) - Management interface

## 🛠️ Quick Start

### Option 1: Start All Services (Recommended)
```bash
# Make startup script executable and run
chmod +x start-all.sh
./start-all.sh
```

### Option 2: Using npm scripts
```bash
# Install all dependencies
npm run install:all

# Start all services
npm start
```

### Option 3: Manual Start
```bash
# Terminal 1 - NestJS Backend
cd elevator-inquiry-nestjs
npm run start:dev

# Terminal 2 - Frontend
cd elevator-inquiry-react
npm start

# Terminal 3 - Admin Panel
cd elevator-inquiry-admin
npm start
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Admin Panel**: http://localhost:3001
- **NestJS Backend API**: http://localhost:5522
- **Health Check**: http://localhost:5522/api/health

## 🔑 Default Admin Credentials

- **Email**: `admin@elevator.com`
- **Password**: `admin123`

## 📊 System Features

### ✅ Complete API Implementation
- RESTful API endpoints for all elevator components
- JWT authentication for admin panel
- Comprehensive error handling
- Multi-tier fallback system

### ✅ Real Database with Seeded Data
- **6 Motor Brands**: KONE, OTIS, Schindler, ThyssenKrupp, Mitsubishi, Fujitec
- **8 Sheave Sizes**: 400mm to 1200mm diameter
- **12 Rope Types**: 8mm to 22mm diameter, multiple brands
- **8 Liner Models**: Various materials and sizes
- **12 Switch Types**: All elevator switch categories
- **13 Drive Models**: 3VF, AC2, VFD, Servo types

### ✅ Frontend-Backend Integration
- React app connects to backend APIs
- Real-time catalog data loading
- Inquiry submission with validation
- Fallback system: Backend → WordPress → Sample data

### ✅ Admin Panel Integration
- Complete API connectivity
- Authentication system
- Dashboard with statistics
- Full CRUD operations for all components
- Inquiry management with status updates

## 🔌 API Endpoints

### Public Endpoints
```
GET  /api/health                    - Health check
GET  /api/catalog                   - Get all elevator components
GET  /api/motors                    - Get all motors
GET  /api/sheaves                   - Get all sheaves
GET  /api/ropes                     - Get all ropes
GET  /api/liners                    - Get all liners
GET  /api/switches                  - Get all switches
GET  /api/drives                    - Get all drives
POST /api/inquiry                   - Submit new inquiry
GET  /api/inquiry/:id               - Get inquiry details
```

### Admin Endpoints (Authentication Required)
```
POST /api/auth/login                - Admin login
GET  /api/auth/me                   - Get current user
POST /api/auth/register             - Register new user

GET  /api/admin/dashboard           - Dashboard statistics
GET  /api/admin/inquiries           - Get all inquiries (paginated)
GET  /api/admin/inquiries/:id       - Get single inquiry
PUT  /api/admin/inquiries/:id/status - Update inquiry status

# CRUD operations for all components
GET    /api/admin/motors            - Get all motors
POST   /api/admin/motors            - Create new motor
GET    /api/admin/motors/:id        - Get single motor
PUT    /api/admin/motors/:id        - Update motor
DELETE /api/admin/motors/:id        - Delete motor

# Similar endpoints for sheaves, ropes, liners, switches, drives, users
```

## 🧪 Testing

### Test Backend API
```bash
cd elevator-inquiry-backend
node test-api.js
```

### Test All Services
```bash
npm test
```

## 📱 Available Scripts

```bash
# Start all services
npm start

# Install all dependencies
npm run install:all

# Build for production
npm run build

# Test backend API
npm test

# Clean all node_modules
npm run clean

# Development mode
npm run dev

# Complete setup
npm run setup
```

## 🚨 Troubleshooting

### Port Conflicts
```bash
# Kill processes using ports
lsof -ti:3000 | xargs kill -9  # Frontend
lsof -ti:3001 | xargs kill -9  # Admin Panel
lsof -ti:5522 | xargs kill -9  # Backend
```

### Database Issues
```bash
# Reset backend database
cd elevator-inquiry-backend
rm database.sqlite
npm start
```

### Dependencies Issues
```bash
# Clean install all dependencies
npm run clean
npm run install:all
```

## 🏗️ Project Structure

```
elevator-inquiry-system/
├── package.json                 # Root package.json with concurrent scripts
├── start-all.sh                # Complete startup script
├── README.md                   # This file
├── elevator-inquiry-nestjs/    # NestJS backend
│   ├── src/                   # Source code
│   │   ├── main.ts           # Application entry point
│   │   ├── app.module.ts     # Root module
│   │   ├── entities/         # TypeORM entities
│   │   └── modules/          # Feature modules
│   └── package.json
├── elevator-inquiry-react/     # React frontend
│   ├── src/                   # Source code
│   ├── public/                # Public assets
│   └── package.json
└── elevator-inquiry-admin/     # TypeScript admin panel
    ├── src/                   # Source code
    ├── public/                # Public assets
    └── package.json
```

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5522
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use production database (PostgreSQL/MySQL)
3. Set secure JWT secret
4. Use PM2 for process management

### Frontend & Admin Panel
1. Build for production: `npm run build`
2. Serve with nginx or Apache
3. Configure API endpoints for production

## 📞 Support

For issues or questions:
- Check the console logs
- Verify all services are running
- Test API endpoints manually
- Check database connectivity

## 📝 License

ISC License - Engineer Movvahedian Project

## 🎯 System Status

✅ **Complete API Implementation**
✅ **Real Database with Seeded Data**
✅ **Frontend-Backend Integration**
✅ **Admin Panel Connectivity**
✅ **Authentication System**
✅ **Comprehensive Component Catalog**
✅ **Inquiry Management**
✅ **Error Handling**
✅ **Fallback Systems**
✅ **Concurrent Development Setup**

Your elevator inquiry system is now fully operational! 🎉
