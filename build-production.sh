#!/bin/bash

# Production Build Script for DealHub CRM
# This script builds the application for production deployment

set -e

echo "🏢  Building DealHub CRM for Production"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20.x first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist
rm -rf node_modules/.cache

echo "📦 Installing production dependencies..."
npm ci --production=false

echo "🔧 Generating Prisma client..."
npx prisma generate

# Set production environment
export NODE_ENV=production

echo "🏢  Building client application (optimized)..."
npm run build:client

echo "🏢  Building server application (optimized)..."
npm run build:server

echo "📁 Creating production directories..."
mkdir -p logs
mkdir -p data

# Verify build outputs
echo "🔍 Verifying build outputs..."
if [ ! -d "dist/spa" ]; then
    echo "❌ Client build failed - dist/spa directory not found"
    exit 1
fi

if [ ! -f "dist/server/production.mjs" ]; then
    echo "❌ Server build failed - dist/server/production.mjs not found"
    exit 1
fi

echo "✅ Production build completed successfully!"
echo "📊 Build size analysis:"
du -sh dist/spa
du -sh dist/server
echo ""
echo "📋 Next steps:"
echo "   1. Deploy to your production server"
echo "   2. Set up PostgreSQL database"
echo "   3. Run database migrations: npx prisma migrate deploy"
echo "   4. Start with PM2: pm2 start ecosystem.config.cjs"
echo ""
echo "🌍 Your application will be available at: https://dealhub.yitrobc.net"