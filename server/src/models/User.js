
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // ==========================================
    // BASIC USER INFORMATION
    // ==========================================

    name: {
      type: String,
      required: [true, "User name is required"],
      trim: true,
      maxlength: 150,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },

    // ==========================================
    // ROLE AND ACCOUNT STATUS
    // ==========================================

    role: {
      type: String,
      enum: ["admin", "member"],
      default: "member",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    // ==========================================
    // EMAIL VERIFICATION
    // ==========================================

    emailVerificationTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    emailVerificationExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    // ==========================================
    // TEAM INVITATION
    // ==========================================

    invitationTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    invitationExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    invitedAt: {
      type: Date,
      default: null,
    },

    joinedAt: {
      type: Date,
      default: null,
    },

    // ==========================================
    // PERSONAL PROFILE
    // ==========================================

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 25,
    },

    jobTitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    avatarUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
    },

    // ==========================================
    // NOTIFICATION PREFERENCES
    // ==========================================

    notificationPreferences: {
      invoiceCreated: {
        type: Boolean,
        default: true,
      },

      paymentReceived: {
        type: Boolean,
        default: true,
      },

      invoiceOverdue: {
        type: Boolean,
        default: true,
      },

      reminderSent: {
        type: Boolean,
        default: true,
      },
    },

    // ==========================================
    // FORGOT AND RESET PASSWORD
    // ==========================================

    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    passwordResetExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    passwordResetRequestedAt: {
      type: Date,
      default: null,
    },

    // ==========================================
    // JWT SESSION SECURITY
    // ==========================================

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
  },

  {
    timestamps: true,

    // Prevent sensitive information from
    // accidentally appearing in JSON responses.

    toJSON: {
      transform: function (doc, ret) {
        delete ret.password;

        delete ret.emailVerificationTokenHash;
        delete ret.emailVerificationExpiresAt;

        delete ret.invitationTokenHash;
        delete ret.invitationExpiresAt;

        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        delete ret.passwordResetRequestedAt;

        delete ret.tokenVersion;
        delete ret.__v;

        return ret;
      },
    },
  }
);

// ============================================
// DATABASE INDEXES
// ============================================

// Same email can belong to different tenants,
// but cannot be registered twice in one tenant.

userSchema.index(
  {
    email: 1,
    tenantId: 1,
  },
  {
    unique: true,
  }
);

// Team management queries.

userSchema.index({
  tenantId: 1,
  role: 1,
  isActive: 1,
});

// Email verification token lookup.

userSchema.index(
  {
    emailVerificationTokenHash: 1,
  },
  {
    partialFilterExpression: {
      emailVerificationTokenHash: {
        $type: "string",
      },
    },
  }
);

// Team invitation token lookup.

userSchema.index(
  {
    invitationTokenHash: 1,
  },
  {
    partialFilterExpression: {
      invitationTokenHash: {
        $type: "string",
      },
    },
  }
);

// Password reset token lookup.

userSchema.index(
  {
    passwordResetTokenHash: 1,
  },
  {
    partialFilterExpression: {
      passwordResetTokenHash: {
        $type: "string",
      },
    },
  }
);

// ============================================
// CREATE MODEL
// ============================================

const User = mongoose.model(
  "User",
  userSchema
);

export default User;
