# Deployment Instructions - Manual Execution

**Status**: Ready to deploy  
**Time**: 10 minutes  
**Impact**: Unblocks 273+ days of revenue delay

---

## Prerequisites

- GitHub account with access to `theCompanying/arbitrage`
- Railway account (free tier)
- Vercel account (free tier)

---

## Step 1: Deploy Database (Railway)

1. Go to https://railway.app/new
2. Sign in with GitHub
3. Click "New Project"
4. Name it: `arbitrage`
5. Click "New" → "Database" → "PostgreSQL"
6. Wait ~30 seconds for provisioning
7. Click on the PostgreSQL service
8. Go to "Connect" tab
9. Copy the **Pooled Connection String** (format: `postgresql://user:password@host.railway.app:5432/dbname`)

**Save this URL** - you'll need it for Vercel.

---

## Step 2: Deploy Frontend (Vercel)

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select `theCompanying/arbitrage` from your GitHub repos
4. Configure deployment:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/web` (click "Edit" and enter this)
   - **Build Command**: `pnpm --filter @arbitrage/web build`
   - **Install Command**: `pnpm install`
5. Add Environment Variables:
   - Click "Environment Variables"
   - Add `DATABASE_URL`
   - Paste the Railway connection string from Step 1
6. Click "Deploy"
7. Wait ~2-3 minutes for build to complete

---

## Step 3: Verify Deployment

1. Click "Go to Dashboard" after deployment
2. Click the preview URL (format: `https://arbitrage-[hash].vercel.app`)
3. Verify:
   - Dashboard loads
   - No errors in browser console
   - Can navigate pages

---

## Step 4: Run Database Migration

The Prisma schema should auto-apply on first connection, but verify:

**Option A: Via Railway SQL Editor**
1. Go to Railway → PostgreSQL → "SQL" tab
2. Tables should auto-create on first app connection

**Option B: Local Migration**
```bash
# Set DATABASE_URL temporarily
export DATABASE_URL="your-railway-connection-string"

# Run migration
cd packages/database
pnpm db:migrate
```

---

## Post-Deployment Actions

After successful deployment:

1. **Copy production URL** (from Vercel dashboard)
2. **Update issues**:
   - TES-28: Mark complete, add production URL
   - TES-29: Mark complete
   - TES-17: Start Amazon PA-API application
   - TES-18: Start AliExpress API application
   - TES-19: Start Amazon Seller Central setup
3. **Test endpoints**:
   - Product import: `/api/products/import`
   - Margin calculator
   - Status workflow

---

## Troubleshooting

**Build fails**: 
- Verify Root Directory is `apps/web`
- Check build logs for Prisma errors
- Add `pnpm --filter @arbitrage/database db:generate` before build command

**Database connection error**:
- Verify connection string includes `?schema=public`
- Check Railway project is not paused

**500 errors on API**:
- Verify DATABASE_URL is set in Vercel
- Run database migration

---

## Expected Outcome

Production URL: `https://arbitrage-[hash].vercel.app` or custom domain

This deployment unblocks:
- Product testing with real URLs
- Amazon PA-API application (TES-17)
- AliExpress API application (TES-18)
- Amazon Seller Central setup (TES-19)
- Sample ordering (TES-20)
- Revenue generation

**273+ days without revenue** - this is the critical path item.
