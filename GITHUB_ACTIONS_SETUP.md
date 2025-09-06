# GitHub Actions Deployment Setup

## 🚀 Automated Deployment with GitHub Actions

Your project now includes automated deployment using GitHub Actions. Here's how to set it up:

### 1. Repository Secrets Configuration

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

```
HOST=13.234.48.135
USERNAME=ubuntu
SSH_PRIVATE_KEY=<your-private-ssh-key>
```

### 2. SSH Key Setup

Generate SSH key pair for deployment:

```bash
# On your local machine
ssh-keygen -t rsa -b 4096 -C "github-actions-deploy"

# Copy public key to server
ssh-copy-id -i ~/.ssh/id_rsa.pub ubuntu@13.234.48.135

# Copy private key content to GitHub secrets
cat ~/.ssh/id_rsa
```

### 3. Server Preparation

Ensure your server has:
- Git repository cloned at `/var/www/dealhub-crm`
- PM2 installed globally
- Node.js 20+ installed
- PostgreSQL running

### 4. Deployment Workflow

The workflow triggers on:
- Push to `main` branch
- Manual trigger via GitHub Actions UI

**Deployment Steps:**
1. Checkout code
2. Setup Node.js environment
3. Install dependencies
4. Run tests (if configured)
5. Build application
6. SSH to server and deploy
7. Health check verification

### 5. Manual Deployment Commands

If you prefer manual deployment:

```bash
# SSH to server
ssh ubuntu@13.234.48.135

# Navigate to app directory
cd /var/www/dealhub-crm

# Pull latest changes
git pull origin main

# Install dependencies
npm ci --production

# Build application
npm run build

# Restart with PM2
pm2 restart dealhub-crm
```

### 6. Monitoring Deployment

- Check GitHub Actions tab for deployment status
- Monitor server logs: `pm2 logs dealhub-crm`
- Verify health: `curl https://crm.yitroglobal.com/health`

### 7. Rollback Strategy

If deployment fails:

```bash
# SSH to server
ssh ubuntu@13.234.48.135

# Rollback to previous commit
cd /var/www/dealhub-crm
git log --oneline -5  # Find previous commit
git checkout <previous-commit-hash>

# Rebuild and restart
npm run build
pm2 restart dealhub-crm
```