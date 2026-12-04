
import {
  onboardOrganization,
  verifyOrganizationEmail,
   resendOrganizationVerification,
} from "../services/onboardingService.js";
import mongoose from "mongoose";

import { sendVerificationEmail } from "../services/emailService.js";

// Register organization and send verification email
export const registerOrganization = async (req, res, next) => {
  try {
    const {
      organizationName,
      adminName,
      email,
      password,
    } = req.body;

    const result = await onboardOrganization({
      organizationName,
      adminName,
      email,
      password,
    });

    if (process.env.NODE_ENV !== "production") {
  console.log(
    "[DEV ONLY] Verification URL:",
    `${process.env.API_BASE_URL}/api/v1/onboarding/verify-email?token=${result.verificationToken}&email=${encodeURIComponent(result.admin.email)}`
  );
}

    let emailSent = false;

    try {
      await sendVerificationEmail({
        email: result.admin.email,
        name: result.admin.name,
        token: result.verificationToken,
      });

      emailSent = true;
    } catch (emailError) {
      console.error(
        "[Onboarding] Verification email could not be sent:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Organization created. Please verify your administrator email."
        : "Organization created, but verification email delivery failed. Please contact support.",
      data: {
        tenant: result.tenant,
        admin: result.admin,
        emailSent,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Organization or administrator already exists",
      });
    }

    next(error);
  }
};

// Display email verification page
export const showEmailVerificationPage = (req, res) => {
  const { token, email } = req.query;

  if (!token || !email) {
    return res.status(400).send("Invalid verification link.");
  }

  const safeEmail = String(email)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const safeToken = String(token)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  return res.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>LedgerGuard Email Verification</title>
      </head>
      <body style="font-family: Arial; text-align: center; padding: 50px;">
        <h2>Verify Your Email</h2>
        <p>Confirm your email address: ${safeEmail}</p>

        <form method="POST" action="/api/v1/onboarding/verify-email">
          <input type="hidden" name="token" value="${safeToken}" />
          <button type="submit">
            Verify Email
          </button>
        </form>
      </body>
    </html>
  `);
};

// Verify administrator email
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is required",
      });
    }

    await verifyOrganizationEmail(token);

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};


export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email, tenantId } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof tenantId !== "string" ||
      !mongoose.Types.ObjectId.isValid(tenantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and tenantId are required",
      });
    }

    const result = await resendOrganizationVerification({
      email,
      tenantId,
    });

    if (result) {
      try {
        const emailResult = await sendVerificationEmail({
          email: result.email,
          name: result.name,
          token: result.verificationToken,
        });

        console.log(
          "[Onboarding] Resend verification email sent:",
          emailResult?.id
        );
      } catch (emailError) {
        console.error(
          "[Onboarding] Resend verification email failed:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "If an active, unverified administrator exists for these details, a verification email will be sent.",
    });
  } catch (error) {
    next(error);
  }
};

