import { Router } from "express";

import {
  authenticate,
  authorizeTenantAdmin,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import {
  getFinancialReport,
  getInvoiceReport,
} from "../controllers/reportController.js";

const router = Router();

// Authentication and authorization
router.use(
  authenticate,
  extractTenantContext,
  authorizeTenantAdmin
);

// Financial report
router.get("/financial", getFinancialReport);

// Invoice report
router.get("/invoices", getInvoiceReport);

export default router;