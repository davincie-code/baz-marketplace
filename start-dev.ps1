<# 
.SYNOPSIS
    Start BAZ Marketplace in development mode (UI mode with hot reload)

.DESCRIPTION
    Starts PostgreSQL, Redis, MinIO via Docker Compose, then runs:
    - API server on http://localhost:3001 (with hot reload via tsx watch)
    - Web server on http://localhost:3000 (with hot reload via Next.js)

.PREREQUISITES
    - Docker Desktop running
    - pnpm installed
    - Dependencies installed (pnpm install)

.EXAMPLE
    .\start-dev.ps1
#>

param(
    [switch]$SkipDocker,
    [switch]$SkipDbSetup
)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  BAZ Marketplace - Development Mode" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker
if (-not $SkipDocker) {
    Write-Host "Checking Docker..." -ForegroundColor Yellow
    try {
        docker version --format '{{.Server.Version}}' | Out-Null
        Write-Host "✓ Docker is running" -ForegroundColor Green
    } catch {
        Write-Host "✗ Docker Desktop is not running!" -ForegroundColor Red
        Write-Host "Please start Docker Desktop and try again." -ForegroundColor Red
        exit 1
    }
}

# Start infrastructure
if (-not $SkipDocker) {
    Write-Host ""
    Write-Host "Starting infrastructure (PostgreSQL, Redis, MinIO)..." -ForegroundColor Yellow
    docker-compose up -d
    
    Write-Host "Waiting for services to be healthy..." -ForegroundColor Yellow
    $maxWait = 60
    $elapsed = 0
    while ($elapsed -lt $maxWait) {
        $postgres = docker inspect baz_postgres --format '{{.State.Health.Status}}' 2>$null
        $redis = docker inspect baz_redis --format '{{.State.Health.Status}}' 2>$null
        $minio = docker inspect baz_minio --format '{{.State.Health.Status}}' 2>$null
        
        if ($postgres -eq 'healthy' -and $redis -eq 'healthy' -and $minio -eq 'healthy') {
            Write-Host "✓ All services healthy!" -ForegroundColor Green
            break
        }
        Start-Sleep 3
        $elapsed += 3
        Write-Host "  Waiting... ($elapsed/${maxWait}s)" -ForegroundColor Gray
    }
    
    if ($elapsed -ge $maxWait) {
        Write-Host "⚠ Services taking longer than expected. Continuing anyway..." -ForegroundColor Yellow
    }
}

# Setup database
if (-not $SkipDbSetup) {
    Write-Host ""
    Write-Host "Setting up database..." -ForegroundColor Yellow
    Set-Location apps/api
    
    Write-Host "Generating Prisma client..." -ForegroundColor Yellow
    npx prisma generate
    
    Write-Host "Running migrations..." -ForegroundColor Yellow
    npx prisma migrate dev --name init
    
    Write-Host "Seeding database..." -ForegroundColor Yellow
    npx tsx prisma/seed.ts
    
    Set-Location ../..
}

# Start development servers
Write-Host ""
Write-Host "Starting development servers..." -ForegroundColor Yellow
Write-Host ""

# Start API in background
Write-Host "Starting API server (port 3001)..." -ForegroundColor Cyan
$apiJob = Start-Job -ScriptBlock {
    Set-Location "$PSScriptRoot/baz/apps/api"
    npm run dev
} -WorkingDirectory "$PSScriptRoot/baz/apps/api"

# Start Web in background
Write-Host "Starting Web server (port 3000)..." -ForegroundColor Cyan
$webJob = Start-Job -ScriptBlock {
    Set-Location "$PSScriptRoot/baz/apps/web"
    npm run dev
} -WorkingDirectory "$PSScriptRoot/baz/apps/web"

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Development servers starting..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Web UI:      http://localhost:3000" -ForegroundColor Green
Write-Host "🔧 API:         http://localhost:3001" -ForegroundColor Green
Write-Host "📊 MinIO Console: http://localhost:9001" -ForegroundColor Green
Write-Host "   (login: baz_admin / baz_dev_password)" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

# Wait for user to stop
try {
    while ($true) {
        Start-Sleep 1
    }
} finally {
    Write-Host ""
    Write-Host "Stopping servers..." -ForegroundColor Yellow
    Stop-Job $apiJob, $webJob
    Remove-Job $apiJob, $webJob -Force
    Write-Host "Done!" -ForegroundColor Green
}