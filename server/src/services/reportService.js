import mongoose from "mongoose";

import { Invoice } from "../models/Invoice.js";
import { LedgerEntry } from "../models/LedgerEntry.js";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];

const BILLABLE_STATUSES = [
  "pending",
  "paid",
  "overdue",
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
// VALIDATE DATE
// ============================================

const parseDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw createError("Invalid date format", 400);
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw createError("Invalid date", 400);
  }

  return date;
};

// ============================================
// DEFAULT DATE RANGE
// ============================================

const getDefaultDates = () => {
  const now = new Date();

  const start = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      1
    )
  );

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: now.toISOString().slice(0, 10),
  };
};

// ============================================
// BUILD REPORT FILTERS
// ============================================

const buildFilters = (tenantId, filters = {}) => {
  if (!mongoose.isValidObjectId(tenantId)) {
    throw createError("Invalid tenant ID", 400);
  }

  const defaults = getDefaultDates();

  const startDate =
    filters.startDate || defaults.startDate;

  const endDate =
    filters.endDate || defaults.endDate;

  const start = parseDate(startDate);

  const end = parseDate(endDate);

  if (start > end) {
    throw createError(
      "Start date cannot be after end date",
      400
    );
  }

  // Include the complete final day.

  end.setUTCDate(end.getUTCDate() + 1);

  const totalDays =
    (end.getTime() - start.getTime()) /
    (1000 * 60 * 60 * 24);

  if (totalDays > 366) {
    throw createError(
      "Report date range cannot exceed 366 days",
      400
    );
  }

  const currency = filters.currency || "INR";

  if (!CURRENCIES.includes(currency)) {
    throw createError("Invalid currency", 400);
  }

  const baseQuery = {
    tenantId: new mongoose.Types.ObjectId(tenantId),
    currency,
  };

  // Optional customer filter.

  if (filters.customerId) {
    if (
      typeof filters.customerId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(filters.customerId)
    ) {
      throw createError("Invalid customer ID", 400);
    }

    baseQuery.customerId =
      new mongoose.Types.ObjectId(
        filters.customerId
      );
  }

  const query = {
    ...baseQuery,

    createdAt: {
      $gte: start,
      $lt: end,
    },
  };

  return {
    query,
    baseQuery,
    currency,
    startDate,
    endDate,
    start,
    end,
  };
};

// ============================================
// GENERATE FINANCIAL REPORT
// ============================================

