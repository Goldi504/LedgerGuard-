
import User from "../models/User.js";
import Tenant from "../models/Tenant.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ============================================
// VALIDATION HELPERS
// ============================================

function sanitizeStrings(body, rules) {
  const fields = {};

  for (const [key, maxLength] of Object.entries(rules)) {
    if (body[key] === undefined) continue;

    if (typeof body[key] !== "string") {
      throw createError(`${key} must be a string`);
    }

    const value = body[key].trim();

    if (value.length > maxLength) {
      throw createError(
        `${key} cannot exceed ${maxLength} characters`
      );
    }

    fields[key] = value;
  }

  return fields;
}

function validateUrl(value, fieldName) {
  if (!value) return;

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      throw new Error("Invalid URL");
    }
  } catch {
    throw createError(
      `${fieldName} must be a valid HTTPS URL`
    );
  }
}

// ============================================
// SAFE USER AND ORGANIZATION RESPONSE
// ============================================

function formatProfile(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId,

    phone: user.phone || "",
    jobTitle: user.jobTitle || "",
    avatarUrl: user.avatarUrl || "",

    isEmailVerified: user.isEmailVerified,

    notificationPreferences: {
      invoiceCreated:
        user.notificationPreferences?.invoiceCreated ?? true,

      paymentReceived:
        user.notificationPreferences?.paymentReceived ?? true,

      invoiceOverdue:
        user.notificationPreferences?.invoiceOverdue ?? true,

      reminderSent:
        user.notificationPreferences?.reminderSent ?? true,
    },

    createdAt: user.createdAt,
  };
}

function formatOrganization(tenant) {
  return {
    id: tenant._id,
    name: tenant.name,
    slug: tenant.slug,
    email: tenant.email,
    status: tenant.status,

    phone: tenant.phone || "",
    website: tenant.website || "",
    address: tenant.address || "",
    city: tenant.city || "",
    state: tenant.state || "",
    country: tenant.country || "India",
    postalCode: tenant.postalCode || "",
    gstNumber: tenant.gstNumber || "",
    logoUrl: tenant.logoUrl || "",

    billingSettings: {
      defaultCurrency:
        tenant.billingSettings?.defaultCurrency ?? "INR",

      defaultTaxRate:
        tenant.billingSettings?.defaultTaxRate ?? 18,

      paymentTermsDays:
        tenant.billingSettings?.paymentTermsDays ?? 30,

      invoiceAccentColor:
        tenant.billingSettings?.invoiceAccentColor ?? "#4f46e5",

      invoiceFooter:
        tenant.billingSettings?.invoiceFooter ??
        "Thank you for your business!",

      automaticReminders:
        tenant.billingSettings?.automaticReminders ?? false,
    },

    createdAt: tenant.createdAt,
  };
}

// ============================================
// 1. GET ALL SETTINGS
// ============================================

export async function getSettings(
  tenantId,
  userId
) {
  const [user, tenant] = await Promise.all([
    User.findOne({
      _id: userId,
      tenantId,
      isActive: true,
    }),

    Tenant.findOne({
      _id: tenantId,
      status: "active",
    }),
  ]);

  if (!user || !tenant) {
    throw createError(
      "Account or organization not found",
      404
    );
  }

  return {
    profile: formatProfile(user),
    organization: formatOrganization(tenant),
  };
}

// ============================================
// 2. UPDATE PERSONAL PROFILE
// ============================================

export async function updateProfile(
  tenantId,
  userId,
  body = {}
) {
  const fields = sanitizeStrings(body, {
    name: 150,
    phone: 25,
    jobTitle: 100,
    avatarUrl: 2048,
  });

  if (
    fields.name !== undefined &&
    fields.name.length < 2
  ) {
    throw createError(
      "Name must contain at least 2 characters"
    );
  }

  validateUrl(fields.avatarUrl, "Avatar URL");

  if (!Object.keys(fields).length) {
    throw createError(
      "No valid profile fields provided"
    );
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      tenantId,
      isActive: true,
    },

    {
      $set: fields,
    },

    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw createError("User not found", 404);
  }

  return formatProfile(user);
}

// ============================================
// 3. UPDATE ORGANIZATION
// ============================================

