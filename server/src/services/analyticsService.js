import mongoose from "mongoose";

import { Invoice } from "../models/Invoice.js";
import { LedgerEntry } from "../models/LedgerEntry.js";

// ============================================
// CONSTANTS
// ============================================

const CURRENCIES = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
];

const INVOICE_STATUSES = [
  "draft",
  "pending",
  "paid",
  "overdue",
  "cancelled",
];

const BILLABLE_STATUSES = [
  "pending",
  "paid",
  "overdue",
];

// ============================================
// ERROR HANDLER
// ============================================

const createError = (message, statusCode) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// ============================================
// GENERATE MONTHLY DATE RANGE
// ============================================

const getDateRange = (months) => {
  const now = new Date();

  const startDate = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth() - months + 1,
      1
    )
  );

  const monthList = [];

  for (let i = 0; i < months; i++) {
    const date = new Date(
      Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth() + i,
        1
      )
    );

    const key = date.toISOString().slice(0, 7);

    const label = date.toLocaleDateString(
      "en-IN",
      {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      }
    );

    monthList.push({
      key,
      month: label,
      billed: 0,
      collected: 0,
      invoices: 0,
    });
  }

  return {
    startDate,
    endDate: now,
    monthList,
  };
};

// ============================================
// GET DASHBOARD ANALYTICS
// ============================================

export async function getDashboardAnalytics(
  tenantId,
  filters = {}
) {
  if (
    !tenantId ||
    !mongoose.isValidObjectId(tenantId)
  ) {
    throw createError(
      "Invalid tenant ID",
      400
    );
  }

  if (
    filters.currency !== undefined &&
    typeof filters.currency !== "string"
  ) {
    throw createError("Invalid currency", 400);
  }

  const currency = (
    filters.currency || "INR"
  ).toUpperCase();

  const months = Number(
    filters.months ?? 6
  );

  if (!CURRENCIES.includes(currency)) {
    throw createError(
      "Unsupported currency",
      400
    );
  }

  if (![3, 6, 12].includes(months)) {
    throw createError(
      "Months must be 3, 6 or 12",
      400
    );
  }

  const tenantObjectId =
    new mongoose.Types.ObjectId(tenantId);

  // Every aggregation is scoped to
  // the authenticated tenant and currency.

  const baseQuery = {
    tenantId: tenantObjectId,
    currency,
  };

  const {
    startDate,
    endDate,
    monthList,
  } = getDateRange(months);

  const periodQuery = {
    $gte: startDate,
    $lte: endDate,
  };

  // ==========================================
  // RUN ANALYTICS QUERIES
  // ==========================================

  const [
    kpiResults,
    invoiceStatusResults,
    monthlyInvoiceResults,
    monthlyPaymentResults,
    topCustomerResults,
    recentTransactions,
  ] = await Promise.all([

    // ========================================
    // 1. CURRENT FINANCIAL KPIs
    // ========================================

    Invoice.aggregate([
      {
        $match: baseQuery,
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

          totalOutstanding: {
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
                  $eq: [
                    "$status",
                    "overdue",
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
        },
      },
    ]),

    // ========================================
    // 2. INVOICE STATUS DISTRIBUTION
    // ========================================

    Invoice.aggregate([
      {
        $match: baseQuery,
      },

      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
    ]),

    // ========================================
    // 3. MONTHLY INVOICE AMOUNTS
    // ========================================

    LedgerEntry.aggregate([
      {
        $match: {
          ...baseQuery,

          type: "INVOICE_CREATED",

          status: "completed",

          createdAt: periodQuery,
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

          invoices: {
            $sum: 1,
          },
        },
      },

      {
        $sort: {
          _id: 1,
        },
      },
    ]),

    // ========================================
    // 4. MONTHLY PAYMENT AMOUNTS
    // ========================================

    LedgerEntry.aggregate([
      {
        $match: {
          ...baseQuery,

          type: "PAYMENT_RECEIVED",

          status: "completed",

          createdAt: periodQuery,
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

      {
        $sort: {
          _id: 1,
        },
      },
    ]),

    // ========================================
    // 5. TOP CUSTOMERS BY BILLING
    // ========================================

    Invoice.aggregate([
      {
        $match: {
          ...baseQuery,

          status: {
            $in: BILLABLE_STATUSES,
          },

          createdAt: periodQuery,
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

          name: {
            $first: "$customerName",
          },

          email: {
            $first: "$customerEmail",
          },

          totalBilled: {
            $sum: "$total",
          },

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

          invoiceCount: {
            $sum: 1,
          },
        },
      },

      {
        $sort: {
          totalBilled: -1,
          _id: 1,
        },
      },

      {
        $limit: 5,
      },

      {
        $project: {
          _id: 0,

          customerId: "$_id",

          name: 1,

          email: 1,

          totalBilled: 1,

          totalPaid: 1,

          outstanding: 1,

          invoiceCount: 1,
        },
      },
    ]),

    // ========================================
    // 6. RECENT TRANSACTIONS
    // ========================================

    LedgerEntry.find(baseQuery)
      .select(
        "transactionId invoiceId type amount currency status createdAt"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(5)
      .lean(),

  ]);

  // ==========================================
  // PREPARE KPI DATA
  // ==========================================

  const kpis = kpiResults[0] || {
    totalInvoices: 0,
    totalBilled: 0,
    totalCollected: 0,
    totalOutstanding: 0,
    overdueAmount: 0,
  };

  const collectionRate =
    kpis.totalBilled > 0
      ? Number(
          (
            (kpis.totalCollected /
              kpis.totalBilled) *
            100
          ).toFixed(2)
        )
      : 0;

  // ==========================================
  // PREPARE INVOICE STATUS DATA
  // ==========================================

  const invoiceStatus = INVOICE_STATUSES.map(
    (status) => {
      const result =
        invoiceStatusResults.find(
          (item) => item._id === status
        );

      return {
        status,
        count: result?.count || 0,
      };
    }
  );

  // ==========================================
  // PREPARE MONTHLY CHART DATA
  // ==========================================

  const monthlyData = monthList.map(
    (month) => {
      const invoice =
        monthlyInvoiceResults.find(
          (item) => item._id === month.key
        );

      const payment =
        monthlyPaymentResults.find(
          (item) => item._id === month.key
        );

      return {
        ...month,

        billed: invoice?.billed || 0,

        collected: payment?.collected || 0,

        invoices: invoice?.invoices || 0,
      };
    }
  );

  // ==========================================
  // PERIOD TOTALS
  // ==========================================

  const periodTotals = monthlyData.reduce(
    (result, month) => ({
      billed:
        result.billed + month.billed,

      collected:
        result.collected + month.collected,

      invoices:
        result.invoices + month.invoices,
    }),

    {
      billed: 0,
      collected: 0,
      invoices: 0,
    }
  );

  // ==========================================
  // FINAL RESPONSE
  // ==========================================

  return {
    currency,

    period: {
      months,
      startDate,
      endDate,
      timezone: "UTC",
    },

    kpis: {
      ...kpis,
      collectionRate,
    },

    periodTotals,

    invoiceStatus,

    monthlyData,

    topCustomers: topCustomerResults,

    recentTransactions,
  };
}