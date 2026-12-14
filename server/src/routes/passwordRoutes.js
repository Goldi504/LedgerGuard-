import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  authenticate,
} from "../middleware/authMiddleware.js";

import {
  extractTenantContext,
} from "../middleware/tenantContext.js";

import * as controller
  from "../controllers/passwordController.js";

const router = Router();

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many password requests. Try again later.",
  },
});

// Public endpoints

router.post(
  "/forgot",
  passwordLimiter,
  controller.forgotPassword
);

router.post(
  "/reset",
  passwordLimiter,
  controller.resetPassword
);

// Authenticated endpoint

router.patch(
  "/change",
  authenticate,
  extractTenantContext,
  passwordLimiter,
  controller.changePassword
);

export default router;