export async function updateOrganization(
  tenantId,
  body = {}
) {
  const fields = sanitizeStrings(body, {
    name: 150,
    phone: 25,
    website: 2048,
    address: 500,
    city: 100,
    state: 100,
    country: 100,
    postalCode: 20,
    gstNumber: 30,
    logoUrl: 2048,
  });

  if (
    fields.name !== undefined &&
    fields.name.length < 2
  ) {
    throw createError(
      "Organization name is required"
    );
  }

  validateUrl(fields.website, "Website");
  validateUrl(fields.logoUrl, "Logo URL");

  if (fields.gstNumber !== undefined) {
    fields.gstNumber =
      fields.gstNumber.toUpperCase();
  }

  if (!Object.keys(fields).length) {
    throw createError(
      "No valid organization fields provided"
    );
  }

  const tenant = await Tenant.findOneAndUpdate(
    {
      _id: tenantId,
      status: "active",
    },

    {
      $set: fields,
    },

    {
      new: true,
      runValidators: true,
    }
  );

  if (!tenant) {
    throw createError(
      "Organization not found",
      404
    );
  }

  return formatOrganization(tenant);
}

// ============================================
// 4. UPDATE BILLING SETTINGS
// ============================================

export async function updateBillingSettings(
  tenantId,
  body = {}
) {
  const update = {};

  if (body.defaultCurrency !== undefined) {
    if (
      !["INR", "USD", "EUR", "GBP", "JPY"].includes(
        body.defaultCurrency
      )
    ) {
      throw createError("Unsupported currency");
    }

    update["billingSettings.defaultCurrency"] =
      body.defaultCurrency;
  }

  if (body.defaultTaxRate !== undefined) {
    const rate = body.defaultTaxRate;

    if (
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate < 0 ||
      rate > 100
    ) {
      throw createError(
        "Tax rate must be between 0 and 100"
      );
    }

    update["billingSettings.defaultTaxRate"] = rate;
  }

  if (body.paymentTermsDays !== undefined) {
    const days = body.paymentTermsDays;

    if (
      !Number.isInteger(days) ||
      days < 0 ||
      days > 365
    ) {
      throw createError(
        "Payment terms must be between 0 and 365 days"
      );
    }

    update["billingSettings.paymentTermsDays"] = days;
  }

  if (body.invoiceAccentColor !== undefined) {
    if (
      typeof body.invoiceAccentColor !== "string" ||
      !/^#[0-9a-fA-F]{6}$/.test(
        body.invoiceAccentColor
      )
    ) {
      throw createError("Invalid invoice color");
    }

    update["billingSettings.invoiceAccentColor"] =
      body.invoiceAccentColor;
  }

  if (body.invoiceFooter !== undefined) {
    if (
      typeof body.invoiceFooter !== "string" ||
      body.invoiceFooter.length > 500
    ) {
      throw createError("Invalid invoice footer");
    }

    update["billingSettings.invoiceFooter"] =
      body.invoiceFooter.trim();
  }

  if (body.automaticReminders !== undefined) {
    if (
      typeof body.automaticReminders !== "boolean"
    ) {
      throw createError(
        "automaticReminders must be a boolean"
      );
    }

    update["billingSettings.automaticReminders"] =
      body.automaticReminders;
  }

  if (!Object.keys(update).length) {
    throw createError(
      "No valid billing settings provided"
    );
  }

  const tenant = await Tenant.findOneAndUpdate(
    {
      _id: tenantId,
      status: "active",
    },

    {
      $set: update,
    },

    {
      new: true,
      runValidators: true,
    }
  );

  if (!tenant) {
    throw createError(
      "Organization not found",
      404
    );
  }

  return formatOrganization(tenant);
}

// ============================================
// 5. UPDATE NOTIFICATION PREFERENCES
// ============================================

export async function updateNotificationPreferences(
  tenantId,
  userId,
  body = {}
) {
  const allowed = [
    "invoiceCreated",
    "paymentReceived",
    "invoiceOverdue",
    "reminderSent",
  ];

  const update = {};

  for (const key of allowed) {
    if (body[key] === undefined) continue;

    if (typeof body[key] !== "boolean") {
      throw createError(
        `${key} must be a boolean`
      );
    }

    update[`notificationPreferences.${key}`] =
      body[key];
  }

  if (!Object.keys(update).length) {
    throw createError(
      "No valid preferences provided"
    );
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      tenantId,
      isActive: true,
    },

    {
      $set: update,
    },

    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw createError("User not found", 404);
  }

  return formatProfile(user);
}
