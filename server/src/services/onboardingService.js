
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import Tenant from "../models/Tenant.js";
import User from "../models/User.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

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

export const onboardOrganization = async ({
  organizationName,
  adminName,
  email,
  password,
}) => {
  // Validate registration fields.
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

  // Hash the password before opening the transaction.
  const hashedPassword = await bcrypt.hash(password, 12);

  // Generate a cryptographically secure verification token.
  const verificationToken = crypto.randomBytes(32).toString("hex");

  // Store only the SHA-256 hash in MongoDB.
  const verificationTokenHash = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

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
        const tenant = new Tenant({
          name: organizationName.trim(),
          slug: tenantSlug,
          email: normalizedEmail,
          status: "active",
        });

        await tenant.save({ session });

        const user = new User({
          name: adminName.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          tenantId: tenant._id,
          role: "admin",
          isActive: true,

          // First administrator must verify their email.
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

      // Internal value: controller uses it to send the email.
      // Never send this token in the API response.
      verificationToken,
    };
  } finally {
    await session.endSession();
  }
};



export const verifyOrganizationEmail = async (token) => {
  if (!token || typeof token !== "string") {
    throw createError("Invalid verification token", 400);
  }

  // Generate hash of the received token.
  const verificationTokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Atomically verify and consume the token.
  const verifiedUser = await User.findOneAndUpdate(
    {
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: { $gt: new Date() },
      isEmailVerified: false,
      isActive: true,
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
  );

  if (!verifiedUser) {
    throw createError(
      "Verification link is invalid, expired or already used",
      400
    );
  }

  return {
    success: true,
    message: "Email verified successfully",
  };
};


export const resendOrganizationVerification = async ({ email, tenantId }) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof tenantId !== "string" ||
    !mongoose.Types.ObjectId.isValid(tenantId)
  ) {
    throw createError("Valid email and tenantId are required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  const tenant = await Tenant.findOne({
    _id: tenantId,
    status: "active",
  }).select("_id");

  if (!tenant) {
    return null;
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const verificationTokenHash = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const verificationExpiresAt = new Date(
    Date.now() + 30 * 60 * 1000
  );

  const user = await User.findOneAndUpdate(
    {
      email: normalizedEmail,
      tenantId: tenant._id,
      role: "admin",
      isActive: true,
      isEmailVerified: false,
    },
    {
      $set: {
        emailVerificationTokenHash: verificationTokenHash,
        emailVerificationExpiresAt: verificationExpiresAt,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("name email");

  if (!user) {
    return null;
  }

  return {
    name: user.name,
    email: user.email,
    verificationToken,
  };
};
