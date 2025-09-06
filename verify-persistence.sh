#!/bin/bash

# Database Persistence Verification Script
# Run this to verify database persistence after deployment

echo "🔍 Verifying Database Persistence..."

# Check PostgreSQL service status
echo "📊 PostgreSQL Service Status:"
sudo systemctl status postgresql --no-pager

# Check if database exists
echo "🗄️ Database Verification:"
sudo -u postgres psql -l | grep yitro_crm

# Check data directory permissions
echo "📁 Data Directory Status:"
ls -la /var/lib/postgresql/

# Test database connection
echo "🔗 Testing Database Connection:"
sudo -u postgres psql -d yitro_crm -c "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = 'public';"

# Check backup directory
echo "💾 Backup Directory:"
ls -la /home/ubuntu/backups/ 2>/dev/null || echo "Backup directory will be created on first backup"

# Verify systemd services
echo "⚙️ Service Status:"
sudo systemctl status yitro-crm --no-pager

echo "✅ Persistence verification completed!"