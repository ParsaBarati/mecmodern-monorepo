# 🚀 Elevator Inquiry NestJS Backend

Modern NestJS backend API for the elevator inquiry system with TypeORM, SQLite database, and comprehensive elevator component management.

## 🚀 Features

- **NestJS Framework** - Modern, scalable Node.js framework
- **TypeORM Integration** - Type-safe database operations
- **SQLite Database** - Lightweight, file-based database
- **JWT Authentication** - Secure admin authentication
- **Comprehensive API** - Full CRUD operations for all components
- **TypeScript** - Full type safety and modern development experience
- **Swagger Documentation** - Auto-generated API documentation
- **CORS Enabled** - Frontend integration ready

## 📊 Database Entities

### Core Components
- **Motor** - Elevator motors with specifications
- **Sheave** - Motor sheaves with dimensions
- **Rope** - Elevator ropes with brands and diameters
- **Liner** - Rope liners with materials
- **Switch** - Control switches with types
- **Drive** - Motor drives with power ratings

### System Entities
- **User** - Admin users with authentication
- **Inquiry** - Customer inquiries with form data

## 🔌 API Endpoints

### Public Endpoints
```
GET  /api/health                    - Health check
GET  /api/catalog                   - Get all elevator components
POST /api/inquiry                   - Submit new inquiry
```

### Admin Endpoints (Authentication Required)
```
POST /auth/login                    - Admin login
GET  /auth/profile                  - Get current user profile

GET  /admin/dashboard               - Dashboard statistics
GET  /admin/motors                  - Get all motors
POST /admin/motors                  - Create new motor
GET  /admin/motors/:id              - Get single motor
PUT  /admin/motors/:id              - Update motor
DELETE /admin/motors/:id            - Delete motor

# Similar CRUD endpoints for sheaves, ropes, liners, switches, drives, inquiries
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm (v8 or higher)

### Quick Start
```bash
# Install dependencies
npm install

# Start development server
npm run start:dev
```

### Available Scripts
```bash
npm run start          # Start production server
npm run start:dev      # Start development server with hot reload
npm run start:debug    # Start with debugging
npm run build          # Build for production
npm run test           # Run tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Run tests with coverage
npm run lint           # Run ESLint
npm run format         # Format code with Prettier
```

## 🔧 Configuration

### Environment Variables
```env
PORT=5522
NODE_ENV=development
JWT_SECRET=your-secret-key
```

### Database Configuration
The application uses SQLite with TypeORM:
- **Database**: `elevator_inquiry.db`
- **Synchronize**: `true` (development only)
- **Entities**: Auto-loaded from `src/entities/`

## 🔑 Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 📱 Frontend Integration

### React Frontend
- Connects to `http://localhost:5522/api/catalog`
- Submits inquiries to `http://localhost:5522/api/inquiry`
- Fallback system: Backend → WordPress → Sample data

### Admin Panel
- Connects to `http://localhost:5522/admin/*`
- JWT authentication required
- Full CRUD operations for all components

## 🏗️ Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts             # Root module
├── app.controller.ts         # Root controller
├── app.service.ts            # Root service
├── entities/                 # TypeORM entities
│   ├── user.entity.ts
│   ├── motor.entity.ts
│   ├── sheave.entity.ts
│   ├── rope.entity.ts
│   ├── liner.entity.ts
│   ├── switch.entity.ts
│   ├── drive.entity.ts
│   └── inquiry.entity.ts
└── modules/                  # Feature modules
    ├── auth.module.ts        # Authentication
    ├── admin.module.ts       # Admin operations
    └── public.module.ts      # Public API
```

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Change `JWT_SECRET` to a secure random string
3. Use a production database (PostgreSQL/MySQL)
4. Build the application: `npm run build`
5. Start production server: `npm run start:prod`

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

## 📊 API Response Format

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔍 Error Handling

All endpoints return consistent error responses:
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed error description"
}
```

## 📝 License

ISC License - Engineer Movvahedian Project

## 🎯 System Status

✅ **NestJS Framework** - Modern, scalable architecture
✅ **TypeORM Integration** - Type-safe database operations
✅ **Complete API Implementation** - All endpoints working
✅ **Authentication System** - JWT-based admin auth
✅ **Database Entities** - All elevator components
✅ **Frontend Integration** - React and admin panel ready
✅ **Error Handling** - Comprehensive error management
✅ **TypeScript** - Full type safety

Your NestJS elevator inquiry backend is ready for production! 🎉