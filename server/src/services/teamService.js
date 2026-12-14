
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import User from "../models/User.js";
import Tenant from "../models/Tenant.js";

import {
  sendTeamInvitationEmail,
} from "./emailService.js";

// ============================================
// HELPERS
// ============================================

const createError = (message, statusCode) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

const validateId = (id) => {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw createError("Invalid identifier", 400);
  }
};

const hashToken = (token) =>
  crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

const generateInvitation = () => {
  const token = crypto
    .randomBytes(32)
    .toString("hex");

  return {
    token,

    tokenHash: hashToken(token),

    expiresAt: new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ),
  };
};

const formatUser = (user) => ({
  _id: user._id,

  name: user.name,

  email: user.email,

  role: user.role,

  tenantId: user.tenantId,

  isActive: user.isActive,

  isEmailVerified: user.isEmailVerified,

  invitedAt: user.invitedAt,

  joinedAt: user.joinedAt,

  createdAt: user.createdAt,
});

// ============================================
// 1. GET TEAM MEMBERS
// ============================================

export async function getTeamMembers(
  tenantId,
  filters = {}
) {
  validateId(tenantId);

  const page = Number(filters.page ?? 1);

  const limit = Number(filters.limit ?? 20);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 100000 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw createError(
      "Invalid pagination parameters",
      400
    );
  }

  const query = { tenantId };

  if (filters.role) {
    if (!["admin", "member"].includes(filters.role)) {
      throw createError("Invalid role", 400);
    }

    query.role = filters.role;
  }

  if (filters.status === "active") {
    query.isActive = true;
  } else if (filters.status === "inactive") {
    query.isActive = false;
  } else if (filters.status === "invited") {
    query.isActive = true;
    query.isEmailVerified = false;
  } else if (filters.status) {
    throw createError("Invalid status", 400);
  }

  const search = filters.search ?? "";

  if (typeof search !== "string") {
    throw createError("Invalid search", 400);
  }

  if (search.trim()) {
    const escaped = search
      .trim()
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    query.$or = [
      { name: new RegExp(escaped, "i") },

      { email: new RegExp(escaped, "i") },
    ];
  }

  const [
    users,
    total,
    totalMembers,
    administrators,
    activeUsers,
    inactiveUsers,
  ] = await Promise.all([
    User.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    User.countDocuments(query),

    User.countDocuments({ tenantId }),

    User.countDocuments({
      tenantId,
      role: "admin",
    }),

    User.countDocuments({
      tenantId,
      isActive: true,
    }),

    User.countDocuments({
      tenantId,
      isActive: false,
    }),
  ]);

  return {
    members: users.map(formatUser),

    statistics: {
      total: totalMembers,

      administrators,

      active: activeUsers,

      inactive: inactiveUsers,
    },

    pagination: {
      total,
      page,
      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
}

// ============================================
// 2. INVITE TEAM MEMBER
// ============================================

export async function inviteTeamMember(
  tenantId,
  body,
  actorId
) {
  validateId(tenantId);
  validateId(actorId);

  const { name, email } = body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 150
  ) {
    throw createError(
      "Valid name and email are required",
      400
    );
  }

  const normalizedEmail =
    email.trim().toLowerCase();

  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    !emailRegex.test(normalizedEmail) ||
    normalizedEmail.length > 254
  ) {
    throw createError(
      "Invalid email address",
      400
    );
  }

  const tenant = await Tenant.findOne({
    _id: tenantId,
    status: "active",
  });

  if (!tenant) {
    throw createError(
      "Organization unavailable",
      404
    );
  }

  const existingUser = await User.findOne({
    tenantId,
    email: normalizedEmail,
  });

  if (existingUser) {
    throw createError(
      "This email already belongs to the workspace",
      409
    );
  }

  const invitation = generateInvitation();

  // The initial password is random and unknown
  // to both the admin and invited user.

  const temporaryPassword = crypto
    .randomBytes(32)
    .toString("hex");

  const password = await bcrypt.hash(
    temporaryPassword,
    12
  );

  let user;

  try {
    user = await User.create({
      name: name.trim(),

      email: normalizedEmail,

      tenantId,

      password,

      role: "member",

      isActive: true,

      isEmailVerified: false,

      invitationTokenHash:
        invitation.tokenHash,

      invitationExpiresAt:
        invitation.expiresAt,

      invitedBy: actorId,

      invitedAt: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createError(
        "User already exists",
        409
      );
    }

    throw error;
  }

  let emailSent = false;

  try {
    await sendTeamInvitationEmail({
      email: user.email,

      name: user.name,

      organizationName: tenant.name,

      token: invitation.token,
    });

    emailSent = true;
  } catch (error) {
    console.error(
      "[Team] Email delivery failed:",
      error.message
    );
  }

  return {
    member: formatUser(user),
    emailSent,
  };
}

