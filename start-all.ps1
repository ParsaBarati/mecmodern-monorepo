# PowerShell script to start all services
Write-Host "🚀 Starting all services..." -ForegroundColor Green
Write-Host ""

# Check if concurrently is installed
if (-not (Test-Path "node_modules\concurrently")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "🔵 Backend: http://localhost:5522" -ForegroundColor Blue
Write-Host "🟢 Frontend: http://localhost:3355" -ForegroundColor Green
Write-Host "🟡 Admin: http://localhost:4468" -ForegroundColor Yellow
Write-Host ""

npm run dev

