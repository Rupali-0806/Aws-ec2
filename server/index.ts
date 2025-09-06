import express, { type Express } from "express";
import cors from "cors";
import csrf from "csurf";
import helmet from "helmet";
// Demo route removed - using only SQLite database
import * as crmRoutes from "./routes/crm-prisma";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";
import { initializeDatabase } from "./db/init-db";
import { setupTestAccounts } from "./db/setup-test-accounts";
import { sanitizeForLog, requireAuth } from "./lib/security-utils";

export function createServer(): Express {
  const app = express();

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }));
  
  // CORS configuration
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: true
  }));
  
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  
  // CSRF protection for state-changing operations
  const csrfProtection = csrf({ cookie: true });
  app.use(csrfProtection);
  
  // CSRF protection enabled for production security

  // Debug middleware with sanitized logging
  app.use((req, res, next) => {
    if (req.url.startsWith("/api/")) {
      console.log(`API Request: ${req.method} ${sanitizeForLog(req.url)}`);
      console.log(`Request params:`, sanitizeForLog(req.params));
      console.log(`Request body:`, sanitizeForLog(req.body));
    }
    next();
  });

  // Initialize sample data in SQLite database
  crmRoutes.initializeSampleData().catch((error) => {
    console.error("❌ Failed to initialize SQLite database:", error);
    console.log("🔧 Please check DATABASE_URL and database file permissions");
  });

  // Initialize authentication database
  initializeDatabase()
    .then(() => {
      // Setup test accounts after database is ready
      setupTestAccounts().catch(console.error);
    })
    .catch(console.error);

  // Auth API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/admin", adminRoutes);

  // CRM API Routes (protected)

  // Contacts
  app.get("/api/contacts", requireAuth, crmRoutes.getContacts);
  app.get("/api/contacts/:id", crmRoutes.getContact);
  app.post("/api/contacts", requireAuth, crmRoutes.createContact);
  app.put("/api/contacts/:id", requireAuth, crmRoutes.updateContact);
  app.delete("/api/contacts/:id", requireAuth, crmRoutes.deleteContact);

  // Accounts
  app.get("/api/accounts", requireAuth, crmRoutes.getAccounts);
  app.get("/api/accounts/:id", requireAuth, crmRoutes.getAccount);
  app.post("/api/accounts", requireAuth, crmRoutes.createAccount);
  app.put("/api/accounts/:id", requireAuth, crmRoutes.updateAccount);
  app.delete("/api/accounts/:id", requireAuth, crmRoutes.deleteAccount);

  // Activities
  app.get("/api/activities", requireAuth, crmRoutes.getActivities);
  app.get("/api/activities/:id", requireAuth, crmRoutes.getActivity);
  app.post("/api/activities", requireAuth, crmRoutes.createActivity);
  app.put("/api/activities/:id", requireAuth, crmRoutes.updateActivity);
  app.delete("/api/activities/:id", requireAuth, crmRoutes.deleteActivity);

  // Deals
  app.get("/api/deals", requireAuth, crmRoutes.getDeals);
  app.get("/api/deals/:id", requireAuth, crmRoutes.getDeal);
  app.post("/api/deals", requireAuth, crmRoutes.createDeal);
  app.put("/api/deals/:id", requireAuth, crmRoutes.updateDeal);
  app.delete("/api/deals/:id", requireAuth, crmRoutes.deleteDeal);

  // Leads
  app.get("/api/leads", requireAuth, crmRoutes.getLeads);
  app.get("/api/leads/:id", requireAuth, crmRoutes.getLead);
  app.post("/api/leads", requireAuth, crmRoutes.createLead);
  app.put("/api/leads/:id", requireAuth, crmRoutes.updateLead);
  app.delete("/api/leads/:id", requireAuth, crmRoutes.deleteLead);

  // Reports
  app.post("/api/reports/generate", requireAuth, crmRoutes.generateReport);
  app.get("/api/reports/download/:id", requireAuth, crmRoutes.downloadReport);

  // User Profile
  app.get("/api/profile", requireAuth, crmRoutes.getCurrentUserProfile);
  app.put("/api/profile", requireAuth, crmRoutes.updateCurrentUserProfile);
  app.get("/api/profile/:id", requireAuth, crmRoutes.getUserProfile);
  app.put("/api/profile/:id", requireAuth, crmRoutes.updateUserProfile);

  // Existing routes
  app.get("/api/ping", (req, res) => {
    res.json({ message: "pong" });
  });

  // Demo route removed - using only SQLite database

  return app;
}
