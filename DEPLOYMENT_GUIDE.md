# Deployment Guide

## GitHub Secrets Configuration

To enable automated deployment, add the following secrets to your GitHub repository:

1. Go to your repository on GitHub
2. Navigate to Settings → Secrets and variables → Actions
3. Click "New repository secret" for each of the following:

### Required Secrets

| Secret Name | Value | Description |
|------------|-------|-------------|
| `SSH_HOST` | `79.132.193.248` | Server IP address |
| `SSH_PORT` | `53627` | SSH port number |
| `SSH_USER` | `root` | SSH username |
| `SSH_PASSWORD` | `B1Hs@d3sa@d3Y#sf` | SSH password |

## PostgreSQL Database Setup

Before deploying, ensure PostgreSQL is set up on the server:

```bash
# Connect to server
ssh -p 53627 root@79.132.193.248

# Create PostgreSQL database (if not exists)
sudo -u postgres psql -c "CREATE DATABASE \"Elevator\";"

# Verify connection with password
PGPASSWORD=1234 psql -U postgres -h localhost -d Elevator -c "\dt"
```

## Deployment Process

### Automatic Deployment

Push to the `main` branch triggers automatic deployment:

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

### Manual Deployment

Trigger deployment manually from GitHub Actions tab or via workflow dispatch.

### First Time Setup

1. Add GitHub secrets as listed above
2. Ensure PostgreSQL database "Elevator" exists on server with password "1234"
3. Push to main branch or manually trigger workflow
4. The deployment script will:
   - Clone/update repository to `/home/swaggerlexaplus/mecmodern-monorepo/`
   - Install dependencies for all three projects
   - Build all projects
   - Configure and restart PM2 processes

## Project URLs

After deployment, services will be available at:

- **Backend API**: http://79.132.193.248:5522
- **Frontend**: http://79.132.193.248:3355
- **Admin Panel**: http://79.132.193.248:4468

## PM2 Management

SSH into the server to manage processes:

```bash
# View all processes
pm2 list

# View logs
pm2 logs elevator-backend
pm2 logs elevator-front
pm2 logs elevator-admin

# Restart a process
pm2 restart elevator-backend

# Stop a process
pm2 stop elevator-backend

# View detailed process info
pm2 describe elevator-backend
```

## Environment Variables

### Backend (elevator-inquiry-nestjs/production.env)
- PostgreSQL connection details
- JWT secret
- CORS origins
- Port configuration

### Frontend (elevator-inquiry-react/production.env)
- API URL
- Admin URL
- Frontend URL

### Admin (elevator-inquiry-admin/production.env)
- API URL
- Admin URL
- Frontend URL

## Troubleshooting

### Deployment fails
- Check GitHub Actions logs
- Verify GitHub secrets are correctly set
- Ensure SSH connection is working

### Backend not starting
- Check PostgreSQL is running: `systemctl status postgresql`
- Verify database exists: `PGPASSWORD=1234 psql -U postgres -l | grep Elevator`
- Check PM2 logs: `pm2 logs elevator-backend`

### Frontend/Admin not loading
- Verify build completed: Check for `build/` directory
- Check PM2 status: `pm2 list`
- Verify ports are not blocked: `netstat -tlnp | grep -E "3355|4468"`

### Database connection issues
- Verify PostgreSQL password is "1234"
- Check PostgreSQL is listening: `netstat -tlnp | grep 5432`
- Test connection: `PGPASSWORD=1234 psql -U postgres -h localhost -d Elevator`

