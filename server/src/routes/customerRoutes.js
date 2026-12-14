import { Router } from "express";

import {
  authenticate,
  authorizeTenantAdmin,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  updateCustomerStatus,
  importCustomers,
} from "../controllers/customerController.js";

const router = Router();

// Authentication and tenant security
router.use(authenticate, extractTenantContext);

// Get all customers
router.get("/", getCustomers);

// Create new customer
router.post("/", createCustomer);

// Import customers from existing invoices
router.post(
  "/import-existing",
  authorizeTenantAdmin,
  importCustomers
);

// Get single customer
router.get("/:id", getCustomerById);

// Update customer information
router.patch("/:id", updateCustomer);

// Activate or deactivate customer
router.patch(
  "/:id/status",
  authorizeTenantAdmin,
  updateCustomerStatus
);

export default router;