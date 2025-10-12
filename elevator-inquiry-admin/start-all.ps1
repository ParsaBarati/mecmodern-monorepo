# Elevator Inquiry System - Complete Startup Script for Windows
Write-Host "Starting Complete Elevator Inquiry System..." -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""

function Print-Status {
    param($message)
    Write-Host "[OK] $message" -ForegroundColor Green
}

function Print-Info {
    param($message)
    Write-Host "[INFO] $message" -ForegroundColor Cyan
}

function Print-Warning {
    param($message)
    Write-Host "[WARN] $message" -ForegroundColor Yellow
}

function Print-Error {
    param($message)
    Write-Host "[ERROR] $message" -ForegroundColor Red
}

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Print-Error "Node.js is not installed. Please install Node.js first."
    exit 1
}

# Check if npm is installed
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Print-Error "npm is not installed. Please install npm first."
    exit 1
}

Print-Info "Node.js version: $(node --version)"
Print-Info "npm version: $(npm --version)"
Write-Host ""

# Get the root directory (parent of elevator-inquiry-admin)
$rootDir = Split-Path -Parent $PSScriptRoot

# Install root dependencies
Print-Info "Installing root dependencies..."
Set-Location $rootDir
npm install
Write-Host ""

# Install backend dependencies
Print-Info "Installing NestJS backend dependencies..."
Set-Location "$rootDir\elevator-inquiry-nestjs"
if (-not (Test-Path "node_modules")) {
    npm install
    Print-Status "NestJS backend dependencies installed"
} else {
    Print-Info "NestJS backend dependencies already installed"
}
Write-Host ""

# Install frontend dependencies
Print-Info "Installing frontend dependencies..."
Set-Location "$rootDir\elevator-inquiry-react"
if (-not (Test-Path "node_modules")) {
    npm install
    Print-Status "Frontend dependencies installed"
} else {
    Print-Info "Frontend dependencies already installed"
}
Write-Host ""

# Install admin panel dependencies
Print-Info "Installing admin panel dependencies..."
Set-Location "$rootDir\elevator-inquiry-admin"
if (-not (Test-Path "node_modules")) {
    npm install
    Print-Status "Admin panel dependencies installed"
} else {
    Print-Info "Admin panel dependencies already installed"
}
Write-Host ""

# Return to root directory
Set-Location $rootDir

# Start all services
Print-Info "Starting all services..."
Write-Host ""
Print-Info "Services will start on the following ports:"
Print-Info "  - NestJS Backend API: http://localhost:5522"
Print-Info "  - React Frontend: http://localhost:3000"
Print-Info "  - Admin Panel: http://localhost:3001"
Write-Host ""
Print-Info "Default Admin Credentials:"
Print-Info "  - Email: admin@elevator.com"
Print-Info "  - Password: admin123"
Write-Host ""
Print-Warning "Press Ctrl+C to stop all services"
Write-Host ""

# Start all services concurrently
npm start
