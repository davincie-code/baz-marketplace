@echo off
REM BAZ Marketplace - Development Mode Startup Script
REM Starts Docker infrastructure + API + Web servers

echo ==========================================
echo   BAZ Marketplace - Development Mode
echo ==========================================
echo.

REM Check if Docker is running
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Desktop is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo [INFO] Starting infrastructure (PostgreSQL, Redis, MinIO)...
docker-compose up -d

echo [INFO] Waiting for services to be healthy...
timeout /t 10 >nul

echo [INFO] Setting up database...
cd apps\api
call npx prisma generate
call npx prisma migrate dev --name init
call npx tsx prisma\seed.ts
cd ..\..

echo.
echo ==========================================
echo   Starting development servers...
echo ==========================================
echo.

echo [INFO] Starting API server on port 3001...
start "BAZ API" cmd /k "cd /d %~dp0\apps\api && npm run dev"

echo [INFO] Starting Web server on port 3000...
start "BAZ Web" cmd /k "cd /d %~dp0\apps\web && npm run dev"

echo.
echo ==========================================
echo   Development servers running!
echo ==========================================
echo.
echo Web UI:         http://localhost:3000
echo API:            http://localhost:3001
echo MinIO Console:  http://localhost:9001 (baz_admin / baz_dev_password)
echo.
echo Close this window to stop all servers.
echo.

pause