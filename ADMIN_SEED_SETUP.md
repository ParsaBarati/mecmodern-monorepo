# Admin User & Database Setup Summary

## ✅ What Has Been Configured

### 1. Admin User Seed
The admin user is **automatically created** when the application starts.

**Credentials:**
```
Email:    admin@elevator.com
Username: admin
Password: admin123
Role:     admin
```

Location: `elevator-inquiry-nestjs/src/modules/auth.service.ts` (createDefaultAdmin method)

### 2. PostgreSQL Database Configuration

**Database Credentials:**
```env
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
DATABASE_URL=postgresql://postgres:123456@localhost:5432/Elevator
```

**Configuration Files Created:**
- `elevator-inquiry-nestjs/src/config/database.config.ts` - Database configuration
- `elevator-inquiry-nestjs/setup-env.ps1` - Windows environment setup script
- `elevator-inquiry-nestjs/seeds/admin-user.sql` - Manual SQL seed file
- `elevator-inquiry-nestjs/DATABASE_SETUP.md` - Detailed setup guide
- `elevator-inquiry-nestjs/QUICK_START.md` - Quick reference guide

### 3. Package Updates
- ✅ Installed `pg` (PostgreSQL driver)
- ✅ Updated `app.module.ts` to use PostgreSQL
- ✅ Configured TypeORM for PostgreSQL

## 🚀 How to Use

### Quick Setup (3 Steps)

**1. Create PostgreSQL Database:**
```bash
# Open psql
psql -U postgres

# Create database
CREATE DATABASE "Elevator";

# Exit
\q
```

**2. (Optional) Setup Environment:**
```powershell
# Run in elevator-inquiry-nestjs directory
.\setup-env.ps1
```

**3. Start Application:**
```bash
cd elevator-inquiry-nestjs
npm install
npm run start:dev
```

The application will automatically:
- ✅ Create all database tables
- ✅ Create admin user (admin@elevator.com / admin123)
- ✅ Seed product catalog data

## 📁 File Structure

```
elevator-inquiry-nestjs/
├── src/
│   ├── config/
│   │   └── database.config.ts          # PostgreSQL configuration
│   ├── modules/
│   │   ├── auth.service.ts             # Admin user creation
│   │   └── seed.service.ts             # Product data seeding
│   └── entities/
│       └── user.entity.ts              # User schema
├── seeds/
│   └── admin-user.sql                  # Manual SQL seed
├── setup-env.ps1                       # Windows setup script
├── DATABASE_SETUP.md                   # Detailed guide
└── QUICK_START.md                      # Quick reference
```

## 🔄 Switching Between SQLite and PostgreSQL

### Currently: PostgreSQL (Production Ready)

To switch back to SQLite (development only):
1. Edit `src/config/database.config.ts`
2. Comment PostgreSQL config
3. Uncomment SQLite config
4. Restart application

## 🧪 Test Admin Login

### Using curl:
```bash
curl -X POST http://localhost:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Using PowerShell:
```powershell
$body = @{
    username = "admin"
    password = "admin123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5522/auth/login" `
  -Method Post `
  -Body $body `
  -ContentType "application/json"
```

### Expected Response:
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

## 📊 Database Tables

| Table | Description | Auto-Created | Auto-Seeded |
|-------|-------------|--------------|-------------|
| users | User accounts | ✅ | ✅ (admin) |
| motors | Motor catalog | ✅ | ✅ |
| sheaves | Sheave catalog | ✅ | ✅ |
| ropes | Rope catalog | ✅ | ✅ |
| liners | Liner catalog | ✅ | ✅ |
| switches | Switch catalog | ✅ | ✅ |
| drives | Drive catalog | ✅ | ✅ |
| inquiries | Customer inquiries | ✅ | ❌ |

## ⚡ Running the Full System

From the monorepo root:
```bash
npm start
```

This starts:
- 🔧 Backend API (PostgreSQL): http://localhost:5522
- 🌐 Frontend: http://localhost:3355
- 👨‍💼 Admin Panel: http://localhost:4468

## 🔐 Security Notes

⚠️ **IMPORTANT for Production:**
1. Change admin password after first login
2. Use strong JWT_SECRET (not default)
3. Set `synchronize: false` in database config
4. Use environment variables for credentials
5. Enable SSL for database connections
6. Set up regular database backups

## 📚 Additional Resources

- **Detailed Setup:** `elevator-inquiry-nestjs/DATABASE_SETUP.md`
- **Quick Start:** `elevator-inquiry-nestjs/QUICK_START.md`
- **Manual Seed:** `elevator-inquiry-nestjs/seeds/admin-user.sql`
- **Setup Script:** `elevator-inquiry-nestjs/setup-env.ps1`

## ❓ Common Issues

**Issue:** Can't connect to PostgreSQL
**Solution:** Make sure PostgreSQL is running and database exists

**Issue:** Admin user not created
**Solution:** Check console logs; run manual seed SQL if needed

**Issue:** Port 5522 already in use
**Solution:** Change PORT in .env or kill process using the port

---

**All files are ready! Your admin user will be automatically created on the next application start.**

