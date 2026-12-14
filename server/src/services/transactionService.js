import mongoose from "mongoose";

import { LedgerEntry } from "../models/LedgerEntry.js";

// ============================================
// CONSTANTS
// ============================================

const TRANSACTION_TYPES = [
  "INVOICE_CREATED",
  "PAYMENT_RECEIVED",
  "REFUND_ISSUED",
  "PAYMENT_REVERSED",
];

const TRANSACTION_STATUSES = [
  "pending",
  "completed",
  "failed",
  "reversed",
];

// ============================================
// ERROR HELPER
// ============================================

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ============================================
// ESCAPE SEARCH TEXT
// ============================================

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ============================================
// VALIDATE DATE
// ============================================

const parseDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw createError("Invalid date format", 400);
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw createError("Invalid date", 400);
  }

  return date;
};

// ============================================
// BUILD TRANSACTION FILTER
// ============================================

const buildQuery = (tenantId, filters = {}) => {
  if (
    !tenantId ||
    !mongoose.isValidObjectId(tenantId)
  ) {
    throw createError("Invalid tenant ID", 400);
  }

  const {
    search = "",
    type = "",
    status = "",
    currency = "",
    startDate = "",
    endDate = "",
  } = filters;

  const query = {
    tenantId: new mongoose.Types.ObjectId(
      tenantId
    ),
  };

  // Filter transaction type

  if (type) {
    if (!TRANSACTION_TYPES.includes(type)) {
      throw createError(
        "Invalid transaction type",
        400
      );
    }

    query.type = type;
  }

  // Filter transaction status

  if (status) {
    if (!TRANSACTION_STATUSES.includes(status)) {
      throw createError(
        "Invalid transaction status",
        400
      );
    }

    query.status = status;
  }

  // Filter currency

  if (currency) {
    if (
      typeof currency !== "string" ||
      !/^[A-Za-z]{3}$/.test(currency)
    ) {
      throw createError(
        "Invalid currency",
        400
      );
    }

    query.currency = currency.toUpperCase();
  }

  // Search transaction or invoice ID

  if (typeof search !== "string") {
    throw createError(
      "Invalid search value",
      400
    );
  }

  const searchValue = search.trim().slice(0, 100);

  if (searchValue) {
    query.$or = [
      {
        transactionId: {
          $regex: escapeRegex(searchValue),
          $options: "i",
        },
      },
    ];

    if (/^[a-fA-F0-9]{24}$/.test(searchValue)) {
      query.$or.push({
        invoiceId: new mongoose.Types.ObjectId(
          searchValue
        ),
      });
    }
  }

  // Date range filtering (UTC)

  if (startDate || endDate) {
    query.createdAt = {};

    if (startDate) {
      query.createdAt.$gte =
        parseDate(startDate);
    }

    if (endDate) {
      const end = parseDate(endDate);

      end.setUTCDate(end.getUTCDate() + 1);

      query.createdAt.$lt = end;
    }

    if (
      startDate &&
      endDate &&
      parseDate(startDate) > parseDate(endDate)
    ) {
      throw createError(
        "Start date cannot be after end date",
        400
      );
    }
  }

  return query;
};

// ============================================
// GET TRANSACTIONS
// ============================================

export async function getTransactions(
  tenantId,
  filters = {}
) {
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

  const query = buildQuery(
    tenantId,
    filters
  );

  const skip = (page - 1) * limit;

  const [transactions, total] =
    await Promise.all([
      LedgerEntry.find(query)
        .select("-idempotencyKey -metadata")
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      LedgerEntry.countDocuments(query),
    ]);

  return {
    transactions,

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
// GET TRANSACTION DETAILS
// ============================================

export async function getTransactionById(
  tenantId,
  id
) {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(
      "Invalid transaction ID",
      400
    );
  }

  const transaction =
    await LedgerEntry.findOne({
      _id: id,
      tenantId,
    })
      .select("-idempotencyKey -metadata")
      .lean();

  if (!transaction) {
    throw createError(
      "Transaction not found",
      404
    );
  }

  return transaction;
}

// ============================================
// GET TRANSACTION SUMMARY
// ============================================

export async function getTransactionSummary(
  tenantId,
  filters = {}
) {
  const query = buildQuery(
    tenantId,
    filters
  );

  const summary = await LedgerEntry.aggregate([
    {
      $match: query,
    },

    {
      $group: {
        _id: "$currency",

        totalTransactions: {
          $sum: 1,
        },

        invoiceCreatedAmount: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $eq: [
                      "$type",
                      "INVOICE_CREATED",
                    ],
                  },
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                ],
              },
              "$amount",
              0,
            ],
          },
        },

        paymentsReceived: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $eq: [
                      "$type",
                      "PAYMENT_RECEIVED",
                    ],
                  },
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                ],
              },
              "$amount",
              0,
            ],
          },
        },

        refunds: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $eq: [
                      "$type",
                      "REFUND_ISSUED",
                    ],
                  },
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                ],
              },
              "$amount",
              0,
            ],
          },
        },

        reversedPayments: {
          $sum: {
            $cond: [
              {
                $and: [
                  {
                    $eq: [
                      "$type",
                      "PAYMENT_REVERSED",
                    ],
                  },
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                ],
              },
              "$amount",
              0,
            ],
          },
        },
      },
    },

    {
      $project: {
        _id: 0,

        currency: "$_id",

        totalTransactions: 1,

        invoiceCreatedAmount: 1,

        paymentsReceived: 1,

        refunds: 1,

        reversedPayments: 1,
      },
    },

    {
      $sort: {
        currency: 1,
      },
    },
  ]);

  return summary;
}