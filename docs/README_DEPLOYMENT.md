# Elevator Inquiry System - Deployment Setup

## Quick Start

This repository is configured for automated deployment to your production server via GitHub Actions.

### Prerequisites Checklist

On your server (79.132.193.248):
- ✅ Node.js v20.19.5 (installed)
- ✅ PM2 (installed)
- ⚠️ PostgreSQL with database "Elevator" and password "1234"
- ⚠️ Git repository access

### Deploy in 3 Steps

#### Step 1: Configure GitHub Secrets (5 minutes)
Add these secrets to your GitHub repository:

```
SSH_HOST = 79.132.193.248
SSH_PORT = 53627
SSH_USER = root
SSH_PASSWORD = B1Hs@d3sa@d3Y#sf
```

📖 **Detailed instructions**: See `GITHUB_SECRETS_SETUP.md`

#### Step 2: Verify PostgreSQL (2 minutes)
SSH into your server and ensure PostgreSQL database exists:

```bash
ssh -p 53627 root@79.132.193.248
PGPASSWORD=1234 psql -U postgres -h localhost -d Elevator -c "\dt"
```

If database doesn't exist, create it:
```bash
sudo -u postgres psql -c "CREATE DATABASE \"Elevator\";"
```

#### Step 3: Deploy (1 minute)
Push to GitHub:

```bash
git add .
git commit -m "Deploy elevator inquiry system"
git push origin main
```

Watch deployment progress in GitHub Actions tab. Deployment takes ~3-5 minutes.

### Verify Deployment

Once complete, your services will be running at:

- **Backend API**: http://79.132.193.248:5522/api/health
- **Frontend**: http://79.132.193.248:3355
- **Admin Panel**: http://79.132.193.248:4468

## Documentation

| Document | Purpose |
|----------|---------|
| `DEPLOYMENT_SUMMARY.md` | Overview of what was implemented |
| `GITHUB_SECRETS_SETUP.md` | GitHub secrets configuration guide |
| `DEPLOYMENT_GUIDE.md` | Complete deployment and troubleshooting guide |
| `DEPLOYMENT_CHECKLIST.md` | Pre/post deployment verification steps |

## Key Files

### Deployment Infrastructure
- `.github/workflows/deploy.yml` - GitHub Actions workflow
- `ecosystem.config.js` - PM2 process configuration
- `deploy-setup.sh` - Automated deployment script

### Environment Configuration
- `elevator-inquiry-nestjs/production.env` - Backend PostgreSQL config
- `elevator-inquiry-react/production.env` - Frontend API URLs
- `elevator-inquiry-admin/production.env` - Admin panel API URLs

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Developer Machine                                  │
│  ┌─────────────────────────────────────┐           │
│  │ git push origin main                │           │
│  └──────────────┬──────────────────────┘           │
└─────────────────┼────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────┐
│  GitHub Actions                                     │
│  ┌─────────────────────────────────────┐           │
│  │ 1. Checkout code                    │           │
│  │ 2. SSH to server                    │           │
│  │ 3. Clone/Pull repository            │           │
│  │ 4. Run deploy-setup.sh              │           │
│  └──────────────┬──────────────────────┘           │
└─────────────────┼────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────┐
│  Production Server (79.132.193.248)                 │
│  /home/swaggerlexaplus/mecmodern-monorepo/          │
│                                                     │
│  ┌────────────────────────────────────────────┐    │
│  │ deploy-setup.sh                            │    │
│  │ ├── Install dependencies                   │    │
│  │ ├── Build projects                         │    │
│  │ └── Restart PM2 processes                  │    │
│  └────────────────┬───────────────────────────┘    │
│                   │                                 │
│                   ▼                                 │
│  ┌─────────────────────────────────────────────┐   │
│  │ PM2 Process Manager                         │   │
│  │ ├── elevator-backend  (Port 5522)          │   │
│  │ ├── elevator-front    (Port 3355)          │   │
│  │ └── elevator-admin    (Port 4468)          │   │
│  └─────────────────────────────────────────────┘   │
│                   │                                 │
│  ┌────────────────▼───────────────────────────┐    │
│  │ PostgreSQL Database                        │    │
│  │ Database: Elevator                         │    │
│  │ User: postgres                             │    │
│  │ Password: 1234                             │    │
│  └────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend (Port 5522)
- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Deployment**: PM2 with `npm run start:prod`

### Frontend (Port 3355)
- **Framework**: React 19
- **Build**: react-scripts
- **Deployment**: PM2 with `serve` (static files)

### Admin Panel (Port 4468)
- **Framework**: React 19 + Material-UI
- **Build**: react-scripts
- **Deployment**: PM2 with `serve` (static files)

## Deployment Process

### Automatic (Recommended)
Every push to `main` branch triggers automatic deployment:

1. GitHub Actions detects push
2. Connects to server via SSH
3. Updates code from repository
4. Runs deployment script
5. Rebuilds all projects
6. Restarts PM2 processes
7. Services are live with new code

### Manual
SSH into server and deploy manually:

```bash
ssh -p 53627 root@79.132.193.248
cd /home/swaggerlexaplus/mecmodern-monorepo
git pull origin main
./deploy-setup.sh
```

## Monitoring

### Check PM2 Status
```bash
ssh -p 53627 root@79.132.193.248 'pm2 list'
```

### View Logs
```bash
# All logs
ssh -p 53627 root@79.132.193.248 'pm2 logs'

# Specific service
ssh -p 53627 root@79.132.193.248 'pm2 logs elevator-backend'
```

### Restart Services
```bash
ssh -p 53627 root@79.132.193.248 'pm2 restart elevator-backend'
```

## Troubleshooting

### Deployment Fails
1. Check GitHub Actions logs for errors
2. Verify all GitHub secrets are set correctly
3. Test SSH connection manually
4. Check server disk space and resources

### Service Won't Start
1. View PM2 logs: `pm2 logs SERVICE_NAME`
2. Check environment variables in `production.env` files
3. Verify PostgreSQL is running
4. Check port availability

### Database Connection Error
1. Verify PostgreSQL is running: `systemctl status postgresql`
2. Check database exists: `PGPASSWORD=1234 psql -U postgres -l`
3. Verify credentials in `elevator-inquiry-nestjs/production.env`

📖 **Full troubleshooting guide**: See `DEPLOYMENT_GUIDE.md`

## Maintenance

### Update Dependencies
```bash
# Update locally
npm update

# Commit and push
git add package*.json
git commit -m "Update dependencies"
git push origin main
```

### Database Backup
```bash
ssh -p 53627 root@79.132.193.248
pg_dump -U postgres -d Elevator -f ~/backup-$(date +%Y%m%d).sql
```

### View Server Status
```bash
ssh -p 53627 root@79.132.193.248 'pm2 monit'
```

## Security Notes

- SSH credentials stored as GitHub secrets (encrypted)
- Database password should be changed in production
- JWT secret should be updated to random string
- Production.env files are committed (ensure no sensitive data)
- CORS restricted to specific origins

## Support

For issues or questions:
1. Check documentation files in this directory
2. Review PM2 logs on server
3. Check GitHub Actions logs
4. Verify PostgreSQL database connectivity

## Next Steps

After successful deployment:
1. ✅ Change PostgreSQL password from default "1234"
2. ✅ Update JWT_SECRET in production.env
3. ✅ Set up database backup schedule
4. ✅ Configure SSL/HTTPS (recommended)
5. ✅ Set up monitoring/alerting
6. ✅ Test all features in production environment

