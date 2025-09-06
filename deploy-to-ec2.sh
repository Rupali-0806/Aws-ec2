#!/bin/bash

# AWS EC2 Deployment Script for YITRO CRM
# Server IP: 13.234.48.135

set -e

echo "🚀 Starting deployment to AWS EC2..."

# Configuration
SERVER_IP="13.234.48.135"
SERVER_USER="ubuntu"  # Change if using different user
APP_DIR="/home/ubuntu/yitro-crm"
SERVICE_NAME="yitro-crm"

# Build the application locally
echo "📦 Building application..."
npm run build:production

# Create deployment package
echo "📋 Creating deployment package..."
tar -czf deploy.tar.gz \
  dist/ \
  package.json \
  package-lock.json \
  prisma/ \
  .env.ec2 \
  ecosystem.config.cjs \
  start.js \
  database-backup.sh \
  database-restore.sh \
  setup-ssl.sh \
  nginx-http-only.conf \
  nginx-custom-domain.conf

# Upload to server
echo "📤 Uploading to server..."
scp deploy.tar.gz ${SERVER_USER}@${SERVER_IP}:~/

# Deploy on server
echo "🔧 Deploying on server..."
ssh ${SERVER_USER}@${SERVER_IP} << 'EOF'
  # Stop existing service
  sudo systemctl stop yitro-crm || true
  
  # Create app directory
  sudo mkdir -p /home/ubuntu/yitro-crm
  sudo chown ubuntu:ubuntu /home/ubuntu/yitro-crm
  
  # Extract deployment package
  cd /home/ubuntu/yitro-crm
  tar -xzf ~/deploy.tar.gz
  
  # Copy environment file
  cp .env.ec2 .env
  
  # Make scripts executable
  chmod +x database-backup.sh
  chmod +x database-restore.sh
  chmod +x setup-ssl.sh
  
  # Install dependencies
  npm ci --production
  
  # Run database migrations
  npx prisma migrate deploy
  npx prisma generate
  
  # Setup nginx (HTTP-only initially)
  sudo cp nginx-http-only.conf /etc/nginx/sites-available/yitro-crm
  sudo ln -sf /etc/nginx/sites-available/yitro-crm /etc/nginx/sites-enabled/
  sudo rm -f /etc/nginx/sites-enabled/default
  sudo nginx -t && sudo systemctl restart nginx
  
  # Start the service
  sudo systemctl start yitro-crm
  sudo systemctl enable yitro-crm
  
  # Clean up
  rm ~/deploy.tar.gz
EOF

# Clean up local files
rm deploy.tar.gz

echo "✅ Deployment completed successfully!"
echo "🌐 Application running at http://${SERVER_IP}"
echo "🔒 To enable SSL, SSH to server and run: ./setup-ssl.sh"