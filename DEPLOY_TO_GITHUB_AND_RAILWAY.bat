@echo off
REM ============================================
REM BAZ Marketplace - Complete GitHub + Railway Deployment (Windows)
REM Run this from the baz\ directory
REM ============================================

set GITHUB_USERNAME=davincie-code
set REPO_NAME=baz-marketplace

echo ============================================
echo   BAZ Marketplace - GitHub + Railway Deploy
echo ============================================
echo.
echo GitHub User: %GITHUB_USERNAME%
echo Repo Name:   %REPO_NAME%
echo.

REM Check if we're in the right directory
if not exist "package.json" (
    echo [ERROR] Run this script from the baz\ directory
    pause
    exit /b 1
)

echo.
echo [STEP 1] Install CLIs if needed
echo ============================================
where gh >nul 2>&1 || (
    echo GitHub CLI not found. Installing via winget...
    winget install --id GitHub.cli --silent --accept-source-agreements --accept-package-agreements
)

where railway >nul 2>&1 || (
    echo Railway CLI not found. Installing via npm...
    npm install -g @railway/cli
)

echo.
echo [STEP 2] Authenticate with GitHub
echo ============================================
gh auth status 2>nul || gh auth login

echo.
echo [STEP 3] Create GitHub Repository
echo ============================================
gh repo view %GITHUB_USERNAME%/%REPO_NAME% >nul 2>&1
if %errorlevel% equ 0 (
    echo Repository already exists. Using existing.
) else (
    echo Creating new repository...
    gh repo create %GITHUB_USERNAME%/%REPO_NAME% --description "BAZ Marketplace v2 - Ethiopia's Local Marketplace" --public --source=. --remote=origin --push
)

echo.
echo [STEP 4] Push All Branches
echo ============================================
git push --all origin
git push --tags origin

echo.
echo [STEP 5] Login to Railway
echo ============================================
railway login

echo.
echo [STEP 6] Initialize Railway Project
echo ============================================
railway init --name %REPO_NAME%

echo.
echo [STEP 7] Add Database Services
echo ============================================
echo Adding PostgreSQL...
railway add --database postgresql
echo Adding Redis...
railway add --database redis

echo.
echo [STEP 8] Deploy API Service
echo ============================================
railway up --service api --source apps\api --detach

echo.
echo [STEP 9] Deploy Web Service
echo ============================================
railway up --service web --source apps\web --detach

echo.
echo [STEP 10] IMPORTANT: Set Environment Variables in Railway Dashboard
echo ============================================
echo.
echo Go to: https://railway.app/dashboard
echo Click your project > Services > Variables
echo.
echo --- API Service Variables ---
echo DATABASE_URL=$${{Postgres.DATABASE_URL}}
echo REDIS_URL=$${{Redis.REDIS_URL}}
echo SESSION_SECRET=<generate with: openssl rand -base64 32>
echo SESSION_COOKIE_NAME=baz_session
echo SESSION_MAX_AGE=2592000
echo CORS_ORIGIN=https://$${{Web.RAILWAY_PUBLIC_DOMAIN}}
echo SMS_PROVIDER=console
echo NODE_ENV=production
echo PORT=3001
echo.
echo --- Web Service Variables ---
echo NEXT_PUBLIC_API_URL=https://$${{API.RAILWAY_PUBLIC_DOMAIN}}/v1
echo NEXT_PUBLIC_APP_URL=https://$${{Web.RAILWAY_PUBLIC_DOMAIN}}
echo NEXT_PUBLIC_DEFAULT_LOCALE=en
echo NEXT_PUBLIC_LOCALES=en,am
echo NODE_ENV=production
echo PORT=3000
echo.
echo --- S3/Object Storage (Cloudflare R2 - Free 10GB) ---
echo S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
echo S3_REGION=auto
echo S3_ACCESS_KEY=<your-r2-access-key>
echo S3_SECRET_KEY=<your-r2-secret-key>
echo S3_BUCKET=baz-listings
echo S3_PUBLIC_URL=https://pub-<bucket-id>.r2.dev
echo.
pause

echo.
echo [STEP 11] Run Database Migrations & Seed
echo ============================================
railway run --service api "npx prisma migrate deploy"
railway run --service api "npx tsx prisma/seed.ts"

echo.
echo [STEP 12] Get Deployment URLs
echo ============================================
for /f "tokens=*" %%a in ('railway status --service api --json 2^>nul ^| jq -r .url') do set API_URL=%%a
for /f "tokens=*" %%a in ('railway status --service web --json 2^>nul ^| jq -r .url') do set WEB_URL=%%a

if "%API_URL%"=="" set API_URL=Check Railway dashboard
if "%WEB_URL%"=="" set WEB_URL=Check Railway dashboard

echo.
echo ============================================
echo  DEPLOYMENT COMPLETE!
echo ============================================
echo.
echo Web:  %WEB_URL%
echo API:  %API_URL%
echo.
echo Railway Dashboard: https://railway.app/dashboard
echo GitHub Repo: https://github.com/%GITHUB_USERNAME%/%REPO_NAME%
echo.
echo Useful Commands:
echo   railway logs --service api
echo   railway logs --service web
echo   railway run --service api "npx prisma migrate deploy"
echo   railway shell --service api
echo.
echo For MinIO/S3: Use Cloudflare R2 (10 GB free)
echo https://developers.cloudflare.com/r2/
echo.
pause