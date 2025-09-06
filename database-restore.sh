#!/bin/bash

# Database Restore Script for PostgreSQL
# Usage: ./database-restore.sh backup_file.sql.gz

set -e

if [ $# -eq 0 ]; then
    echo "Usage: $0 <backup_file.sql.gz>"
    echo "Available backups:"
    ls -la /home/ubuntu/backups/yitro_crm_backup_*.sql.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE=$1
DB_NAME="yitro_crm"
DB_USER="yitro_admin"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "🔄 Restoring database from: $BACKUP_FILE"

# Stop the application
sudo systemctl stop yitro-crm

# Extract and restore
if [ -z "$PGPASSWORD" ]; then
    echo "❌ PGPASSWORD environment variable not set"
    echo "Please set: export PGPASSWORD='your_password'"
    exit 1
fi

if [[ $BACKUP_FILE == *.gz ]]; then
    gunzip -c "$BACKUP_FILE" | psql -h localhost -U ${DB_USER} -d ${DB_NAME}
else
    psql -h localhost -U ${DB_USER} -d ${DB_NAME} < "$BACKUP_FILE"
fi

# Start the application
sudo systemctl start yitro-crm

echo "✅ Database restored successfully"