# Elevator Inquiry System - Project Navigation Guide

## 🚀 Quick Start

```bash
# From the Elevator directory, run:
bash elevator-inquiry-admin/start-all.sh
```

## 📦 Project Structure

```
Elevator/
├── elevator-inquiry-nestjs/    # Backend API (NestJS + TypeORM + SQLite)
├── elevator-inquiry-react/     # Customer-facing Frontend (React)
└── elevator-inquiry-admin/     # Admin Dashboard (React)
```

## 🌐 Service Ports

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| **NestJS Backend** | 5522 | http://localhost:5522 | REST API Server |
| **React Frontend** | 3355 | http://localhost:3355 | Customer Form |
| **Admin Panel** | 4468 | http://localhost:4468 | Admin Dashboard |

## 🔑 Default Credentials

**Admin Login:**
- Email: `admin@elevator.com`
- Password: `admin123`

## 📍 Key API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/catalog` - Get all products catalog
- `POST /api/inquiry` - Submit new inquiry

### Admin Endpoints (Require Auth)
- `POST /auth/login` - Admin login
- `GET /auth/profile` - Get admin profile
- `GET /admin/dashboard` - Dashboard stats
- `GET /admin/inquiries` - List all inquiries
- `GET|POST|PUT|DELETE /admin/motors` - Motor management
- `GET|POST|PUT|DELETE /admin/sheaves` - Sheave management
- `GET|POST|PUT|DELETE /admin/ropes` - Rope management
- `GET|POST|PUT|DELETE /admin/liners` - Liner management
- `GET|POST|PUT|DELETE /admin/switches` - Switch management
- `GET|POST|PUT|DELETE /admin/drives` - Drive management

## 📂 Important Directories

### Backend (elevator-inquiry-nestjs)
```
src/
├── auth/           # Authentication module
├── admin/          # Admin CRUD operations
├── public/         # Public API endpoints
├── entities/       # Database entities
└── main.ts         # App entry point
```

### Frontend (elevator-inquiry-react)
```
src/
├── components/     # Reusable UI components
│   ├── steps/      # Multi-step form steps
│   └── ui/         # UI primitives
├── pages/          # Page components
├── services/       # API service layer
└── App.tsx         # Main app component
```

### Admin (elevator-inquiry-admin)
```
src/
├── components/     # Admin UI components
├── contexts/       # React contexts (Auth)
├── pages/          # Admin pages
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   └── [Resource]Management.tsx
├── services/       # API service layer
└── App.tsx         # Main app component
```

## 🗄️ Database

- **Type:** SQLite
- **Location:** `elevator-inquiry-nestjs/elevator_inquiry.db`
- **Auto-seeded:** Yes (on first run)

## 🛠️ Development Commands

### Backend
```bash
cd elevator-inquiry-nestjs
npm run start:dev    # Development mode with hot-reload
npm run build        # Build for production
npm run start:prod   # Run production build
```

### Frontend
```bash
cd elevator-inquiry-react
npm start           # Development server (port 3355)
npm run build       # Build for production
```

### Admin
```bash
cd elevator-inquiry-admin
npm start           # Development server (port 4468)
npm run build       # Build for production
```

## 🔧 Environment Files

All projects use `production.env` for environment variables:
- Database path
- API URLs
- Port configurations
- CORS settings

## 📝 Common Tasks

### Add New Product Type
1. Create entity in `elevator-inquiry-nestjs/src/entities/`
2. Create module in `elevator-inquiry-nestjs/src/admin/`
3. Add CRUD endpoints
4. Update admin UI in `elevator-inquiry-admin/src/pages/`

### Modify Form Steps
1. Edit components in `elevator-inquiry-react/src/components/steps/`
2. Update form state in parent component
3. Add validation rules using `createValidationRules`

### Update Dashboard Stats
1. Modify `elevator-inquiry-nestjs/src/admin/admin.controller.ts`
2. Update `elevator-inquiry-admin/src/pages/Dashboard.tsx`

## 🐛 Troubleshooting

**Port already in use:**
```bash
# Find and kill process on port
lsof -ti:5522 | xargs kill -9
```

**Database locked:**
```bash
# Stop all servers, delete lock file
rm elevator-inquiry-nestjs/elevator_inquiry.db-journal
```

**CORS issues:**
- Check `production.env` CORS settings
- Verify API_URL in frontend `.env` files

## 📦 Tech Stack

- **Backend:** NestJS, TypeORM, SQLite, JWT, Bcrypt
- **Frontend:** React 19, Styled Components, Axios
- **Admin:** React 19, Styled Components, Recharts, React Router

## 🎨 UI Components

All projects use **Yekan Bakh** Persian font family with professional styling components located in `src/components/ui/`.

