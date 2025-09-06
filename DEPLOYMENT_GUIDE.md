# AWS EC2 Deployment Guide for YITRO CRM

## Prerequisites
- AWS EC2 instance running Ubuntu 20.04/22.04
- SSH access to the server (13.234.48.135)
- Domain/IP configured for access

## Step-by-Step Deployment

### Step 1: Prepare Local Environment
```bash
# Ensure your build scripts work
npm run build:client
npm run build:server

# Make deployment script executable
chmod +x deploy-to-ec2.sh
chmod +x server-setup.sh
```

### Step 2: Setup EC2 Server
```bash
# SSH into your EC2 instance
ssh ubuntu@13.234.48.135

# Download and run the server setup script
wget https://raw.githubusercontent.com/your-repo/server-setup.sh
chmod +x server-setup.sh
sudo ./server-setup.sh
```

### Step 3: Deploy Application
```bash
# From your local machine, run the deployment script
./deploy-to-ec2.sh
```

### Step 4: Verify Deployment
```bash
# Check if the application is running
ssh ubuntu@13.234.48.135
sudo systemctl status yitro-crm
sudo systemctl status postgresql
sudo systemctl status nginx

# Check logs if needed
sudo journalctl -u yitro-crm -f
```

### Step 5: Access Application
- Open browser and go to: `http://13.234.48.135`
- The application should be running and accessible

## Database Persistence

### Automatic Backups
```bash
# SSH to server
ssh ubuntu@13.234.48.135

# Make backup script executable
chmod +x database-backup.sh

# Setup daily backup cron job
crontab -e
# Add this line for daily backup at 2 AM:
0 2 * * * /home/ubuntu/yitro-crm/database-backup.sh
```

### Manual Backup
```bash
# Create backup
./database-backup.sh
```

### Restore Database
```bash
# List available backups
ls -la /home/ubuntu/backups/

# Restore from backup
./database-restore.sh /home/ubuntu/backups/yitro_crm_backup_YYYYMMDD_HHMMSS.sql.gz
```

## Service Management

### Start/Stop/Restart Application
```bash
sudo systemctl start yitro-crm
sudo systemctl stop yitro-crm
sudo systemctl restart yitro-crm
```

### View Logs
```bash
sudo journalctl -u yitro-crm -f
```

### Check Status
```bash
sudo systemctl status yitro-crm
sudo systemctl status postgresql
sudo systemctl status nginx
```

## Troubleshooting

### Application Won't Start
```bash
# Check logs
sudo journalctl -u yitro-crm -n 50

# Check if database is running
sudo systemctl status postgresql

# Check if port 3000 is available
sudo netstat -tlnp | grep :3000
```

### Database Connection Issues
```bash
# Test database connection
sudo -u postgres psql -c "SELECT version();"

# Check if database exists
sudo -u postgres psql -l | grep yitro_crm
```

### Nginx Issues
```bash
# Test nginx configuration
sudo nginx -t

# Check nginx logs
sudo tail -f /var/log/nginx/error.log
```

## Security Considerations

1. **Firewall**: Only ports 22 (SSH), 80 (HTTP), and 443 (HTTPS) are open
2. **Database**: PostgreSQL is configured to only accept local connections
3. **Application**: Runs as non-root user (ubuntu)
4. **Backups**: Regular automated backups ensure data persistence

## Monitoring

### Check Application Health
```bash
curl http://localhost:3000/health
```

### Monitor System Resources
```bash
htop
df -h
free -h
```

## Updates and Maintenance

### Deploy New Version
```bash
# From local machine
./deploy-to-ec2.sh
```

### Update Dependencies
```bash
# SSH to server
ssh ubuntu@13.234.48.135
cd /home/ubuntu/yitro-crm
npm update
sudo systemctl restart yitro-crm
```

## Important Notes

1. **Database Persistence**: PostgreSQL is configured as a system service and will automatically start on boot
2. **Application Persistence**: The application runs as a systemd service and will restart automatically if it crashes
3. **Backups**: Daily automated backups ensure data is never lost
4. **Logs**: All application logs are stored in systemd journal and can be viewed with `journalctl`
5. **Environment**: Production environment variables are loaded from `.env` file

Your application will remain persistent across server reboots and will automatically restart if it crashes.