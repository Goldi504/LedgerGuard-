
import express from "express";
import cors from "cors";
import morgan from "morgan";

// ============================================
// ROUTE IMPORTS
// ============================================

import invoiceRoutes from "./routes/invoiceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import ledgerRoutes from "./routes/ledgerRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import onboardingRoutes from "./routes/onboardingRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";
import teamRoutes from "./routes/teamRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import passwordRoutes from "./routes/passwordRoutes.js";

const app = express();

// ============================================
// TRUST PROXY
// ============================================

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ============================================
// CORS CONFIGURATION
// ============================================

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://ledgerguard-1.onrender.com",
      process.env.CLIENT_URL,
    ].filter(Boolean),

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PATCH",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Idempotency-Key",
      "X-Request-Signature",
      "X-Request-Timestamp",
    ],
  })
);

// ============================================
// STANDARD MIDDLEWARE
// ============================================

app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    extended: false,
    limit: "10kb",
  })
);

// ============================================
// REQUEST LOGGING
// ============================================

if (process.env.NODE_ENV !== "test") {
  app.use(
    morgan("dev", {
      skip: (req) =>
        req.method === "GET" &&
        req.path ===
          "/api/v1/onboarding/verify-email",
    })
  );
}

// ============================================
// ROOT ENDPOINT
// ============================================

app.get("/", (req, res) => {
  return res.status(200).json({
    name: "LedgerGuard Dynamic Multi-Tenant Billing Engine API",

    version: "1.1.0",

    status: "online",

    endpoints: {
      health: "GET /health",

      auth: "POST /api/v1/auth/login",

      invoices: "GET, POST /api/v1/invoices",

      payments: "POST /api/v1/payments",

      ledger: "GET /api/v1/ledger",

      dashboard: "GET /api/v1/dashboard/summary",

      analytics: "GET /api/v1/dashboard/analytics",

      transactions: "GET /api/v1/transactions",

      customers: "GET /api/v1/customers",

      financialReport:
        "GET /api/v1/reports/financial",

      invoiceReport:
        "GET /api/v1/reports/invoices",
    },
  });
});

// ============================================
// HEALTH CHECK
// ============================================

app.get("/health", (req, res) => {
  return res.status(200).json({
    status: "healthy",

    service: "LedgerGuard API",

    version: "1.1.0",

    timestamp: new Date().toISOString(),
  });
});

// ============================================
// REGISTER API ROUTES
// ============================================

app.use("/api/v1/invoices", invoiceRoutes);

app.use("/api/v1/payments", paymentRoutes);

app.use("/api/v1/ledger", ledgerRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/onboarding", onboardingRoutes);

app.use("/api/v1/transactions", transactionRoutes);

app.use("/api/v1/customers", customerRoutes);

app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/settings", settingsRoutes);

app.use("/api/v1/password", passwordRoutes);
// ============================================
// DEVELOPMENT ROUTE DEBUGGING
// ============================================

if (process.env.NODE_ENV === "development") {
  console.log("====================================");
  console.log("LedgerGuard API routes registered");
  console.log("====================================");

  console.log("[OK] /api/v1/auth");
  console.log("[OK] /api/v1/onboarding");
  console.log("[OK] /api/v1/invoices");
  console.log("[OK] /api/v1/payments");
  console.log("[OK] /api/v1/ledger");
  console.log("[OK] /api/v1/dashboard");
  console.log("[OK] /api/v1/transactions");
  console.log("[OK] /api/v1/customers");
  console.log("[OK] /api/v1/reports/financial");
  console.log("[OK] /api/v1/reports/invoices");

  console.log("====================================");
}

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  const message =
    `Route not found: ${req.method} ${req.originalUrl}`;

  if (process.env.NODE_ENV === "development") {
    console.warn("[404]", message);
  }

  return res.status(404).json({
    success: false,
    message,
    error: message,
  });
});

// ============================================
// CENTRAL ERROR HANDLER
// ============================================

app.use(errorHandler);

export default app;
