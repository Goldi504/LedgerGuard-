import { Router } from "express";

import {
  authenticate,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import {
  getTransactions,
  getTransactionById,
  getTransactionSummary,
} from "../controllers/transactionController.js";

const router = Router();

// Authentication and tenant security

router.use(
  authenticate,
  extractTenantContext
);

// Transaction listing

router.get(
  "/",
  getTransactions
);

// Currency-wise summary

router.get(
  "/summary",
  getTransactionSummary
);

// Individual transaction

router.get(
  "/:id",
  getTransactionById
);

export default router;