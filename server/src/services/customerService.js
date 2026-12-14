
import mongoose from "mongoose";

import Customer from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";

// ============================================
// ERROR HELPER
// ============================================

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ============================================
// VALIDATE MONGODB ID
// ============================================

const validateId = (id) => {
  if (
    !id ||
    !mongoose.isValidObjectId(id)
  ) {
    throw createError("Invalid customer ID", 400);
  }
};

// ============================================
// ALLOWED CUSTOMER FIELDS
// ============================================

const allowedFields = [
  "name",
  "email",
  "phone",
  "company",
  "customerType",
  "address",
  "city",
  "state",
  "country",
  "postalCode",
  "gstNumber",
  "notes",
];

// ============================================
// VALIDATE CUSTOMER DATA
// ============================================

const sanitizeCustomer = (body = {}) => {
  const result = {};

  for (const field of allowedFields) {
    if (body[field] === undefined) {
      continue;
    }

    if (typeof body[field] !== "string") {
      throw createError(
        `${field} must be a string`,
        400
      );
    }

    result[field] = body[field].trim();
  }

  // Validate customer name

  if (
    result.name !== undefined &&
    result.name.length < 2
  ) {
    throw createError(
      "Customer name must contain at least 2 characters",
      400
    );
  }

  // Validate email

  if (result.email !== undefined) {
    result.email = result.email.toLowerCase();

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      result.email &&
      !emailRegex.test(result.email)
    ) {
      throw createError(
        "Invalid customer email address",
        400
      );
    }
  }

  // Validate customer type

  if (
    result.customerType !== undefined &&
    !["individual", "business"].includes(
      result.customerType
    )
  ) {
    throw createError(
      "Invalid customer type",
      400
    );
  }

  // Convert GST number to uppercase

  if (result.gstNumber !== undefined) {
    result.gstNumber =
      result.gstNumber.toUpperCase();
  }

  return result;
};

// ============================================
// 1. CREATE CUSTOMER
// ============================================

export async function createCustomer(
  tenantId,
  body,
  createdBy
) {
  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  const fields = sanitizeCustomer(body);

  if (!fields.name) {
    throw createError(
      "Customer name is required",
      400
    );
  }

  const customer = await Customer.create({
    ...fields,

    tenantId,

    createdBy,

    status: "active",
  });

  return customer;
}

// ============================================
// 2. GET ALL CUSTOMERS
// ============================================

export async function getCustomers(
  tenantId,
  {
    search = "",
    status = "",
    page = 1,
    limit = 12,
  } = {}
) {
  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  // Convert pagination values

  page = Number(page);
  limit = Number(limit);

  // Validate pagination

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

  // Tenant-specific query

  const query = {
    tenantId,
  };

  // Filter customer status

  if (status) {
    if (
      !["active", "inactive"].includes(status)
    ) {
      throw createError(
        "Invalid customer status",
        400
      );
    }

    query.status = status;
  }

  // Validate search input

  if (typeof search !== "string") {
    throw createError(
      "Invalid search value",
      400
    );
  }

  // Search customer name, email, phone or company

  if (search.trim()) {
    const escapedSearch = search
      .trim()
      .slice(0, 100)
      .replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

    const regex = new RegExp(
      escapedSearch,
      "i"
    );

    query.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
      { company: regex },
    ];
  }

  const skip = (page - 1) * limit;

  // Execute database queries in parallel

  const [
    customers,
    total,
    activeCount,
    inactiveCount,
  ] = await Promise.all([

    Customer.find(query)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Customer.countDocuments(query),

    Customer.countDocuments({
      tenantId,
      status: "active",
    }),

    Customer.countDocuments({
      tenantId,
      status: "inactive",
    }),

  ]);

  return {
    customers,

    statistics: {
      total: activeCount + inactiveCount,

      active: activeCount,

      inactive: inactiveCount,
    },

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(
        total / limit
      ),
    },
  };
}

// ============================================
// 3. GET CUSTOMER BY ID
// ============================================

