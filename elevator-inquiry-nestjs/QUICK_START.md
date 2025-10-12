# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Create PostgreSQL Database
```bash
psql -U postgres
CREATE DATABASE "Elevator";
\q
```

### Step 2: Setup Environment (Optional)
```powershell
# Run this in PowerShell (Windows)
.\setup-env.ps1
```

Or manually create `.env` file with:
```env
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
```

### Step 3: Start the Application
```bash
npm install
npm run start:dev
```

## 🔐 Default Admin Credentials

| Field | Value |
|-------|-------|
| **Email** | admin@elevator.com |
| **Username** | admin |
| **Password** | admin123 |
| **Role** | admin |

## 📡 API Endpoints

```
Backend API:    http://localhost:5522
Health Check:   http://localhost:5522/api/health
Admin Login:    http://localhost:5522/auth/login
API Catalog:    http://localhost:5522/api/catalog
```

## 🔑 Test Admin Login

```bash
curl -X POST http://localhost:5522/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 📊 Database Tables

The application automatically creates:
- ✅ `users` - Admin and user accounts
- ✅ `motors` - Motor catalog
- ✅ `sheaves` - Sheave catalog  
- ✅ `ropes` - Rope catalog
- ✅ `liners` - Liner catalog
- ✅ `switches` - Switch catalog
- ✅ `drives` - Drive catalog
- ✅ `inquiries` - Customer inquiries

## 🛠️ Configuration

Default database settings (in `src/config/database.config.ts`):
```typescript
{
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '123456',
  database: 'Elevator'
}
```

## 📝 Notes

- The admin user is created automatically on first run
- Database tables are created automatically (synchronize: true)
- Sample product data is seeded automatically
- Change the admin password after first login!

## ⚠️ Troubleshooting

**Can't connect to database?**
- Check PostgreSQL is running: `pg_isready`
- Verify database exists: `psql -U postgres -l`

**Admin user not created?**
- Check console logs for errors
- Manually run SQL from `seeds/admin-user.sql`

**Port already in use?**
- Change PORT in `.env` or default in `main.ts`

For detailed setup instructions, see [DATABASE_SETUP.md](./DATABASE_SETUP.md)

