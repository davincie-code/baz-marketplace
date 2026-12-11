# Deploy BAZ Marketplace to Railway (Free Tier)

## Prerequisites

1. **GitHub account** - Repository must be pushed to GitHub
2. **Railway account** - Sign up at [railway.app](https://railway.app) (free tier available)
3. **Docker Desktop** (for local testing only)

## Free Tier Limits (Railway)

- **$5/month credit** (enough for small apps)
- **PostgreSQL**: 1 GB storage
- **Redis**: 100 MB storage
- **Services**: 2+ services (API + Web)
- **Build minutes**: 500/month
- **Outbound traffic**: 100 GB/month

## Step 1: Push to GitHub

```bash
cd baz
git init
git add .
git commit -m "Initial commit: BAZ Marketplace v2"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/baz-marketplace.git
git push -u origin main
```

## Step 2: Create Railway Project

1. Go to [railway.app/dashboard](https://railway.app/dashboard)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `baz-marketplace` repository
5. Railway will detect the monorepo structure

## Step 3: Add Required Services

In your Railway project, click **"New Service"** and add:

### 1. PostgreSQL Database
- Click **"Database"** → **"Add PostgreSQL"**
- Railway auto-generates `DATABASE_URL`

### 2. Redis
- Click **"Database"** → **"Add Redis"**
- Railway auto-generates `REDIS_URL`

### 3. API Service (from monorepo)
- Click **"Service"** → **"GitHub Repo"**
- Select same repo
- **Root Directory**: `apps/api`
- Railway will use `railway.toml` config

### 4. Web Service (from monorepo)
- Click **"Service"** → **"GitHub Repo"**
- Select same repo
- **Root Directory**: `apps/web`
- Railway will use `railway.toml` config

## Step 4: Configure Environment Variables

Go to each service's **"Variables"** tab and add:

### API Service Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `NODE_ENV` | `production` | |
| `PORT` | `3001` | |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | Reference PostgreSQL service |
| `REDIS_URL` | `${{Redis.REDIS_URL}}` | Reference Redis service |
| `SESSION_SECRET` | *generate 32+ chars* | `openssl rand -base64 32` |
| `SESSION_COOKIE_NAME` | `baz_session` | |
| `SESSION_MAX_AGE` | `2592000` | 30 days |
| `CORS_ORIGIN` | `https://${{Web.RAILWAY_PUBLIC_DOMAIN}}` | Web service domain |
| `SMS_PROVIDER` | `console` | Or `termii` with API key |
| `TERMII_API_KEY` | *your key* | If using Termii |
| `TERMII_SENDER_ID` | `BAZ` | |
| `S3_ENDPOINT` | *MinIO/S3 endpoint* | See Step 5 |
| `S3_REGION` | `us-east-1` | |
| `S3_ACCESS_KEY` | *access key* | |
| `S3_SECRET_KEY` | *secret key* | |
| `S3_BUCKET` | `baz-listings` | |
| `S3_PUBLIC_URL` | *public URL* | |

### Web Service Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `NODE_ENV` | `production` | |
| `PORT` | `3000` | |
| `NEXT_PUBLIC_API_URL` | `https://${{API.RAILWAY_PUBLIC_DOMAIN}}/v1` | API service domain |
| `NEXT_PUBLIC_APP_URL` | `https://${{Web.RAILWAY_PUBLIC_DOMAIN}}` | Web service domain |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `en` | |
| `NEXT_PUBLIC_LOCALES` | `en,am` | |
| `NEXT_PUBLIC_ENABLE_DRAFTS` | `true` | |
| `NEXT_PUBLIC_MAX_IMAGES` | `8` | |
| `NEXT_PUBLIC_MAX_IMAGE_SIZE_MB` | `10` | |

## Step 5: Object Storage (S3/MinIO)

**Option A: Use Railway's MinIO (Not Built-in)**
Railway doesn't have managed MinIO. Use one of:
- **Cloudflare R2** (Free: 10 GB/month)
- **AWS S3** (Free tier: 5 GB)
- **MinIO on separate VPS**

**Option B: Cloudflare R2 (Recommended for Free)**
1. Create Cloudflare account
2. Go to R2 → Create bucket `baz-listings`
3. Create API token with R2 permissions
4. Add to API variables:
   - `S3_ENDPOINT`: `https://<account-id>.r2.cloudflarestorage.com`
   - `S3_REGION`: `auto`
   - `S3_ACCESS_KEY`: *R2 access key*
   - `S3_SECRET_KEY`: *R2 secret key*
   - `S3_BUCKET`: `baz-listings`
   - `S3_PUBLIC_URL`: `https://pub-<bucket-id>.r2.dev`

## Step 6: Run Database Migrations

After first deploy, run migrations:

```bash
# In Railway dashboard → API service → Connect → Shell
cd /app
npx prisma migrate deploy
npx tsx prisma/seed.ts
```

Or add to API service **Start Command**:
```
npx prisma migrate deploy && npx tsx prisma/seed.ts && npm run start
```

## Step 7: Deploy

1. Push any changes to GitHub
2. Railway auto-deploys on push to main
3. Check logs for any errors
4. Visit your Web service URL

## Troubleshooting

### Build Failures
- Check build logs in Railway dashboard
- Ensure all dependencies in `package.json`
- Run `pnpm install` locally first

### Database Connection Issues
- Verify `DATABASE_URL` references PostgreSQL service
- Check PostgreSQL logs in Railway
- Run `npx prisma db push` in shell if needed

### CORS Errors
- Ensure `CORS_ORIGIN` includes Web service domain
- Format: `https://your-web-app.railway.app`

### Image Upload Fails
- Verify S3/R2 credentials
- Check bucket permissions (public read for `S3_PUBLIC_URL`)
- Ensure CORS on bucket allows your domain

## Local Development (Alternative)

If you prefer local development with Docker:

```bash
# Start infrastructure
docker-compose up -d

# Run migrations & seed
cd apps/api
npx prisma migrate dev
npx tsx prisma/seed.ts

# Start API (terminal 1)
npm run dev

# Start Web (terminal 2)
cd ../web
npm run dev
```

Visit:
- Web: http://localhost:3000
- API: http://localhost:3001
- MinIO Console: http://localhost:9001 (user: baz_admin, pass: baz_dev_password)

## Useful Commands

```bash
# View logs
railway logs --service api
railway logs --service web

# Run one-off commands
railway run --service api "npx prisma studio"
railway run --service api "npx tsx prisma/seed.ts"

# Connect to database
railway connect postgres

# Open shell
railway shell --service api
```

## Cost Optimization Tips

1. **Use Cloudflare R2** for images (10 GB free)
2. **Enable Railway sleep** for non-critical services
3. **Monitor usage** in Railway dashboard
4. **Set spending limits** in Railway billing settings

## Next Steps After Deploy

1. Test user registration/login flow
2. Create a test listing with images
3. Verify favorites, reports work
4. Set up custom domain (optional)
5. Configure monitoring (Sentry, etc.)

---

**Need Help?** Check Railway docs: https://docs.railway.app