export async function getCustomerById(
  tenantId,
  customerId
) {
  validateId(customerId);

  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  // Find customer in current organization

  const customer = await Customer.findOne({
    _id: customerId,

    tenantId,
  }).lean();

  if (!customer) {
    throw createError(
      "Customer not found",
      404
    );
  }

  // Calculate currency-wise financial balances

  const balances = await Invoice.aggregate([

    // Match customer and organization

    {
      $match: {
        tenantId:
          new mongoose.Types.ObjectId(
            tenantId
          ),

        customerId:
          new mongoose.Types.ObjectId(
            customerId
          ),
      },
    },

    // Group invoices according to currency

    {
      $group: {
        _id: "$currency",

        invoiceCount: {
          $sum: 1,
        },

        // Total billed amount

        totalBilled: {
          $sum: {
            $cond: [
              {
                $in: [
                  "$status",
                  [
                    "pending",
                    "paid",
                    "overdue",
                  ],
                ],
              },

              "$total",

              0,
            ],
          },
        },

        // Total paid amount

        totalPaid: {
          $sum: {
            $cond: [
              {
                $eq: [
                  "$status",
                  "paid",
                ],
              },

              "$total",

              0,
            ],
          },
        },

        // Outstanding amount

        outstanding: {
          $sum: {
            $cond: [
              {
                $in: [
                  "$status",
                  [
                    "pending",
                    "overdue",
                  ],
                ],
              },

              "$total",

              0,
            ],
          },
        },
      },
    },

    // Format aggregation response

    {
      $project: {
        _id: 0,

        currency: "$_id",

        invoiceCount: 1,

        totalBilled: 1,

        totalPaid: 1,

        outstanding: 1,
      },
    },

    {
      $sort: {
        currency: 1,
      },
    },

  ]);

  return {
    customer,

    balances,
  };
}

// ============================================
// 4. UPDATE CUSTOMER
// ============================================

export async function updateCustomer(
  tenantId,
  customerId,
  body
) {
  validateId(customerId);

  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  const fields = sanitizeCustomer(body);

  if (Object.keys(fields).length === 0) {
    throw createError(
      "No valid fields provided for update",
      400
    );
  }

  const customer =
    await Customer.findOneAndUpdate(

      {
        _id: customerId,

        tenantId,
      },

      {
        $set: fields,
      },

      {
        new: true,

        runValidators: true,
      }

    );

  if (!customer) {
    throw createError(
      "Customer not found",
      404
    );
  }

  return customer;
}

// ============================================
// 5. UPDATE CUSTOMER STATUS
// ============================================

export async function updateCustomerStatus(
  tenantId,
  customerId,
  status
) {
  validateId(customerId);

  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  if (
    !["active", "inactive"].includes(status)
  ) {
    throw createError(
      "Invalid customer status",
      400
    );
  }

  const customer =
    await Customer.findOneAndUpdate(

      {
        _id: customerId,

        tenantId,
      },

      {
        $set: {
          status,
        },
      },

      {
        new: true,

        runValidators: true,
      }

    );

  if (!customer) {
    throw createError(
      "Customer not found",
      404
    );
  }

  return customer;
}

// ============================================
// 6. IMPORT EXISTING CUSTOMERS FROM INVOICES
// ============================================

export async function importExistingCustomers(
  tenantId,
  createdBy
) {
  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  const tenantObjectId =
    new mongoose.Types.ObjectId(
      tenantId
    );

  // Retrieve unique customers from invoices

  const records = await Invoice.aggregate([

    {
      $match: {
        tenantId: tenantObjectId,

        customerId: {
          $type: "objectId",
        },
      },
    },

    // Use latest customer information

    {
      $sort: {
        createdAt: -1,
        _id: -1,
      },
    },

    // Remove duplicate customer IDs

    {
      $group: {
        _id: "$customerId",

        name: {
          $first: "$customerName",
        },

        email: {
          $first: "$customerEmail",
        },
      },
    },

  ]);

  let imported = 0;

  let skipped = 0;

  const conflicts = [];

  // Import each unique customer

  for (const record of records) {
    try {
      const customerName =
        String(record.name || "")
          .trim()
          .slice(0, 150) ||
        "Imported customer";

      const customerEmail =
        String(record.email || "")
          .trim()
          .toLowerCase()
          .slice(0, 254);

      const result =
        await Customer.updateOne(

          {
            _id: record._id,

            tenantId: tenantObjectId,
          },

          {
            $setOnInsert: {
              name: customerName,

              email: customerEmail,

              phone: "",

              company: "",

              customerType: "individual",

              status: "active",

              country: "India",

              createdBy,
            },
          },

          {
            upsert: true,

            setDefaultsOnInsert: true,

            runValidators: true,
          }

        );

      if (result.upsertedCount > 0) {
        imported++;
      } else {
        skipped++;
      }

    } catch (error) {

      // Prevent cross-tenant customer ID conflicts

      if (error.code === 11000) {

        conflicts.push(
          record._id.toString()
        );

      } else {

        throw error;

      }

    }
  }

  return {
    imported,

    skipped,

    conflicts,
  };
}
