import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import * as crmRoutes from "./routes/crm-prisma";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";
import { csrfProtection, setCSRFToken } from "./middleware/csrf";
import { sanitizeForLog } from "./lib/security-utils";

export function createServer(): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Debug middleware with sanitized logging
  app.use((req, res, next) => {
    if (req.url.startsWith("/api/")) {
      console.log(`API Request: ${req.method} ${sanitizeForLog(req.url)}`);
      console.log(`Request params:`, sanitizeForLog(req.params));
      console.log(`Request body:`, sanitizeForLog(req.body));
    }
    next();
  });

  // Skip database initialization during build
  if (process.env.NODE_ENV !== 'build') {
    // Initialize sample data in SQLite database
    crmRoutes.initializeSampleData().catch((error) => {
      console.error("❌ Failed to initialize SQLite database:", sanitizeForLog(error));
      console.log("🔧 Please check DATABASE_URL and database file permissions");
    });

    // Initialize authentication database
    import("./db/init-db").then(({ initializeDatabase }) => {
      initializeDatabase()
        .then(() => {
          // Setup test accounts after database is ready
          import("./db/setup-test-accounts").then(({ setupTestAccounts }) => {
            setupTestAccounts().catch(console.error);
          });
        })
        .catch(console.error);
    });
  }

  // Auth API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/admin", adminRoutes);

  // CRM API Routes

  // Contacts
  app.get("/api/contacts", crmRoutes.getContacts);
  app.get("/api/contacts/:id", crmRoutes.getContact);
  app.post("/api/contacts", crmRoutes.createContact);
  app.put("/api/contacts/:id", crmRoutes.updateContact);
  app.delete("/api/contacts/:id", crmRoutes.deleteContact);

  // Accounts
  app.get("/api/accounts", crmRoutes.getAccounts);
  app.get("/api/accounts/:id", crmRoutes.getAccount);
  app.post("/api/accounts", crmRoutes.createAccount);
  app.put("/api/accounts/:id", crmRoutes.updateAccount);
  app.delete("/api/accounts/:id", crmRoutes.deleteAccount);

  // Activities
  app.get("/api/activities", crmRoutes.getActivities);
  app.get("/api/activities/:id", crmRoutes.getActivity);
  app.post("/api/activities", crmRoutes.createActivity);
  app.put("/api/activities/:id", crmRoutes.updateActivity);
  app.delete("/api/activities/:id", crmRoutes.deleteActivity);

  // Deals
  app.get("/api/deals", crmRoutes.getDeals);
  app.get("/api/deals/:id", crmRoutes.getDeal);
  app.post("/api/deals", crmRoutes.createDeal);
  app.put("/api/deals/:id", crmRoutes.updateDeal);
  app.delete("/api/deals/:id", crmRoutes.deleteDeal);

  // Leads
  app.get("/api/leads", crmRoutes.getLeads);
  app.get("/api/leads/:id", crmRoutes.getLead);
  app.post("/api/leads", crmRoutes.createLead);
  app.put("/api/leads/:id", crmRoutes.updateLead);
  app.delete("/api/leads/:id", crmRoutes.deleteLead);

  // Reports
  app.post("/api/reports/generate", crmRoutes.generateReport);
  app.get("/api/reports/download/:id", crmRoutes.downloadReport);

  // User Profile
  app.get("/api/profile", crmRoutes.getCurrentUserProfile);
  app.put("/api/profile", crmRoutes.updateCurrentUserProfile);
  app.get("/api/profile/:id", crmRoutes.getUserProfile);
  app.put("/api/profile/:id", crmRoutes.updateUserProfile);

  // Existing routes
  app.get("/api/ping", (req, res) => {
    res.json({ message: "pong" });
  });

  return app;
}