#!/bin/bash

# Database Backup Script for PostgreSQL
# Run this on your EC2 server to backup the database

set -e

BACKUP_DIR="/home/ubuntu/backups"
DB_NAME="yitro_crm"
DB_USER="yitro_admin"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/yitro_crm_backup_${TIMESTAMP}.sql"

# Create backup directory
mkdir -p ${BACKUP_DIR}

echo "🗄️ Creating database backup..."

# Create backup
PGPASSWORD="YitroSecure2024!" pg_dump -h localhost -U ${DB_USER} -d ${DB_NAME} > ${BACKUP_FILE}

# Compress backup
gzip ${BACKUP_FILE}

echo "✅ Backup created: ${BACKUP_FILE}.gz"

# Keep only last 7 days of backups
find ${BACKUP_DIR} -name "yitro_crm_backup_*.sql.gz" -mtime +7 -delete

echo "🧹 Old backups cleaned up"