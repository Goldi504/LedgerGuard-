import { Router } from "express";

import {
  authenticate,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import * as ledgerController
  from "../controllers/ledgerController.js";

import {
  getAnalytics,
} from "../controllers/analyticsController.js";

const router = Router();

// Authentication and tenant isolation

router.use(
  authenticate,
  extractTenantContext
);

// Existing dashboard summary

router.get(
  "/summary",
  ledgerController.getDashboardSummary
);

// New advanced analytics API

router.get(
  "/analytics",
  getAnalytics
);

export default router;