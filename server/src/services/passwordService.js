
import bcrypt from "bcryptjs";
import crypto from "crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import Tenant from "../models/Tenant.js";

import {
  sendPasswordResetEmail,
} from "./emailService.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const hashToken = (token) =>
  crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

function validatePassword(password) {
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw createError(
      "Password must contain at least 8 characters and no more than 72 UTF-8 bytes"
    );
  }
}

// ============================================
// 1. CHANGE PASSWORD
// ============================================

export async function changePassword(
  tenantId,
  userId,
  body = {}
) {
  const {
    currentPassword,
    newPassword,
  } = body;

  validatePassword(newPassword);

  if (
    typeof currentPassword !== "string" ||
    !currentPassword ||
    Buffer.byteLength(currentPassword, "utf8") > 72
  ) {
    throw createError(
      "Current password is required"
    );
  }

  const user = await User.findOne({
    _id: userId,
    tenantId,
    isActive: true,
  }).select("+password");

  if (!user) {
    throw createError("Account not found", 404);
  }

  const matches = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!matches) {
    throw createError(
      "Current password is incorrect"
    );
  }

  if (
    await bcrypt.compare(
      newPassword,
      user.password
    )
  ) {
    throw createError(
      "New password must be different"
    );
  }

  const password = await bcrypt.hash(
    newPassword,
    12
  );

  const result = await User.updateOne(
    {
      _id: userId,
      tenantId,
      isActive: true,
      password: user.password,
    },

    {
      $set: {
        password,
      },

      $inc: {
        tokenVersion: 1,
      },

      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
      },
    }
  );

  if (!result.modifiedCount) {
    throw createError(
      "Account changed. Please sign in again.",
      409
    );
  }

  return {
    message:
      "Password changed. Please sign in again.",
  };
}

// ============================================
// 2. FORGOT PASSWORD
// ============================================

export async function forgotPassword(body = {}) {
  const { email, tenantId } = body;

  const response = {
    message:
      "If the account exists, a password reset link will be sent.",
  };

  if (
    typeof email !== "string" ||
    typeof tenantId !== "string" ||
    email.length > 254 ||
    !mongoose.isValidObjectId(tenantId)
  ) {
    return response;
  }

  const normalizedEmail =
    email.trim().toLowerCase();

  const tenant = await Tenant.findOne({
    _id: tenantId,
    status: "active",
  }).select("_id");

  if (!tenant) return response;

  const token = crypto
    .randomBytes(32)
    .toString("hex");

  const now = new Date();

  // Allow one reset request per account per minute.

  const user = await User.findOneAndUpdate(
    {
      tenantId,
      email: normalizedEmail,
      isActive: true,
      isEmailVerified: true,

      $or: [
        {
          passwordResetRequestedAt: null,
        },

        {
          passwordResetRequestedAt: {
            $lte: new Date(
              now.getTime() - 60000
            ),
          },
        },
      ],
    },

    {
      $set: {
        passwordResetTokenHash:
          hashToken(token),

        passwordResetExpiresAt:
          new Date(
            now.getTime() + 30 * 60 * 1000
          ),

        passwordResetRequestedAt: now,
      },
    },

    {
      new: true,
    }
  );

  if (!user) return response;

  try {
    await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      token,
    });
  } catch {
    console.error(
      "[Password Reset] Email delivery failed"
    );
  }

  return response;
}

// ============================================
// 3. RESET PASSWORD
// ============================================

export async function resetPassword(body = {}) {
  const { token, password } = body;

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw createError(
      "Invalid password reset link"
    );
  }

  validatePassword(password);

  const tokenHash = hashToken(token);

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,

    passwordResetExpiresAt: {
      $gt: new Date(),
    },

    isActive: true,

    isEmailVerified: true,
  });

  if (!user) {
    throw createError(
      "Reset link is invalid or expired"
    );
  }

  const tenant = await Tenant.findOne({
    _id: user.tenantId,
    status: "active",
  }).select("_id");

  if (!tenant) {
    throw createError(
      "Account unavailable"
    );
  }

  const hashedPassword = await bcrypt.hash(
    password,
    12
  );

  // Atomically consume the reset token.

  const result = await User.updateOne(
    {
      _id: user._id,
      tenantId: user.tenantId,
      isActive: true,
      isEmailVerified: true,

      passwordResetTokenHash: tokenHash,

      passwordResetExpiresAt: {
        $gt: new Date(),
      },
    },

    {
      $set: {
        password: hashedPassword,
      },

      $inc: {
        tokenVersion: 1,
      },

      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
      },
    }
  );

  if (!result.modifiedCount) {
    throw createError(
      "Reset link is invalid or already used"
    );
  }

  return {
    message:
      "Password reset successfully. Please sign in.",
  };
}
