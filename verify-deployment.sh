#!/bin/bash

# Deployment Verification Script
SERVER_IP="13.234.48.135"

echo "🔍 Verifying deployment status..."

# Check if server is reachable
echo "📡 Testing server connectivity..."
if ping -c 1 $SERVER_IP > /dev/null 2>&1; then
    echo "✅ Server is reachable"
else
    echo "❌ Server is not reachable"
    exit 1
fi

# Check HTTP endpoint
echo "🌐 Testing HTTP endpoint..."
if curl -s -o /dev/null -w "%{http_code}" http://$SERVER_IP | grep -q "200\|302"; then
    echo "✅ HTTP endpoint is responding"
else
    echo "❌ HTTP endpoint is not responding"
fi

# Check HTTPS endpoint (if SSL is configured)
echo "🔒 Testing HTTPS endpoint..."
if curl -s -o /dev/null -w "%{http_code}" https://crm.yitroglobal.com 2>/dev/null | grep -q "200\|302"; then
    echo "✅ HTTPS endpoint is responding"
else
    echo "⚠️  HTTPS endpoint not configured (run setup-ssl.sh on server)"
fi

# Check health endpoint
echo "❤️  Testing health endpoint..."
if curl -s http://$SERVER_IP/health | grep -q "OK\|healthy"; then
    echo "✅ Health check passed"
else
    echo "⚠️  Health check failed or endpoint not found"
fi

echo ""
echo "🚀 Deployment verification completed!"
echo "📋 Next steps:"
echo "   1. Configure DNS: crm.yitroglobal.com → $SERVER_IP"
echo "   2. SSH to server and run: ./setup-ssl.sh"
echo "   3. Test final deployment at: https://crm.yitroglobal.com"