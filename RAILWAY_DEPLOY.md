# Railway Deployment Guide

## Quick Steps to Deploy

### 1. Prepare Your Code
- ✅ All code is committed to Git
- ✅ Push to GitHub (if not already done)

### 2. Deploy on Railway

1. **Sign up/Login** at [railway.app](https://railway.app)

2. **Create New Project:**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Railway will automatically:**
   - Detect Node.js
   - Run `npm install` (root)
   - Run `npm run railway-build` (installs client deps & builds)
   - Start with `npm start`

4. **Set Environment Variables** (in Railway dashboard):
   - `NODE_ENV=production`
   - `JWT_SECRET` = (generate a random string, e.g., use: `openssl rand -hex 32`)
   - `PORT` = (Railway sets this automatically, but you can override)

5. **Get Your URL:**
   - Railway provides a URL like: `https://your-app.up.railway.app`
   - You can add a custom domain in settings

### 3. Share with Store Owner

**Default Credentials:**
- **Login:** `umukozi` / `umukozi`
- **umuyobozi:** `nyirubwoba`

**Important:** Recommend they change passwords after first login!

---

## Notes

- **Database:** SQLite file is created automatically on first run
- **Free Tier:** Railway offers a generous free tier with $5 credit/month
- **Auto-deploy:** Railway automatically redeploys on every Git push to main branch

---

## Troubleshooting

- **Build fails:** Check Railway logs in the dashboard
- **App won't start:** Verify environment variables are set
- **Database issues:** The database is created automatically on first API call

---

**That's it! Your app will be live! 🚀**

