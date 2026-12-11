#!/bin/bash
# ============================================
# BAZ Marketplace - Complete GitHub + Railway Deployment Script
# Run this from the baz/ directory
# ============================================

set -e  # Exit on any error

# Configuration
GITHUB_USERNAME="davincie-code"
REPO_NAME="baz-marketplace"
REPO_DESCRIPTION="BAZ Marketplace v2 - Ethiopia's Local Marketplace (Next.js 15, React 19, TypeScript, Tailwind, Prisma, PostgreSQL, Redis, MinIO)"

echo "============================================"
echo "  BAZ Marketplace - GitHub + Railway Deploy"
echo "============================================"
echo ""
echo "GitHub User: $GITHUB_USERNAME"
echo "Repo Name:   $REPO_NAME"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "apps/web" ] || [ ! -d "apps/api" ]; then
    echo "❌ Error: Run this script from the baz/ directory"
    exit 1
fi

# Check for gh CLI (GitHub CLI)
if ! command -v gh &> /dev/null; then
    echo "⚠️  GitHub CLI (gh) not found. Installing..."
    # Try to install based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install gh
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
        echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
        sudo apt update && sudo apt install gh -y
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        echo "Please install GitHub CLI manually: https://cli.github.com/"
        echo "Or use: winget install --id GitHub.cli"
        exit 1
    fi
fi

# Check for railway CLI
if ! command -v railway &> /dev/null; then
    echo "⚠️  Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

echo ""
echo "📋 Step 1: Authenticate with GitHub"
echo "============================================"
gh auth status 2>/dev/null || gh auth login

echo ""
echo "📋 Step 2: Create GitHub Repository"
echo "============================================"
# Check if repo already exists
if gh repo view "$GITHUB_USERNAME/$REPO_NAME" &>/dev/null; then
    echo "Repository $GITHUB_USERNAME/$REPO_NAME already exists"
    read -p "Use existing repo? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted."
        exit 1
    fi
else
    echo "Creating new repository..."
    gh repo create "$GITHUB_USERNAME/$REPO_NAME" \
        --description "$REPO_DESCRIPTION" \
        --public \
        --source=. \
        --remote=origin \
        --push
    echo "✅ Repository created and initial push done!"
fi

echo ""
echo "📋 Step 3: Verify Git Setup"
echo "============================================"
git remote -v
git status

echo ""
echo "📋 Step 4: Push All Branches and Tags"
echo "============================================"
git push --all origin
git push --tags origin

echo ""
echo "📋 Step 5: Login to Railway"
echo "============================================"
railway login

echo ""
echo "📋 Step 6: Create Railway Project"
echo "============================================"
# Check if project exists
PROJECT_EXISTS=$(railway list 2>/dev/null | grep -c "$REPO_NAME" || true)

if [ "$PROJECT_EXISTS" -gt 0 ]; then
    echo "Railway project already exists"
    railway link
else
    echo "Creating new Railway project..."
    railway init --name "$REPO_NAME"
fi

echo ""
echo "📋 Step 7: Add Required Services"
echo "============================================"

# Add PostgreSQL
echo "Adding PostgreSQL..."
railway add --database postgresql

# Add Redis
echo "Adding Redis..."
railway add --database redis

echo ""
echo "📋 Step 8: Deploy API Service"
echo "============================================"
railway up --service api --source apps/api --detach

echo ""
echo "📋 Step 9: Deploy Web Service"
echo "============================================"
railway up --service web --source apps/web --detach

echo ""
echo "📋 Step 10: Set Environment Variables"
echo "============================================"
echo ""
echo "⚠️  IMPORTANT: You MUST set these variables in Railway Dashboard:"
echo "   Go to: https://railway.app/dashboard"
echo "   Click your project → Services → Variables"
echo ""
echo "--- API Service Variables ---"
echo "DATABASE_URL=\${{Postgres.DATABASE_URL}}"
echo "REDIS_URL=\${{Redis.REDIS_URL}}"
echo "SESSION_SECRET=\$(openssl rand -base64 32)"
echo "SESSION_COOKIE_NAME=baz_session"
echo "SESSION_MAX_AGE=2592000"
echo "CORS_ORIGIN=https://\${{Web.RAILWAY_PUBLIC_DOMAIN}}"
echo "SMS_PROVIDER=console"
echo "NODE_ENV=production"
echo "PORT=3001"
echo ""
echo "--- Web Service Variables ---"
echo "NEXT_PUBLIC_API_URL=https://\${{API.RAILWAY_PUBLIC_DOMAIN}}/v1"
echo "NEXT_PUBLIC_APP_URL=https://\${{Web.RAILWAY_PUBLIC_DOMAIN}}"
echo "NEXT_PUBLIC_DEFAULT_LOCALE=en"
echo "NEXT_PUBLIC_LOCALES=en,am"
echo "NODE_ENV=production"
echo "PORT=3000"
echo ""
echo "--- S3/Object Storage (Use Cloudflare R2 - Free 10GB) ---"
echo "S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com"
echo "S3_REGION=auto"
echo "S3_ACCESS_KEY=<your-r2-access-key>"
echo "S3_SECRET_KEY=<your-r2-secret-key>"
echo "S3_BUCKET=baz-listings"
echo "S3_PUBLIC_URL=https://pub-<bucket-id>.r2.dev"
echo ""

read -p "Press Enter after setting variables in Railway Dashboard..."

echo ""
echo "📋 Step 11: Run Database Migrations & Seed"
echo "============================================"
echo "Running migrations on API service..."
railway run --service api "npx prisma migrate deploy"
railway run --service api "npx tsx prisma/seed.ts"

echo ""
echo "📋 Step 12: Verify Deployment"
echo "============================================"
API_URL=$(railway status --service api --json | jq -r '.url' 2>/dev/null || echo "Check Railway dashboard")
WEB_URL=$(railway status --service web --json | jq -r '.url' 2>/dev/null || echo "Check Railway dashboard")

echo ""
echo "✅ DEPLOYMENT COMPLETE!"
echo "============================================"
echo ""
echo "🌐 Your Live URLs:"
echo "   Web:  $WEB_URL"
echo "   API:  $API_URL"
echo ""
echo "📊 Railway Dashboard:"
echo "   https://railway.app/project/$(railway project | grep -oP '(?<=project )\w+')"
echo ""
echo "🔧 Useful Commands:"
echo "   View API logs:    railway logs --service api"
echo "   View Web logs:    railway logs --service web"
echo "   Run migration:    railway run --service api 'npx prisma migrate deploy'"
echo "   Open shell:       railway shell --service api"
echo "   Open Prisma Studio: railway run --service api 'npx prisma studio'"
echo ""
echo "📱 Test Your App:"
echo "   1. Visit the Web URL"
echo "   2. Register with phone (OTP logged to API console)"
echo "   3. Create a listing with images"
echo "   4. Test favorites, reports, my-listings"
echo ""
echo "💡 For MinIO/S3: Use Cloudflare R2 (10 GB free)"
echo "   https://developers.cloudflare.com/r2/"
echo ""

# Save URLs to file for reference
cat > DEPLOYMENT_URLS.txt << EOF
BAZ Marketplace Deployment - $(date)
=========================================
Web URL:  $WEB_URL
API URL:  $API_URL

Railway Dashboard: https://railway.app/dashboard
GitHub Repo: https://github.com/$GITHUB_USERNAME/$REPO_NAME

Environment Variables Set: $(date)
EOF

echo "📄 URLs saved to DEPLOYMENT_URLS.txt"