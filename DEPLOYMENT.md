# DEPLOYMENT.md

## Deploy to Vercel + Railway

Vercel cannot host an Express.js backend directly. The best approach:
- **Frontend (React)** → Vercel
- **Backend (Express + MongoDB)** → Railway (free tier available)

---

## PART 1: Deploy Backend to Railway

### Step 1: Create a Railway Account
1. Go to https://railway.app
2. Sign up with GitHub

### Step 2: Push Code to GitHub
```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"
git init
git add .
git commit -m "Initial commit"
```
Go to https://github.com/new and create a new repository. Then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-email-crm.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy Backend on Railway
1. Go to https://railway.app/dashboard
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Select your repository
5. Railway will detect it's a Node.js app. Set these:

**Root Directory:** `server`

**Build Command:** `npm install && npx tsc`

**Start Command:** `node dist/server.js`

6. Go to **Variables** tab and add:

| Variable | Value |
|----------|-------|
| MONGODB_URI | `mongodb+srv://adeelahmad425011_db_user:Id8rMgHxR56l4V78@cluster0.obiwk1r.mongodb.net/ai-email-crm?appName=Cluster0` |
| OPENAI_API_KEY | *(your key, or leave empty)* |
| OPENAI_MODEL | `gpt-4o` |
| PORT | `5000` |
| CLIENT_URL | *(update after frontend is deployed)* |

7. Click **Deploy**
8. Railway will give you a URL like `https://your-project.up.railway.app`
9. Test it: visit `https://your-project.up.railway.app/api/health`
10. Copy this URL — you'll need it for the frontend

---

## PART 2: Deploy Frontend to Vercel

### Step 1: Create a Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub

### Step 2: Update Frontend Config
Update `client/vite.config.ts` to point API calls to your Railway backend:
```typescript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
```
This proxy only works locally. For production, Vercel needs a different approach.

### Step 3: Create Rewrite Config for Vercel
Create `client/public/_redirects` or use Vercel config. Better approach — add a `vercel.json` to the client folder:

Create file `client/vercel.json`:
```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "YOUR_RAILWAY_URL/api/:path*" }
  ]
}
```

Replace `YOUR_RAILWAY_URL` with your actual Railway URL (e.g., `https://ai-email-crm.up.railway.app`).

### Step 4: Deploy to Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**

### Step 5: Update Railway CORS
Go back to Railway → Your backend → Variables:
Set `CLIENT_URL` to your Vercel URL (e.g., `https://ai-email-crm.vercel.app`)

Redeploy the backend.

---

## PART 3: Alternative — Backend on Vercel (Serverless)

If you want everything on Vercel, you can convert Express routes to Vercel serverless functions. This requires more work:

### Step 1: Create API Folder Structure
```
api/
├── health.ts
├── emails/
│   ├── index.ts
│   └── [id]/
│       ├── index.ts
│       ├── analyze.ts
│       ├── draft.ts
│       └── approve.ts
├── customers/
│   └── index.ts
├── ...
```

### Step 2: Convert Express Handler to Serverless
Example `api/health.ts`:
```typescript
import type { VercelRequest, VercelResponse } from '@vercel/node';
import mongoose from 'mongoose';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const dbState = mongoose.connection.readyState;
  res.json({
    success: true,
    data: {
      status: dbState === 1 ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      database: dbState === 1 ? 'connected' : 'disconnected',
    },
  });
}
```

**This approach is more complex and NOT recommended for this MVP.** Use Railway for the backend.

---

## Summary

| Component | Platform | URL |
|-----------|----------|-----|
| Frontend | Vercel | https://your-app.vercel.app |
| Backend | Railway | https://your-app.up.railway.app |
| Database | MongoDB Atlas | (already configured) |

### After Deployment Checklist
- [ ] Backend health endpoint works
- [ ] Frontend loads in browser
- [ ] API calls from frontend reach backend
- [ ] AI analysis works (if OpenAI key set)
- [ ] Create a test email and verify full workflow