export async function generateFinancialReport(
  tenantId,
  filters = {}
) {
  const {
    query,
    baseQuery,
    currency,
    startDate,
    endDate,
    start,
    end,
  } = buildFilters(tenantId, filters);

  // Obtain matching invoice IDs when filtering
  // ledger events for a particular customer.

  const ledgerQuery = {
    tenantId: baseQuery.tenantId,

    currency,

    createdAt: {
      $gte: start,
      $lt: end,
    },

    status: "completed",
  };

  if (baseQuery.customerId) {
    const invoiceIds = await Invoice.distinct(
      "_id",
      baseQuery
    );

    ledgerQuery.invoiceId = {
      $in: invoiceIds,
    };
  }

  const [
    financialSummary,
    monthlyInvoices,
    monthlyPayments,
    paymentSummary,
    customerSummary,
    currencySummary,
  ] = await Promise.all([

    // ========================================
    // CURRENT STATUS OF PERIOD INVOICES
    // ========================================

    Invoice.aggregate([
      {
        $match: query,
      },

      {
        $group: {
          _id: null,

          totalInvoices: {
            $sum: 1,
          },

          totalBilled: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    BILLABLE_STATUSES,
                  ],
                },

                "$total",

                0,
              ],
            },
          },

          totalCollected: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "paid"],
                },

                "$total",

                0,
              ],
            },
          },

          outstanding: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["pending", "overdue"],
                  ],
                },

                "$total",

                0,
              ],
            },
          },

          overdueAmount: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "overdue"],
                },

                "$total",

                0,
              ],
            },
          },

          paidInvoices: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "paid"],
                },

                1,

                0,
              ],
            },
          },

          cancelledInvoices: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$status",
                    "cancelled",
                  ],
                },

                1,

                0,
              ],
            },
          },
        },
      },

      {
        $project: {
          _id: 0,
        },
      },
    ]),

    // ========================================
    // MONTHLY BILLING
    // ========================================

    LedgerEntry.aggregate([
      {
        $match: {
          ...ledgerQuery,
          type: "INVOICE_CREATED",
        },
      },

      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "UTC",
            },
          },

          billed: {
            $sum: "$amount",
          },
        },
      },
    ]),

    // ========================================
    // MONTHLY PAYMENTS RECEIVED
    // ========================================

    LedgerEntry.aggregate([
      {
        $match: {
          ...ledgerQuery,
          type: "PAYMENT_RECEIVED",
        },
      },

      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "UTC",
            },
          },

          collected: {
            $sum: "$amount",
          },
        },
      },
    ]),

    // ========================================
    // PAYMENT ACTIVITY SUMMARY
    // ========================================

    LedgerEntry.aggregate([
      {
        $match: {
          ...ledgerQuery,

          type: {
            $in: [
              "PAYMENT_RECEIVED",
              "REFUND_ISSUED",
              "PAYMENT_REVERSED",
            ],
          },
        },
      },

      {
        $group: {
          _id: "$type",

          amount: {
            $sum: "$amount",
          },

          count: {
            $sum: 1,
          },
        },
      },
    ]),

    // ========================================
    // CUSTOMER-WISE SUMMARY
    // ========================================

    Invoice.aggregate([
      {
        $match: {
          ...query,

          status: {
            $in: BILLABLE_STATUSES,
          },
        },
      },

      {
        $sort: {
          createdAt: -1,
          _id: -1,
        },
      },

      {
        $group: {
          _id: "$customerId",

          customerName: {
            $first: "$customerName",
          },

          invoiceCount: {
            $sum: 1,
          },

          billed: {
            $sum: "$total",
          },

          collected: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "paid"],
                },

                "$total",

                0,
              ],
            },
          },

          outstanding: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["pending", "overdue"],
                  ],
                },

                "$total",

                0,
              ],
            },
          },
        },
      },

      {
        $sort: {
          billed: -1,
          _id: 1,
        },
      },

      {
        $limit: 100,
      },

      {
        $project: {
          _id: 0,

          customerId: "$_id",

          customerName: 1,

          invoiceCount: 1,

          billed: 1,

          collected: 1,

          outstanding: 1,
        },
      },
    ]),

    // ========================================
    // ALL CURRENCIES REPORT
    // ========================================

    Invoice.aggregate([
      {
        $match: {
          tenantId: baseQuery.tenantId,

          ...(baseQuery.customerId
            ? {
                customerId: baseQuery.customerId,
              }
            : {}),

          createdAt: query.createdAt,

          status: {
            $in: BILLABLE_STATUSES,
          },
        },
      },

      {
        $group: {
          _id: "$currency",

          invoiceCount: {
            $sum: 1,
          },

          billed: {
            $sum: "$total",
          },

          collected: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "paid"],
                },

                "$total",

                0,
              ],
            },
          },

          outstanding: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["pending", "overdue"],
                  ],
                },

                "$total",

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

          invoiceCount: 1,

          billed: 1,

          collected: 1,

          outstanding: 1,
        },
      },

      {
        $sort: {
          currency: 1,
        },
      },
    ]),

  ]);

  // ==========================================
  // PREPARE SUMMARY
  // ==========================================

  const summary = financialSummary[0] || {
    totalInvoices: 0,
    totalBilled: 0,
    totalCollected: 0,
    outstanding: 0,
    overdueAmount: 0,
    paidInvoices: 0,
    cancelledInvoices: 0,
  };

  summary.collectionRate =
    summary.totalBilled > 0
      ? Number(
          (
            summary.totalCollected /
            summary.totalBilled *
            100
          ).toFixed(2)
        )
      : 0;

  // ==========================================
  // PREPARE MONTHLY DATA
  // ==========================================

  const monthlyData = [];

  const cursor = new Date(
    Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      1
    )
  );

  while (cursor < end) {
    const key = cursor.toISOString().slice(0, 7);

    const invoice = monthlyInvoices.find(
      (item) => item._id === key
    );

    const payment = monthlyPayments.find(
      (item) => item._id === key
    );

    monthlyData.push({
      key,

      month: cursor.toLocaleDateString(
        "en-IN",
        {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        }
      ),

      billed: invoice?.billed || 0,

      collected: payment?.collected || 0,
    });

    cursor.setUTCMonth(
      cursor.getUTCMonth() + 1
    );
  }

  const getPaymentActivity = (type) =>
    paymentSummary.find(
      (item) => item._id === type
    ) || {
      amount: 0,
      count: 0,
    };

  // ==========================================
  // FINAL REPORT RESPONSE
  // ==========================================

  return {
    currency,

    filters: {
      startDate,
      endDate,
      customerId: filters.customerId || null,
      timezone: "UTC",
    },

    summary,

    paymentActivity: {
      received: getPaymentActivity(
        "PAYMENT_RECEIVED"
      ),

      refunded: getPaymentActivity(
        "REFUND_ISSUED"
      ),

      reversed: getPaymentActivity(
        "PAYMENT_REVERSED"
      ),
    },

    monthlyData,

    customerSummary,

    currencySummary,

    generatedAt: new Date(),
  };
}

// ============================================
// GET REPORT INVOICES WITH PAGINATION
// ============================================

export async function getReportInvoices(
  tenantId,
  filters = {}
) {
  const { query } = buildFilters(
    tenantId,
    filters
  );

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

  if (filters.status) {
    const statuses = [
      "pending",
      "paid",
      "overdue",
      "draft",
      "cancelled",
    ];

    if (!statuses.includes(filters.status)) {
      throw createError(
        "Invalid invoice status",
        400
      );
    }

    query.status = filters.status;
  }

  const [invoices, total] = await Promise.all([
    Invoice.find(query)
      .select(
        "invoiceNumber customerId customerName customerEmail total currency status dueDate createdAt"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Invoice.countDocuments(query),
  ]);

  return {
    invoices,

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}