// ============================================
// 3. ACCEPT INVITATION
// ============================================

export async function acceptInvitation(
  token,
  password
) {
  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw createError(
      "Invalid invitation token",
      400
    );
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw createError(
      "Password must contain at least 8 characters and no more than 72 UTF-8 bytes",
      400
    );
  }

  const query = {
    invitationTokenHash: hashToken(token),

    invitationExpiresAt: {
      $gt: new Date(),
    },

    role: "member",

    isActive: true,

    isEmailVerified: false,
  };

  const invitedUser = await User.findOne(query);

  if (!invitedUser) {
    throw createError(
      "Invitation is invalid, expired or already used",
      400
    );
  }

  const tenant = await Tenant.findOne({
    _id: invitedUser.tenantId,
    status: "active",
  });

  if (!tenant) {
    throw createError(
      "Workspace unavailable",
      403
    );
  }

  const hashedPassword = await bcrypt.hash(
    password,
    12
  );

  // Atomically consume the invitation token.

  const user = await User.findOneAndUpdate(
    {
      ...query,

      _id: invitedUser._id,

      tenantId: tenant._id,

      invitationExpiresAt: {
        $gt: new Date(),
      },
    },

    {
      $set: {
        password: hashedPassword,

        isEmailVerified: true,

        joinedAt: new Date(),
      },

      $unset: {
        invitationTokenHash: 1,

        invitationExpiresAt: 1,

        emailVerificationTokenHash: 1,

        emailVerificationExpiresAt: 1,
      },
    },

    {
      new: true,

      runValidators: true,
    }
  );

  if (!user) {
    throw createError(
      "Invitation is no longer valid",
      400
    );
  }

  return {
    email: user.email,

    tenantId: user.tenantId,

    organizationName: tenant.name,
  };
}

// ============================================
// 4. RESEND INVITATION
// ============================================

export async function resendInvitation(
  tenantId,
  userId
) {
  validateId(tenantId);
  validateId(userId);

  const tenant = await Tenant.findOne({
    _id: tenantId,
    status: "active",
  });

  if (!tenant) {
    throw createError(
      "Workspace unavailable",
      404
    );
  }

  const invitation = generateInvitation();

  const user = await User.findOneAndUpdate(
    {
      _id: userId,

      tenantId,

      role: "member",

      isActive: true,

      isEmailVerified: false,

      $or: [
        { invitedAt: null },

        {
          invitedAt: {
            $lte: new Date(
              Date.now() - 60 * 1000
            ),
          },
        },
      ],
    },

    {
      $set: {
        invitationTokenHash:
          invitation.tokenHash,

        invitationExpiresAt:
          invitation.expiresAt,

        invitedAt: new Date(),
      },
    },

    {
      new: true,
    }
  );

  if (!user) {
    throw createError(
      "Invitation unavailable. Check member status or retry after one minute.",
      400
    );
  }

  try {
    await sendTeamInvitationEmail({
      email: user.email,

      name: user.name,

      organizationName: tenant.name,

      token: invitation.token,
    });
  } catch (error) {
    throw createError(
      "Email delivery failed. Retry after one minute.",
      502
    );
  }

  return {
    success: true,
    message: "Invitation email sent",
  };
}

// ============================================
// 5. ENABLE OR DISABLE MEMBER
// ============================================

export async function updateMemberStatus(
  tenantId,
  userId,
  actorId,
  isActive
) {
  validateId(tenantId);
  validateId(userId);
  validateId(actorId);

  if (String(userId) === String(actorId)) {
    throw createError(
      "You cannot disable your own account",
      400
    );
  }

  if (typeof isActive !== "boolean") {
    throw createError(
      "isActive must be a boolean",
      400
    );
  }

  const update = {
    $set: { isActive },
  };

  if (!isActive) {
    update.$unset = {
      invitationTokenHash: 1,
      invitationExpiresAt: 1,
    };
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,

      tenantId,

      role: "member",
    },

    update,

    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw createError(
      "Member not found or account is protected",
      404
    );
  }

  return formatUser(user);
}

// ============================================
// 6. PROMOTE VERIFIED MEMBER
// ============================================

export async function promoteMember(
  tenantId,
  userId,
  actorId
) {
  validateId(tenantId);
  validateId(userId);
  validateId(actorId);

  if (String(userId) === String(actorId)) {
    throw createError(
      "Cannot modify your own role",
      400
    );
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,

      tenantId,

      role: "member",

      isActive: true,

      isEmailVerified: true,
    },

    {
      $set: {
        role: "admin",
      },
    },

    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw createError(
      "Only active, verified members can be promoted",
      400
    );
  }

  return formatUser(user);
}
