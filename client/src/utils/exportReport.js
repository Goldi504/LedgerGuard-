import {
  currencyFactor,
} from "./formatters";

// ============================================
// CSV SECURITY
// ============================================

const escapeCSV = (value) => {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  // from customer names and other text fields.

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  if (/^[\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

// ============================================
// FORMAT AMOUNT
// ============================================

const money = (amount, currency) => {
  const factor = currencyFactor(currency);

  return (Number(amount || 0) / factor)
    .toFixed(factor === 1 ? 0 : 2);
};

// ============================================
// DOWNLOAD CSV
// ============================================

const downloadCSV = (rows, filename) => {
  const csv = rows
    .map((row) =>
      row.map(escapeCSV).join(",")
    )
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};

// ============================================
// EXPORT FINANCIAL SUMMARY
// ============================================

export function exportFinancialSummary(report) {
  if (!report) {
    throw new Error(
      "Generate a financial report first"
    );
  }

  const {
    summary,
    currency,
    filters,
    paymentActivity,
  } = report;

  const rows = [
    ["LedgerGuard Financial Report"],

    ["Start date", filters.startDate],

    ["End date", filters.endDate],

    ["Timezone", "UTC"],

    ["Selected currency", currency],

    [],

    ["Invoice summary", "Amount"],

    [
      "Total billed",
      money(summary.totalBilled, currency),
    ],

    [
      "Currently paid",
      money(summary.totalCollected, currency),
    ],

    [
      "Outstanding",
      money(summary.outstanding, currency),
    ],

    [
      "Overdue amount",
      money(summary.overdueAmount, currency),
    ],

    [
      "Total invoices",
      summary.totalInvoices,
    ],

    [
      "Collection rate (%)",
      summary.collectionRate,
    ],

    [],

    ["Payment activity during period", "Amount"],

    [
      "Gross payments received",
      money(
        paymentActivity.received.amount,
        currency
      ),
    ],

    [
      "Refund events",
      money(
        paymentActivity.refunded.amount,
        currency
      ),
    ],

    [
      "Reversal events",
      money(
        paymentActivity.reversed.amount,
        currency
      ),
    ],

    [],

    ["Currency-wise report"],

    [
      "Currency",
      "Invoices",
      "Billed",
      "Collected",
      "Outstanding",
    ],

    ...report.currencySummary.map((item) => [
      item.currency,

      item.invoiceCount,

      money(
        item.billed,
        item.currency
      ),

      money(
        item.collected,
        item.currency
      ),

      money(
        item.outstanding,
        item.currency
      ),
    ]),

    [],

    ["Monthly activity"],

    [
      "Month",
      "Invoices created",
      "Payments received",
      "Currency",
    ],

    ...report.monthlyData.map((item) => [
      item.key,

      money(item.billed, currency),

      money(item.collected, currency),

      currency,
    ]),
  ];

  downloadCSV(
    rows,

    `LedgerGuard-Financial-${filters.startDate}-${filters.endDate}.csv`
  );
}

// ============================================
// EXPORT INVOICE REPORT
// ============================================

export function exportInvoiceReport(
  invoices,
  filters
) {
  if (!invoices.length) {
    throw new Error(
      "No invoices available for export"
    );
  }

  const rows = [
    [
      "Invoice Number",
      "Customer Name",
      "Customer Email",
      "Currency",
      "Total Amount",
      "Status",
      "Created Date UTC",
      "Due Date UTC",
    ],

    ...invoices.map((invoice) => [
      invoice.invoiceNumber,

      invoice.customerName,

      invoice.customerEmail,

      invoice.currency,

      money(
        invoice.total,
        invoice.currency
      ),

      invoice.status,

      invoice.createdAt
        ? new Date(invoice.createdAt)
            .toISOString()
        : "",

      invoice.dueDate
        ? new Date(invoice.dueDate)
            .toISOString()
        : "",
    ]),
  ];

  downloadCSV(
    rows,

    `LedgerGuard-Invoices-${filters.startDate}-${filters.endDate}.csv`
  );
}