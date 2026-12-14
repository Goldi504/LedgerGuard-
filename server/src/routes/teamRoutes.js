import { Router } from "express";

import {
  authenticate,
  authorizeTenantAdmin,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import * as teamController
  from "../controllers/teamController.js";

const router = Router();

// Public invitation acceptance.
// User does not have a JWT yet.

router.post(
  "/accept-invitation",
  teamController.acceptInvitation
);

// All remaining endpoints require admin access.

router.use(
  authenticate,
  extractTenantContext,
  authorizeTenantAdmin
);

// Team member list

router.get(
  "/",
  teamController.getMembers
);

// Invite new member

router.post(
  "/invite",
  teamController.inviteMember
);

// Resend invitation

router.post(
  "/:id/resend",
  teamController.resendInvitation
);

// Update account status

router.patch(
  "/:id/status",
  teamController.updateStatus
);

// Promote member

router.patch(
  "/:id/promote",
  teamController.promoteMember
);

export default router;