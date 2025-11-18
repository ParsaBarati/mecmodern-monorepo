# 🔴 FIX: 404 Errors on Production Server

## Problem
After pushing code to the server, these URLs return 404:
- http://79.132.193.248:3355/ (Frontend)
- http://79.132.193.248:4468/admin/ (Admin Panel)

## Root Cause
PM2 is running the apps, but the `build` folders are either:
- Missing (not pushed to Git, in `.gitignore`)
- Empty
- Outdated

The apps need to be **built on the server** after each deployment.

---

## ✅ SOLUTION (Choose One)

### Option 1: Quick Fix (Fastest)
```bash
cd /home/swaggerlexaplus/mecmodern-monorepo
chmod +x quick-fix.sh
./quick-fix.sh
```

### Option 2: Full Deployment (Recommended)
```bash
cd /home/swaggerlexaplus/mecmodern-monorepo
chmod +x deploy.sh
./deploy.sh
```

---

## 🎯 What These Scripts Do

### Quick Fix (`quick-fix.sh`)
- Copies environment files
- Builds all three apps
- Restarts PM2 processes

### Full Deployment (`deploy.sh`)
- Checks for dependencies
- Installs missing packages
- Copies environment files
- Builds all applications
- Restarts PM2 with proper logging
- Saves PM2 configuration

---

## 🔍 Verify It Works

After running the script:

```bash
# Check PM2 status
pm2 list

# All three apps should show:
# - elevator-backend (online)
# - elevator-front (online)
# - elevator-admin (online)

# Test the URLs
curl http://localhost:3355
curl http://localhost:4468
curl http://localhost:5522/api/health
```

Open in browser:
- http://79.132.193.248:3355
- http://79.132.193.248:4468

---

## 📋 What Was Added to Your Project

1. **`deploy.sh`** - Full deployment automation
2. **`quick-fix.sh`** - Quick rebuild and restart
3. **`DEPLOYMENT_GUIDE.md`** - Complete deployment documentation
4. **`FIX-404-ISSUE.md`** - This file

---

## 🚀 Future Deployments

**Every time you push new code:**

```bash
# On your server
cd /home/swaggerlexaplus/mecmodern-monorepo
git pull origin main
./deploy.sh
```

Or add to your GitHub Actions / CI/CD pipeline.

---

## ⚠️ Important Notes

1. **Build folders are not in Git** (they're in `.gitignore`)
   - This is correct and intentional
   - Prevents bloating your repository
   - Builds must happen on the server

2. **Each environment needs its own build**
   - Local build ≠ Server build
   - Environment variables are baked into React builds
   - Always build on the target server

3. **PM2 needs to restart** after rebuilding
   - PM2 caches the old build
   - Restart picks up new files

---

## 🎉 Expected Result

After running the fix:

✅ Frontend loads: http://79.132.193.248:3355
✅ Admin loads: http://79.132.193.248:4468  
✅ Backend responds: http://79.132.193.248:5522
✅ PM2 shows all apps "online"
✅ No 404 errors

---

## 🆘 If It Still Doesn't Work

```bash
# Check logs
pm2 logs elevator --lines 50

# Verify build folders exist
ls -la elevator-inquiry-react/build
ls -la elevator-inquiry-admin/build
ls -la elevator-inquiry-nestjs/dist

# Manually test backend
curl http://localhost:5522/api/health

# Check if ports are listening
netstat -tulpn | grep -E '3355|4468|5522'
```

If build folders are missing, run `deploy.sh` again.

---

## 📞 Need More Help?

See `DEPLOYMENT_GUIDE.md` for:
- Detailed troubleshooting
- Manual build instructions
- PM2 command reference
- Common error solutions

