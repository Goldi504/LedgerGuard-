
import express from "express";
import cors from "cors";
import morgan from "morgan";

import invoiceRoutes from "./routes/invoiceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import ledgerRoutes from "./routes/ledgerRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import onboardingRoutes from "./routes/onboardingRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Trust proxy in production
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Standard middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Idempotency-Key",
      "X-Request-Signature",
      "X-Request-Timestamp",
    ],
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

// Request logging
if (process.env.NODE_ENV !== "test") {
  app.use(
    morgan("dev", {
      skip: (req) =>
        req.method === "GET" &&
        req.path === "/api/v1/onboarding/verify-email",
    })
  );
}

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    name: "LedgerGuard Dynamic Multi-Tenant Billing Engine API",
    version: "1.0.0",
    status: "online",
    endpoints: {
      health: "GET /health",
      invoices: "GET, POST /api/v1/invoices",
      payments: "POST /api/v1/payments (Requires Idempotency-Key)",
      ledger: "GET /api/v1/ledger",
      dashboard: "GET /api/v1/dashboard/summary",
    },
  });
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "LedgerGuard Dynamic Multi-Tenant Billing Engine",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/v1/invoices", invoiceRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/ledger", ledgerRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/onboarding", onboardingRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central error handler
app.use(errorHandler);

export default app;
