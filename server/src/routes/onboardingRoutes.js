
import express from "express";

import {
  registerOrganization,
  showEmailVerificationPage,
  verifyEmail,
  resendVerificationEmail,
} from "../controllers/onboardingController.js";

import { registrationRateLimiter } from "../middleware/registrationRateLimiter.js";

const router = express.Router();

router.post(
  "/register",
  registrationRateLimiter,
  registerOrganization
);

router.post(
  "/resend-verification",
  registrationRateLimiter,
  resendVerificationEmail
);

router.get("/verify-email", showEmailVerificationPage);

router.post("/verify-email", verifyEmail);

export default router;
