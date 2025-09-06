#!/bin/bash

# SSL Setup Script for Custom Domain crm.yitroglobal.com
# Run this on your EC2 server after initial deployment

set -e

echo "🔐 Setting up SSL for crm.yitroglobal.com..."

# Install Certbot for Let's Encrypt
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Stop nginx temporarily
sudo systemctl stop nginx

# Obtain SSL certificate
sudo certbot certonly --standalone -d crm.yitroglobal.com --email admin@yitroglobal.com --agree-tos --non-interactive

# Copy custom nginx configuration
sudo cp nginx-custom-domain.conf /etc/nginx/sites-available/yitro-crm

# Test nginx configuration
sudo nginx -t

# Start nginx
sudo systemctl start nginx

# Setup auto-renewal
sudo crontab -l | { cat; echo "0 12 * * * /usr/bin/certbot renew --quiet"; } | sudo crontab -

echo "✅ SSL setup completed for crm.yitroglobal.com"
echo "🌐 Your application is now accessible at https://crm.yitroglobal.com"