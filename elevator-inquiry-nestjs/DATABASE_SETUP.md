# Database Setup Guide

## PostgreSQL Configuration

### Prerequisites
- PostgreSQL 12 or higher installed
- PostgreSQL service running

### Database Credentials

The application is configured to use the following PostgreSQL credentials:

```env
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
DATABASE_URL=postgresql://postgres:123456@localhost:5432/Elevator
```

### Setup Steps

#### 1. Create PostgreSQL Database

**Option A: Using psql command line**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE "Elevator";

# Exit psql
\q
```

**Option B: Using pgAdmin**
1. Open pgAdmin
2. Right-click on "Databases"
3. Select "Create" > "Database"
4. Enter database name: `Elevator`
5. Click "Save"

#### 2. Configure Environment Variables (Optional)

Create a `.env` file in the `elevator-inquiry-nestjs` directory:

```env
# Database Configuration
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
DB_HOST=localhost
DB_PORT=5432

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5522
NODE_ENV=development
```

If you don't create a `.env` file, the application will use the default values from `src/config/database.config.ts`.

#### 3. Install Dependencies

```bash
cd elevator-inquiry-nestjs
npm install
```

#### 4. Start the Application

```bash
npm run start:dev
```

The application will:
- Automatically create all database tables
- Create the default admin user
- Seed the database with initial data

### Default Admin User

The application automatically creates an admin user with the following credentials:

```
Email:    admin@elevator.com
Username: admin
Password: admin123
Role:     admin
```

**⚠️ IMPORTANT:** Change the admin password after first login in production!

### Database Schema

The application will automatically create the following tables:

- `users` - User accounts and authentication
- `motors` - Elevator motor catalog
- `sheaves` - Sheave catalog
- `ropes` - Rope catalog
- `liners` - Liner catalog
- `switches` - Switch catalog
- `drives` - Drive catalog
- `inquiries` - Customer inquiries

### Switching Back to SQLite (Development Only)

If you want to use SQLite instead of PostgreSQL for development:

1. Edit `src/config/database.config.ts`
2. Comment out the PostgreSQL configuration
3. Uncomment the SQLite configuration at the bottom
4. Restart the application

### Troubleshooting

#### Connection Error: "ECONNREFUSED"
- Make sure PostgreSQL service is running
- Check that the host and port are correct (default: localhost:5432)

#### Authentication Error: "password authentication failed"
- Verify your PostgreSQL password
- Update the password in `src/config/database.config.ts` or `.env` file

#### Database Does Not Exist
- Create the database manually using one of the methods above
- Make sure the database name matches exactly (case-sensitive)

#### Permission Denied
- Make sure the PostgreSQL user has permission to create tables
- Grant necessary permissions: `GRANT ALL PRIVILEGES ON DATABASE "Elevator" TO postgres;`

### Database Maintenance

#### Reset Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Drop and recreate database
DROP DATABASE "Elevator";
CREATE DATABASE "Elevator";
```

#### Backup Database
```bash
pg_dump -U postgres -d Elevator -f elevator_backup.sql
```

#### Restore Database
```bash
psql -U postgres -d Elevator -f elevator_backup.sql
```

### Production Deployment

For production deployment:

1. Set `synchronize: false` in `database.config.ts`
2. Use migrations instead of auto-sync
3. Change admin password immediately
4. Use strong JWT_SECRET
5. Use environment variables for all sensitive data
6. Enable SSL for database connections
7. Set up regular database backups

### Support

For issues or questions, refer to:
- TypeORM documentation: https://typeorm.io
- PostgreSQL documentation: https://www.postgresql.org/docs/
- NestJS documentation: https://docs.nestjs.com

