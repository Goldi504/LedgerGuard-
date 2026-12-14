import { Router } from "express";

import {
  authenticate,
  authorizeTenantAdmin,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import * as controller from "../controllers/settingsController.js";

const router = Router();

// Authentication and tenant protection

router.use(
  authenticate,
  extractTenantContext
);

// Get all settings

router.get("/", controller.getSettings);

// Update personal profile

router.patch(
  "/profile",
  controller.updateProfile
);

// Update notification preferences

router.patch(
  "/notifications",
  controller.updateNotificationPreferences
);

// Update organization - admin only

router.patch(
  "/organization",
  authorizeTenantAdmin,
  controller.updateOrganization
);

// Update billing preferences - admin only

router.patch(
  "/billing",
  authorizeTenantAdmin,
  controller.updateBillingSettings
);

export default router;