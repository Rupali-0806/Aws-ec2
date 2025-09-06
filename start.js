#!/usr/bin/env node

/**
 * DealHub CRM Platform - Production Startup Script
 *
 * This script starts the production CRM server with all necessary configurations.
 * It handles database connections, server setup, and error handling.
 */

// Load environment variables
import dotenv from 'dotenv';

// Load production environment variables
if (process.env.NODE_ENV === 'production') {
  dotenv.config({ path: '.env.production' });
} else {
  dotenv.config();
}

// Set production environment
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  const sanitizedReason = typeof reason === 'string' ? reason.replace(/[\r\n\t]/g, ' ').substring(0, 200) : 'Unknown reason';
  console.error('Unhandled Rejection at:', promise, 'reason:', sanitizedReason);
  process.exit(1);
});

console.log('🚀 Starting DealHub CRM in production mode...');
console.log('🌍 Environment:', process.env.NODE_ENV);
console.log('💾 Database:', process.env.DATABASE_URL ? 'Connected' : 'Not configured');

// Import and start the server
import "./dist/server/production.mjs";
