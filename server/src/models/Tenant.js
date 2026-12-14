
import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    // ========================================
    // EXISTING ORGANIZATION FIELDS
    // ========================================

    name: {
      type: String,
      required: [true, "Tenant name is required"],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: [true, "Tenant slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Tenant email is required"],
      lowercase: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },

    databaseName: {
      type: String,
      trim: true,
    },

    publicKey: {
      type: String,
      default: null,
    },

    // ========================================
    // ORGANIZATION PROFILE
    // ========================================

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 25,
    },

    website: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
    },

    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },

    state: {
      type: String,
      trim: true,
      default: "",
    },

    country: {
      type: String,
      trim: true,
      default: "India",
    },

    postalCode: {
      type: String,
      trim: true,
      default: "",
    },

    gstNumber: {
      type: String,
      uppercase: true,
      trim: true,
      default: "",
    },

    logoUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
    },

    // ========================================
    // BILLING PREFERENCES
    // ========================================

    billingSettings: {
      defaultCurrency: {
        type: String,
        enum: [
          "INR",
          "USD",
          "EUR",
          "GBP",
          "JPY",
        ],
        default: "INR",
      },

      defaultTaxRate: {
        type: Number,
        min: 0,
        max: 100,
        default: 18,
      },

      paymentTermsDays: {
        type: Number,
        min: 0,
        max: 365,
        default: 30,
      },

      invoiceAccentColor: {
        type: String,
        default: "#4f46e5",
        match: /^#[0-9a-fA-F]{6}$/,
      },

      invoiceFooter: {
        type: String,
        default: "Thank you for your business!",
        maxlength: 500,
      },

      automaticReminders: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Tenant = mongoose.model(
  "Tenant",
  tenantSchema
);

export default Tenant;
