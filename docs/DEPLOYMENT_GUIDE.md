# Elevator Inquiry - Production Deployment Guide

## 🚀 Quick Fix for 404 Errors

If you're getting 404 errors after pushing code to the server, follow these steps:

### On Your Server (via SSH)

```bash
# 1. Navigate to the project directory
cd /home/swaggerlexaplus/mecmodern-monorepo

# 2. Make the deploy script executable
chmod +x deploy.sh

# 3. Run the deployment script
./deploy.sh
```

This script will:
- ✅ Copy production environment files
- ✅ Install dependencies (if needed)
- ✅ Build all three applications
- ✅ Restart PM2 processes
- ✅ Save PM2 configuration

### Expected Output

You should see:
```
🌐 Frontend:    http://79.132.193.248:3355
🔐 Admin Panel: http://79.132.193.248:4468
🔌 Backend API: http://79.132.193.248:5522
```

---

## 🔍 Troubleshooting

### Check PM2 Status
```bash
pm2 list
```

### View Logs
```bash
# All elevator apps
pm2 logs elevator

# Specific apps
pm2 logs elevator-backend
pm2 logs elevator-front
pm2 logs elevator-admin
```

### Restart Specific App
```bash
pm2 restart elevator-backend
pm2 restart elevator-front
pm2 restart elevator-admin
```

### Check if Ports are Listening
```bash
netstat -tulpn | grep -E '3355|4468|5522'
```

### Test Backend API
```bash
curl http://localhost:5522/api/health
curl http://localhost:5522/api/catalog
```

---

## 📋 Manual Build Process (if script fails)

If the automated script fails, you can build manually:

### Backend (NestJS)
```bash
cd elevator-inquiry-nestjs
cp production.env .env
npm install
npm run build
cd ..
```

### Frontend (React)
```bash
cd elevator-inquiry-react
cp production.env .env
npm install
npm run build
cd ..
```

### Admin Panel (React)
```bash
cd elevator-inquiry-admin
cp production.env .env
npm install
npm run build
cd ..
```

### Restart PM2
```bash
pm2 restart ecosystem.config.js
pm2 save
```

---

## 🛠️ Common Issues

### Issue: "npm command not found"
```bash
# Install Node.js and npm
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

### Issue: "Permission denied" on deploy.sh
```bash
chmod +x deploy.sh
```

### Issue: Apps show "online" but return 404
- This means the build folders are empty or missing
- Run the deployment script again
- Check that `build` folders exist in React apps
- Check that `dist` folder exists in NestJS app

### Issue: PM2 process keeps restarting
```bash
# Check error logs
pm2 logs elevator-backend --err --lines 50
```

Common causes:
- Database connection issues (check PostgreSQL)
- Port already in use
- Missing environment variables

---

## 🔄 Deployment Workflow

### When You Make Code Changes:

1. **On Local Machine:**
   ```bash
   git add .
   git commit -m "Your changes"
   git push origin main
   ```

2. **On Server:**
   ```bash
   cd /home/swaggerlexaplus/mecmodern-monorepo
   git pull origin main
   ./deploy.sh
   ```

---

## 📦 PM2 Commands Reference

```bash
# List all processes
pm2 list

# Start all elevator apps
pm2 start ecosystem.config.js

# Stop all elevator apps
pm2 stop elevator-backend elevator-front elevator-admin

# Restart all elevator apps
pm2 restart elevator-backend elevator-front elevator-admin

# Delete all elevator apps (be careful!)
pm2 delete elevator-backend elevator-front elevator-admin

# View logs
pm2 logs

# Monitor resources
pm2 monit

# Save current process list
pm2 save

# Resurrect saved processes (on server reboot)
pm2 resurrect
```

---

## 🎯 Health Check URLs

After deployment, verify these URLs work:

- **Frontend:** http://79.132.193.248:3355
- **Admin Panel:** http://79.132.193.248:4468
- **Backend Health:** http://79.132.193.248:5522/api/health
- **Backend Catalog:** http://79.132.193.248:5522/api/catalog

---

## 🔐 Default Credentials

**Admin Panel Login:**
- Email: `admin@elevator.com`
- Password: `admin123`

OR

- Username: `admin`
- Password: `admin123`

---

## 📞 Support

If you continue to experience issues:

1. Check PM2 logs: `pm2 logs`
2. Verify build folders exist
3. Ensure PostgreSQL is running: `systemctl status postgresql`
4. Check firewall rules: `firewall-cmd --list-ports`
5. Verify all environment files are correct

---

## 🎉 Success Indicators

✅ `pm2 list` shows all apps as "online" with uptime
✅ Frontend loads at port 3355
✅ Admin panel loads at port 4468
✅ Backend API responds at port 5522
✅ No errors in `pm2 logs`

