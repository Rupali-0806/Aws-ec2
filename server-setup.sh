#!/bin/bash

# Server Setup Script for AWS EC2 Ubuntu
# Run this script on your EC2 instance: 13.234.48.135

set -e

echo "🔧 Setting up AWS EC2 server for YITRO CRM..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
echo "🗄️ Installing PostgreSQL..."
sudo apt install -y postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Configure PostgreSQL
echo "🔐 Configuring PostgreSQL..."
sudo -u postgres psql << 'EOSQL'
CREATE USER yitro_admin WITH PASSWORD '${DB_PASSWORD}';
CREATE DATABASE yitro_crm OWNER yitro_admin;
GRANT ALL PRIVILEGES ON DATABASE yitro_crm TO yitro_admin;
ALTER USER yitro_admin CREATEDB;
\q
EOSQL

# Configure PostgreSQL for persistence
echo "⚙️ Configuring PostgreSQL for persistence..."
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /etc/postgresql/*/main/postgresql.conf
sudo systemctl restart postgresql

# Install PM2 globally
echo "🔄 Installing PM2..."
sudo npm install -g pm2

# Create systemd service for the application
echo "🔧 Creating systemd service..."
sudo tee /etc/systemd/system/yitro-crm.service > /dev/null << 'EOF'
[Unit]
Description=YITRO CRM Application
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/yitro-crm
ExecStart=/usr/bin/node start.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=yitro-crm

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
sudo systemctl daemon-reload

# Install Nginx for reverse proxy
echo "🌐 Installing and configuring Nginx..."
sudo apt install -y nginx

# Configure Nginx
sudo tee /etc/nginx/sites-available/yitro-crm > /dev/null << 'EOF'
server {
    listen 80;
    server_name 13.234.48.135;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Enable the site
sudo ln -sf /etc/nginx/sites-available/yitro-crm /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test and restart Nginx
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

# Configure firewall
echo "🔥 Configuring firewall..."
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw --force enable

# Create app directory
sudo mkdir -p /home/ubuntu/yitro-crm
sudo chown ubuntu:ubuntu /home/ubuntu/yitro-crm

echo "✅ Server setup completed!"
echo "📋 Next steps:"
echo "1. Run the deployment script from your local machine"
echo "2. Access your application at http://13.234.48.135"
echo ""
echo "🔍 Useful commands:"
echo "  sudo systemctl status yitro-crm    # Check app status"
echo "  sudo systemctl logs yitro-crm      # View app logs"
echo "  sudo systemctl restart yitro-crm   # Restart app"
echo "  sudo systemctl status postgresql   # Check database status"