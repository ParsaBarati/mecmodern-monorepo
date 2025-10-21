# GitHub Secrets Setup Guide

## Required Secrets for Automated Deployment

To enable the GitHub Actions deployment workflow, you need to add the following secrets to your repository.

### How to Add Secrets

1. Go to your GitHub repository: `https://github.com/YOUR_USERNAME/mecmodern-monorepo`
2. Click on **Settings** (top menu)
3. In the left sidebar, click **Secrets and variables** → **Actions**
4. Click **New repository secret** button
5. Add each secret below one by one

### Secrets to Add

#### 1. SSH_HOST
- **Name**: `SSH_HOST`
- **Value**: `79.132.193.248`
- **Description**: Server IP address for SSH connection

#### 2. SSH_PORT
- **Name**: `SSH_PORT`
- **Value**: `53627`
- **Description**: SSH port number (non-standard port)

#### 3. SSH_USER
- **Name**: `SSH_USER`
- **Value**: `root`
- **Description**: SSH username for server access

#### 4. SSH_PASSWORD
- **Name**: `SSH_PASSWORD`
- **Value**: `B1Hs@d3sa@d3Y#sf`
- **Description**: SSH password for authentication

## Verification

After adding all secrets, you should see them listed in the Actions secrets page:

```
SSH_HOST          Updated X minutes ago
SSH_PORT          Updated X minutes ago
SSH_USER          Updated X minutes ago
SSH_PASSWORD      Updated X minutes ago
```

## Testing the Deployment

Once secrets are configured:

1. Make a small change to any file
2. Commit and push to the `main` branch:
   ```bash
   git add .
   git commit -m "Test deployment"
   git push origin main
   ```
3. Go to **Actions** tab in your repository
4. You should see a new workflow run "Deploy to Production Server"
5. Click on it to see the deployment progress

## Manual Deployment Trigger

You can also trigger deployment manually:

1. Go to **Actions** tab
2. Select **Deploy to Production Server** workflow
3. Click **Run workflow** button
4. Select `main` branch
5. Click **Run workflow**

## Security Notes

- These secrets are encrypted and not visible after creation
- Only repository admins can view/edit secrets
- Secrets are only exposed to GitHub Actions during workflow execution
- Never commit secrets directly in code or configuration files

## Troubleshooting

### "Repository secret not found" error
- Verify all secret names match exactly (case-sensitive)
- Check you added secrets at repository level, not environment level

### Deployment workflow not triggering
- Ensure you pushed to `main` branch
- Check `.github/workflows/deploy.yml` exists in your repository
- Verify GitHub Actions is enabled in repository settings

