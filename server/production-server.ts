import path from "path";
import { createServer } from "./build-server";
import * as express from "express";

const app = createServer();
const port = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// In production, serve the built SPA files
const __dirname = import.meta.dirname;
const distPath = path.join(__dirname, "../spa");

// Production optimizations
if (isProduction) {
  // Enable trust proxy for production
  app.set('trust proxy', 1);
  
  // Serve static files with caching
  app.use(express.static(distPath, {
    maxAge: '1y',
    etag: true,
    lastModified: true
  }));
} else {
  app.use(express.static(distPath));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Handle React Router - serve index.html for all non-API routes
app.get("*", (req, res) => {
  // Don't serve index.html for API routes
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API endpoint not found" });
  }

  res.sendFile(path.join(distPath, "index.html"));
});

const server = app.listen(port, () => {
  console.log(`🚀 DealHub CRM server running on port ${port}`);
  console.log(`📱 Frontend: ${isProduction ? 'https://dealhub.yitrobc.net' : `http://localhost:${port}`}`);
  console.log(`🔧 API: ${isProduction ? 'https://dealhub.yitrobc.net' : `http://localhost:${port}`}/api`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("🛑 Received SIGTERM, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("🛑 Received SIGINT, shutting down gracefully");
  process.exit(0);
});