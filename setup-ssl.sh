#!/bin/bash

# SSL Setup Script for crm.yitroglobal.com
# Run this on the server after DNS is configured

set -e

echo "🔒 Setting up SSL for crm.yitroglobal.com..."

# Install certbot
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Stop nginx temporarily
sudo systemctl stop nginx

# Get SSL certificate
sudo certbot certonly --standalone -d crm.yitroglobal.com --email admin@yitroglobal.com --agree-tos --non-interactive

# Copy nginx configuration
sudo cp nginx-custom-domain.conf /etc/nginx/sites-available/yitro-crm
sudo ln -sf /etc/nginx/sites-available/yitro-crm /etc/nginx/sites-enabled/

# Remove default nginx site
sudo rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
sudo nginx -t

# Start nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Setup auto-renewal
sudo crontab -l | { cat; echo "0 12 * * * /usr/bin/certbot renew --quiet"; } | sudo crontab -

echo "✅ SSL setup completed!"
echo "🌐 Your site should now be accessible at https://crm.yitroglobal.com"