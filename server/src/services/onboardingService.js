
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import Tenant from "../models/Tenant.js";
import User from "../models/User.js";

// Custom error handler
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Generate unique tenant slug
const generateTenantSlug = (organizationName) => {
  const baseSlug = organizationName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45);

  const uniqueSuffix = crypto.randomBytes(3).toString("hex");

  return `${baseSlug || "organization"}-${uniqueSuffix}`;
};

// Register organization and first administrator
export const onboardOrganization = async ({
  organizationName,
  adminName,
  email,
  password,
}) => {
  // Validate registration fields
  if (
    !organizationName?.trim() ||
    !adminName?.trim() ||
    !email?.trim() ||
    !password
  ) {
    throw createError("All registration fields are required", 400);
  }

  if (organizationName.trim().length < 2) {
    throw createError(
      "Organization name must contain at least 2 characters",
      400
    );
  }

  if (adminName.trim().length < 2) {
    throw createError(
      "Administrator name must contain at least 2 characters",
      400
    );
  }

  if (password.length < 8) {
    throw createError(
      "Password must contain at least 8 characters",
      400
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    throw createError("Please provide a valid email address", 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Generate secure verification token
  const verificationToken = crypto.randomBytes(32).toString("hex");

  // Store only token hash in MongoDB
  const verificationTokenHash = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  // Verification token expires after 30 minutes
  const verificationExpiresAt = new Date(
    Date.now() + 30 * 60 * 1000
  );

  const tenantSlug = generateTenantSlug(organizationName);

  const session = await mongoose.startSession();

  let createdTenant;
  let createdUser;

  try {
    await session.withTransaction(
      async () => {
        // Create tenant
        const tenant = new Tenant({
          name: organizationName.trim(),
          slug: tenantSlug,
          email: normalizedEmail,
          status: "active",
        });

        await tenant.save({ session });

        // Create first administrator
        const user = new User({
          name: adminName.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          tenantId: tenant._id,
          role: "admin",
          isActive: true,

          // Email verification fields
          isEmailVerified: false,
          emailVerificationTokenHash: verificationTokenHash,
          emailVerificationExpiresAt: verificationExpiresAt,
        });

        await user.save({ session });

        createdTenant = tenant;
        createdUser = user;
      },
      {
        readPreference: "primary",
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
      }
    );

    return {
      tenant: {
        id: createdTenant._id,
        name: createdTenant.name,
        slug: createdTenant.slug,
        email: createdTenant.email,
        status: createdTenant.status,
      },

      admin: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        tenantId: createdUser.tenantId,
        role: createdUser.role,
        isEmailVerified: createdUser.isEmailVerified,
      },

      // Used internally by controller to send verification email
      // Never expose this token in the API response
      verificationToken,
    };
  } finally {
    await session.endSession();
  }
};

// Verify administrator email
export const verifyOrganizationEmail = async (token) => {
  // Validate token
  if (!token || typeof token !== "string") {
    throw createError("Verification token is required", 400);
  }

  // Generate SHA-256 hash of received token
  const verificationTokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Find user and verify token, expiry, and current status
  const verifiedUser = await User.findOneAndUpdate(
    {
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: { $gt: new Date() },
      isEmailVerified: false,
    },
    {
      $set: {
        isEmailVerified: true,
      },
      $unset: {
        emailVerificationTokenHash: 1,
        emailVerificationExpiresAt: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("_id name email tenantId role isEmailVerified");

  // Invalid, expired, or already-used token
  if (!verifiedUser) {
    throw createError(
      "Verification link is invalid, expired, or already used",
      400
    );
  }

  // Return verified administrator details
  return {
    id: verifiedUser._id,
    name: verifiedUser.name,
    email: verifiedUser.email,
    tenantId: verifiedUser.tenantId,
    role: verifiedUser.role,
    isEmailVerified: verifiedUser.isEmailVerified,
  };
};
