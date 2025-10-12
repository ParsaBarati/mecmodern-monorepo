# Environment Setup Script for Elevator Inquiry NestJS Backend
# This script helps set up environment variables for Windows

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Elevator Inquiry - Environment Setup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Database Configuration
$USERNAME_PG_DB = "postgres"
$PASSWORD_PG_DB = "123456"
$DATABASE_PG_DB = "Elevator"
$DB_HOST = "localhost"
$DB_PORT = "5432"
$DATABASE_URL = "postgresql://${USERNAME_PG_DB}:${PASSWORD_PG_DB}@${DB_HOST}:${DB_PORT}/${DATABASE_PG_DB}"

# Create .env file
$envContent = @"
# Database Configuration
USERNAME_PG_DB=$USERNAME_PG_DB
PASSWORD_PG_DB=$PASSWORD_PG_DB
DATABASE_PG_DB=$DATABASE_PG_DB
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DATABASE_URL=$DATABASE_URL

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production-$(Get-Random -Maximum 999999)
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5522
NODE_ENV=development
"@

try {
    # Save to .env file
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "[OK] .env file created successfully!" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Database Configuration:" -ForegroundColor Yellow
    Write-Host "  Host:     $DB_HOST" -ForegroundColor White
    Write-Host "  Port:     $DB_PORT" -ForegroundColor White
    Write-Host "  Database: $DATABASE_PG_DB" -ForegroundColor White
    Write-Host "  Username: $USERNAME_PG_DB" -ForegroundColor White
    Write-Host "  Password: $PASSWORD_PG_DB" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Default Admin User:" -ForegroundColor Yellow
    Write-Host "  Email:    admin@elevator.com" -ForegroundColor White
    Write-Host "  Username: admin" -ForegroundColor White
    Write-Host "  Password: admin123" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Next Steps:" -ForegroundColor Green
    Write-Host "1. Make sure PostgreSQL is installed and running" -ForegroundColor White
    Write-Host "2. Create database: CREATE DATABASE `"Elevator`";" -ForegroundColor White
    Write-Host "3. Run: npm install" -ForegroundColor White
    Write-Host "4. Run: npm run start:dev" -ForegroundColor White
    Write-Host ""
    
    Write-Host "[INFO] The application will automatically:" -ForegroundColor Cyan
    Write-Host "  - Create all database tables" -ForegroundColor White
    Write-Host "  - Create the default admin user" -ForegroundColor White
    Write-Host "  - Seed initial product data" -ForegroundColor White
    Write-Host ""
    
} catch {
    Write-Host "[ERROR] Failed to create .env file: $_" -ForegroundColor Red
    exit 1
}

Write-Host "Setup completed successfully!" -ForegroundColor Green

