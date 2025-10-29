# Deployment Checklist

Use this checklist to ensure successful deployment of the elevator inquiry system.

## Pre-Deployment Checklist

### Server Requirements
- [ ] PostgreSQL is installed and running on server
- [ ] PostgreSQL database "Elevator" exists
- [ ] PostgreSQL user "postgres" with password "1234" can access database
- [ ] Node.js v16+ is installed on server
- [ ] PM2 is installed globally: `npm install -g pm2`
- [ ] Git is installed on server
- [ ] SSH access is working (port 53627)

### GitHub Repository Setup
- [ ] Code is pushed to GitHub repository
- [ ] GitHub Actions is enabled in repository settings
- [ ] All 4 secrets are added to repository (see GITHUB_SECRETS_SETUP.md):
  - [ ] SSH_HOST
  - [ ] SSH_PORT
  - [ ] SSH_USER
  - [ ] SSH_PASSWORD

### Verify Server Configuration

SSH into server and verify:

```bash
# Connect to server
ssh -p 53627 root@79.132.193.248

# Check Node.js version (should be v16+)
node --version

# Check PM2 is installed
pm2 --version

# Check PostgreSQL is running
systemctl status postgresql

# Verify database exists and is accessible
PGPASSWORD=1234 psql -U postgres -h localhost -d Elevator -c "\dt"

# Check if deployment directory is accessible
ls -la /home/swaggerlexaplus/
```

## Deployment Steps

### Option 1: Automatic Deployment (Recommended)

1. [ ] Push changes to main branch:
   ```bash
   git add .
   git commit -m "Deploy to production"
   git push origin main
   ```

2. [ ] Monitor deployment in GitHub Actions tab
3. [ ] Wait for deployment to complete (typically 3-5 minutes)
4. [ ] Verify services are running

### Option 2: Manual Deployment

1. [ ] SSH into server:
   ```bash
   ssh -p 53627 root@79.132.193.248
   ```

2. [ ] Clone or update repository:
   ```bash
   cd /home/swaggerlexaplus
   
   # If first time
   git clone https://github.com/YOUR_USERNAME/mecmodern-monorepo.git
   
   # If updating
   cd mecmodern-monorepo
   git pull origin main
   ```

3. [ ] Run deployment script:
   ```bash
   cd /home/swaggerlexaplus/mecmodern-monorepo
   chmod +x deploy-setup.sh
   ./deploy-setup.sh
   ```

## Post-Deployment Verification

### Check PM2 Processes

```bash
ssh -p 53627 root@79.132.193.248 'pm2 list'
```

Expected output: All three processes should show "online" status:
- elevator-backend (port 5522)
- elevator-front (port 3355)
- elevator-admin (port 4468)

### Check Service URLs

- [ ] Backend API: http://79.132.193.248:5522/api/health
- [ ] Frontend: http://79.132.193.248:3355
- [ ] Admin Panel: http://79.132.193.248:4468

### Check Logs

```bash
# Backend logs
ssh -p 53627 root@79.132.193.248 'pm2 logs elevator-backend --lines 50'

# Frontend logs
ssh -p 53627 root@79.132.193.248 'pm2 logs elevator-front --lines 50'

# Admin logs
ssh -p 53627 root@79.132.193.248 'pm2 logs elevator-admin --lines 50'
```

### Verify Database Connection

```bash
# Check backend connects to PostgreSQL
ssh -p 53627 root@79.132.193.248 'pm2 logs elevator-backend --lines 100 | grep -i "database\|postgres\|connected"'
```

Should show successful database connection messages.

## Troubleshooting

### Deployment Failed in GitHub Actions
- [ ] Check Actions tab for error messages
- [ ] Verify all GitHub secrets are set correctly
- [ ] Check SSH connection manually
- [ ] Review deploy-setup.sh for errors

### Backend Not Starting
- [ ] Check PostgreSQL is running: `systemctl status postgresql`
- [ ] Verify database exists: `PGPASSWORD=1234 psql -U postgres -l | grep Elevator`
- [ ] Check backend logs: `pm2 logs elevator-backend`
- [ ] Verify production.env has correct PostgreSQL credentials

### Frontend/Admin Not Loading
- [ ] Check build directory exists: `ls elevator-inquiry-react/build/`
- [ ] Verify serve package is installed: `npm list -g serve`
- [ ] Check PM2 status: `pm2 list`
- [ ] View process logs: `pm2 logs elevator-front` or `pm2 logs elevator-admin`

### Port Already in Use
- [ ] Check what's using the port: `netstat -tlnp | grep PORT_NUMBER`
- [ ] Stop old processes: `pm2 delete OLD_PROCESS_NAME`
- [ ] Restart deployment: `pm2 restart ecosystem.config.js`

## Rollback Procedure

If deployment fails and you need to rollback:

```bash
# SSH into server
ssh -p 53627 root@79.132.193.248

# Navigate to deployment directory
cd /home/swaggerlexaplus/mecmodern-monorepo

# Checkout previous commit
git log --oneline -10  # Find previous working commit
git reset --hard COMMIT_HASH

# Redeploy
./deploy-setup.sh
```

## Success Criteria

Deployment is successful when:

- [ ] All 3 PM2 processes show "online" status
- [ ] Backend API responds at http://79.132.193.248:5522/api/health
- [ ] Frontend loads at http://79.132.193.248:3355
- [ ] Admin panel loads at http://79.132.193.248:4468
- [ ] No errors in PM2 logs
- [ ] Database connection is working
- [ ] Can login to admin panel
- [ ] Can create and view inquiries

