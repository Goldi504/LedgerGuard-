import {
  currencyFactor,
} from "./formatters";

// ============================================
// ESCAPE CSV VALUE
// ============================================

const escapeCSV = (value) => {
  let text = String(value ?? "");

  // Protect against spreadsheet formula injection.

  if (
    /^[\s]*[=+\-@]/.test(text) ||
    /^[\t\r\n]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

// ============================================
// EXPORT TRANSACTIONS
// ============================================

export const exportTransactionsCSV = (
  transactions
) => {
  if (
    !Array.isArray(transactions) ||
    transactions.length === 0
  ) {
    throw new Error(
      "No transactions available for export"
    );
  }

  const headers = [
    "Transaction ID",
    "Invoice ID",
    "Customer ID",
    "Transaction Type",
    "Amount",
    "Currency",
    "Status",
    "Transaction Date UTC",
  ];

  const rows = transactions.map(
    (transaction) => {
      const currency =
        transaction.currency || "USD";

      const factor =
        currencyFactor(currency);

      const amount =
        Number(transaction.amount) / factor;

      return [
        transaction.transactionId,

        transaction.invoiceId,

        transaction.customerId,

        transaction.type,

        amount.toFixed(
          factor === 1 ? 0 : 2
        ),

        currency,

        transaction.status,

        transaction.createdAt
          ? new Date(
              transaction.createdAt
            ).toISOString()
          : "",
      ];
    }
  );

  const csvContent = [
    headers.map(escapeCSV).join(","),

    ...rows.map((row) =>
      row.map(escapeCSV).join(",")
    ),
  ].join("\r\n");

  // UTF-8 BOM improves Excel compatibility.

  const blob = new Blob(
    ["\uFEFF", csvContent],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const currentDate = new Date()
    .toISOString()
    .slice(0, 10);

  link.href = url;

  link.download =
    `LedgerGuard-Transactions-${currentDate}.csv`;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};