# Quick Deploy Commands - Copy & Paste

## Prerequisites (Run Once)
```bash
# Install CLIs
winget install --id GitHub.cli                    # Windows
brew install gh                                    # macOS
sudo apt install gh                                # Linux

npm install -g @railway/cli                        # All platforms
```

---

## One-Command Deploy (Linux/macOS/WSL)

```bash
cd baz && chmod +x DEPLOY_TO_GITHUB_AND_RAILWAY.sh && ./DEPLOY_TO_GITHUB_AND_RAILWAY.sh
```

---

## One-Command Deploy (Windows PowerShell)

```powershell
cd baz; .\DEPLOY_TO_GITHUB_AND_RAILWAY.bat
```

---

## Manual Step-by-Step (Copy Each Block)

### 1. Initialize Git & Push to GitHub
```bash
cd baz
git init
git add .
git commit -m "BAZ Marketplace v2 - Initial commit"
git branch -M main
gh repo create davincie-code/baz-marketplace --public --source=. --remote=origin --push
```

### 2. Login to Railway & Create Project
```bash
railway login
railway init --name baz-marketplace
```

### 3. Add Database Services
```bash
railway add --database postgresql
railway add --database redis
```

### 4. Deploy API Service
```bash
railway up --service api --source apps/api --detach
```

### 5. Deploy Web Service
```bash
railway up --service web --source apps/web --detach
```

### 6. Set Environment Variables (Railway Dashboard)
Go to: **https://railway.app/dashboard** → Your Project → Services → Variables

**API Service:**
| Variable | Value |
|----------|-------|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `REDIS_URL` | `${{Redis.REDIS_URL}}` |
| `SESSION_SECRET` | `openssl rand -base64 32` (generate locally) |
| `SESSION_COOKIE_NAME` | `baz_session` |
| `SESSION_MAX_AGE` | `2592000` |
| `CORS_ORIGIN` | `https://${{Web.RAILWAY_PUBLIC_DOMAIN}}` |
| `SMS_PROVIDER` | `console` |
| `NODE_ENV` | `production` |
| `PORT` | `3001` |

**Web Service:**
| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | `https://${{API.RAILWAY_PUBLIC_DOMAIN}}/v1` |
| `NEXT_PUBLIC_APP_URL` | `https://${{Web.RAILWAY_PUBLIC_DOMAIN}}` |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `en` |
| `NEXT_PUBLIC_LOCALES` | `en,am` |
| `NODE_ENV` | `production` |
| `PORT` | `3000` |

**S3/Storage (Cloudflare R2 - Free 10GB):**
| Variable | Value |
|----------|-------|
| `S3_ENDPOINT` | `https://<account-id>.r2.cloudflarestorage.com` |
| `S3_REGION` | `auto` |
| `S3_ACCESS_KEY` | `<your-r2-access-key>` |
| `S3_SECRET_KEY` | `<your-r2-secret-key>` |
| `S3_BUCKET` | `baz-listings` |
| `S3_PUBLIC_URL` | `https://pub-<bucket-id>.r2.dev` |

### 7. Run Migrations & Seed
```bash
railway run --service api "npx prisma migrate deploy"
railway run --service api "npx tsx prisma/seed.ts"
```

### 8. Get Your Live URLs
```bash
railway status --service web --json | jq -r .url
railway status --service api --json | jq -r .url
```

---

## Cloudflare R2 Setup (Free 10GB Storage)

1. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com)
2. Go to **R2** → **Create Bucket** → Name: `baz-listings`
3. Go to **R2** → **Manage R2 API Tokens** → **Create API Token**
   - Permissions: `Object Read & Write`
   - Bucket: `baz-listings`
4. Note: `Account ID`, `Access Key ID`, `Secret Access Key`
5. Enable **Public Access** for bucket (for image serving):
   - Bucket settings → **Public access** → **Allow access via public URL**
   - Note the public URL: `https://pub-<bucket-id>.r2.dev`

---

## Useful Post-Deploy Commands

```bash
# View logs
railway logs --service api
railway logs --service web

# Run one-off commands
railway run --service api "npx prisma studio"
railway run --service api "npx tsx prisma/seed.ts"

# Shell access
railway shell --service api

# Redeploy after code changes
git push origin main  # Auto-deploys via Railway GitHub integration

# Check deployment status
railway status
```

---

## Expected URLs After Deploy

```
Web:  https://baz-marketplace-web.railway.app
API:  https://baz-marketplace-api.railway.app
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails | Check `railway logs --service api` or `web` |
| DB connection | Verify `DATABASE_URL` references PostgreSQL service |
| CORS error | Ensure `CORS_ORIGIN` matches Web URL exactly |
| Images 404 | Check R2 bucket public access + CORS policy |
| OTP not received | Use `SMS_PROVIDER=console` (check API logs) |

---

## Files in This Repo for Deployment

| File | Purpose |
|------|---------|
| `railway.toml` | Railway service configuration |
| `railway.json` | Alternative Railway config |
| `DEPLOY_TO_GITHUB_AND_RAILWAY.sh` | Automated deploy script (Linux/macOS) |
| `DEPLOY_TO_GITHUB_AND_RAILWAY.bat` | Automated deploy script (Windows) |
| `DEPLOY_RAILWAY.md` | Detailed deployment guide |
| `QUICK_DEPLOY_COMMANDS.md` | This file - quick reference |

---

## Support

- Railway Docs: https://docs.railway.app
- Cloudflare R2 Docs: https://developers.cloudflare.com/r2/
- GitHub CLI: https://cli.github.com/