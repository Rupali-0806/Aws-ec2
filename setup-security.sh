#!/bin/bash

# Security Setup Script for YITRO CRM
echo "🔒 Setting up security configuration..."

# Function to generate secure random string
generate_secret() {
    openssl rand -base64 32 | tr -d "=+/" | cut -c1-32
}

# Create secure .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating secure .env file..."
    cp .env.secure.template .env
    
    # Generate secure secrets
    JWT_SECRET=$(generate_secret)
    CSRF_SECRET=$(generate_secret)
    SESSION_SECRET=$(generate_secret)
    DB_PASSWORD=$(generate_secret)
    ADMIN_PASSWORD=$(generate_secret)
    
    # Update .env file with generated secrets
    sed -i "s/your_jwt_secret_here/$JWT_SECRET/g" .env
    sed -i "s/your_csrf_secret/$CSRF_SECRET/g" .env
    sed -i "s/your_session_secret/$SESSION_SECRET/g" .env
    sed -i "s/your_secure_database_password/$DB_PASSWORD/g" .env
    sed -i "s/your_secure_admin_password/$ADMIN_PASSWORD/g" .env
    
    echo "✅ Secure .env file created with generated secrets"
    echo "🔑 Admin password: $ADMIN_PASSWORD"
    echo "⚠️  Please update the remaining configuration in .env file"
else
    echo "⚠️  .env file already exists. Please review and update manually."
fi

# Set proper file permissions
echo "🔐 Setting secure file permissions..."
chmod 600 .env
chmod 600 .env.production
chmod 600 .env.secure.template

# Create logs directory with proper permissions
mkdir -p logs
chmod 755 logs

# Set proper permissions for database files
if [ -d "prisma/data" ]; then
    chmod 700 prisma/data
    chmod 600 prisma/data/*.db 2>/dev/null || true
fi

echo "✅ Security setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Review and update .env file with your actual configuration"
echo "2. Update SMTP settings for email functionality"
echo "3. Set your domain and SSL certificate paths"
echo "4. Run 'npm install' to install security dependencies"
echo "5. Test the application before deployment"
echo ""
echo "🔒 Security features enabled:"
echo "- CSRF protection"
echo "- Input sanitization"
echo "- Security headers (Helmet)"
echo "- Secure session configuration"
echo "- Environment variable protection"