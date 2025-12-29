# Deployment Guide

## 🚀 Quick Deployment Options

### Option 1: Railway (Recommended - Easiest)

1. **Sign up** at [railway.app](https://railway.app) (free tier available)

2. **Connect your GitHub repository:**
   - Push your code to GitHub
   - In Railway, click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Railway will automatically:**
   - Detect it's a Node.js app
   - Install dependencies
   - Build the frontend
   - Deploy everything

4. **Set Environment Variables** (optional but recommended):
   - `NODE_ENV=production`
   - `JWT_SECRET=your-secret-key-here` (generate a random string)

5. **Get your URL:**
   - Railway gives you a URL like: `https://your-app.railway.app`
   - Share this with the store owner!

**That's it!** The app will be live and accessible from anywhere.

---

### Option 2: Render (Free Tier Available)

1. **Sign up** at [render.com](https://render.com)

2. **Create a new Web Service:**
   - Connect your GitHub repository
   - Select your repository
   - Build Command: `npm run install-all && npm run build`
   - Start Command: `npm start`
   - Environment: `Node`

3. **Set Environment Variables:**
   - `NODE_ENV=production`
   - `PORT=10000` (Render uses port 10000)
   - `JWT_SECRET=your-secret-key-here`

4. **Deploy!**
   - Render will build and deploy automatically
   - Get your URL: `https://your-app.onrender.com`

---

### Option 3: Heroku (Classic Option)

1. **Install Heroku CLI:**
   ```bash
   # Download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login and create app:**
   ```bash
   heroku login
   heroku create your-app-name
   ```

3. **Set environment variables:**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your-secret-key-here
   ```

4. **Deploy:**
   ```bash
   git push heroku main
   ```

5. **Open your app:**
   ```bash
   heroku open
   ```

---

## 📝 Pre-Deployment Checklist

Before deploying, make sure:

- ✅ All code is committed to Git
- ✅ `.env` file is in `.gitignore` (sensitive data)
- ✅ Default passwords are documented for the owner
- ✅ Database will be created automatically on first run

---

## 🔧 Manual Deployment Steps

If you want to deploy manually:

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Set environment variables:**
   ```bash
   export NODE_ENV=production
   export PORT=5000
   export JWT_SECRET=your-secret-key-here
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **The server will:**
   - Serve the React app from `client/dist`
   - Handle API requests
   - Create database automatically

---

## 🌐 After Deployment

### Share with Store Owner:

1. **Send them the URL** (e.g., `https://your-app.railway.app`)

2. **Share the credentials:**
   - **Login:** `umukozi` / `umukozi`
   - **umuyobozi:** `nyirubwoba`

3. **Recommend they change passwords** after first login

---

## 💡 Tips

- **Free tiers** are great for testing, but consider paid plans for production
- **Database:** SQLite works for small teams, but consider PostgreSQL for larger deployments
- **Backups:** Set up automatic backups of the database
- **SSL:** Most platforms provide free SSL certificates automatically

---

## 🆘 Troubleshooting

- **Build fails:** Check that all dependencies are in `package.json`
- **App won't start:** Check environment variables are set
- **Database issues:** The database file is created automatically on first run

---

**Recommended:** Start with **Railway** - it's the easiest and has a good free tier!

