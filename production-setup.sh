#!/bin/bash

# Production Setup Script for DealHub CRM
# This script prepares the application for production deployment

set -e

echo "🚀 Setting up DealHub CRM for Production"
echo "======================================="

# Function to check if running on production server
check_environment() {
    if [ "$NODE_ENV" != "production" ]; then
        echo "⚠️  Warning: NODE_ENV is not set to 'production'"
        echo "   Setting NODE_ENV=production"
        export NODE_ENV=production
    fi
}

# Function to create necessary directories
create_directories() {
    echo "📁 Creating production directories..."
    mkdir -p logs
    mkdir -p data
    mkdir -p dist
    mkdir -p dist/spa
    mkdir -p dist/server
}

# Function to install production dependencies
install_dependencies() {
    echo "📦 Installing production dependencies..."
    npm ci --production
    
    echo "🔧 Installing build dependencies..."
    npm install --save-dev typescript @types/node vite @vitejs/plugin-react-swc
}

# Function to generate Prisma client
setup_database() {
    echo "🗄️  Setting up database..."
    
    # Generate Prisma client
    npx prisma generate
    
    echo "✅ Database setup completed"
    echo "   Remember to run 'npx prisma migrate deploy' on your production server"
}

# Function to build the application
build_application() {
    echo "🏗️  Building application for production..."
    
    # Build client
    echo "   Building client..."
    npm run build:client
    
    # Build server
    echo "   Building server..."
    npm run build:server
    
    echo "✅ Application build completed"
}

# Function to set proper permissions
set_permissions() {
    echo "🔐 Setting proper file permissions..."
    
    # Make scripts executable
    chmod +x build-production.sh 2>/dev/null || true
    chmod +x deploy-production.sh 2>/dev/null || true
    chmod +x production-setup.sh 2>/dev/null || true
    
    # Set environment file permissions
    chmod 600 .env 2>/dev/null || true
    chmod 600 .env.production 2>/dev/null || true
    
    echo "✅ Permissions set"
}

# Function to validate build
validate_build() {
    echo "🔍 Validating production build..."
    
    # Check if dist directories exist
    if [ ! -d "dist/spa" ]; then
        echo "❌ Client build failed - dist/spa directory not found"
        exit 1
    fi
    
    if [ ! -d "dist/server" ]; then
        echo "❌ Server build failed - dist/server directory not found"
        exit 1
    fi
    
    # Check if main files exist
    if [ ! -f "dist/server/production.mjs" ]; then
        echo "❌ Server build failed - production.mjs not found"
        exit 1
    fi
    
    if [ ! -f "dist/spa/index.html" ]; then
        echo "❌ Client build failed - index.html not found"
        exit 1
    fi
    
    echo "✅ Build validation passed"
}

# Main execution
main() {
    echo "🔍 Checking environment..."
    check_environment
    
    echo "📁 Setting up directories..."
    create_directories
    
    echo "📦 Installing dependencies..."
    install_dependencies
    
    echo "🗄️  Setting up database..."
    setup_database
    
    echo "🏗️  Building application..."
    build_application
    
    echo "🔐 Setting permissions..."
    set_permissions
    
    echo "🔍 Validating build..."
    validate_build
    
    echo ""
    echo "✅ Production setup completed successfully!"
    echo ""
    echo "📋 Next steps for deployment:"
    echo "   1. Copy this folder to your production server"
    echo "   2. Set up PostgreSQL database"
    echo "   3. Run: npx prisma migrate deploy"
    echo "   4. Start with PM2: pm2 start ecosystem.config.cjs"
    echo ""
    echo "🌍 Your application will be available at: https://dealhub.yitrobc.net"
}

# Run the main function
main "$@"