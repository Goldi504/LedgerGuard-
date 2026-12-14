import {
  FileText,
  Wallet,
  RotateCcw,
  ArrowLeftRight,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import Button from "../common/Button";

import StatusBadge from "../common/StatusBadge";

const transactionStyles = {
  INVOICE_CREATED: {
    label: "Invoice created",
    icon: FileText,
    color: "bg-indigo-50 text-indigo-600",
  },

  PAYMENT_RECEIVED: {
    label: "Payment received",
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-600",
  },

  REFUND_ISSUED: {
    label: "Refund issued",
    icon: RotateCcw,
    color: "bg-amber-50 text-amber-600",
  },

  PAYMENT_REVERSED: {
    label: "Payment reversed",
    icon: ArrowLeftRight,
    color: "bg-red-50 text-red-600",
  },
};

const TransactionTable = ({
  transactions,
  pagination,
  onPageChange,
  onView,
}) => {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

      {/* Header */}

      <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="font-bold text-lg">
            Transaction history
          </h2>

          <p className="text-xs text-slate-500 mt-2">
            Read-only financial audit records
          </p>

        </div>

        <span className="rounded-lg bg-slate-100 text-slate-600 px-3 py-2 text-xs font-semibold">
          {pagination.total} records
        </span>

      </div>

      {/* Table */}

      <div className="overflow-x-auto">

        <table className="w-full text-sm text-left whitespace-nowrap">

          <thead className="bg-slate-50 text-slate-500 border-y border-slate-100">

            <tr>
              {[
                "Transaction ID",
                "Transaction type",
                "Amount",
                "Currency",
                "Status",
                "Date",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {transactions.map((transaction) => {

              const style =
                transactionStyles[transaction.type] ||
                {
                  label: transaction.type,
                  icon: ArrowLeftRight,
                  color: "bg-slate-100 text-slate-600",
                };

              const Icon = style.icon;

              return (
                <tr
                  key={transaction._id}
                  className="hover:bg-slate-50 transition-colors"
                >

                  <td className="px-5 py-5 font-mono text-xs font-medium">
                    {transaction.transactionId}
                  </td>

                  <td className="px-5 py-5">

                    <div className="flex items-center gap-3">

                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${style.color}`}
                      >
                        <Icon size={19} />
                      </div>

                      <span className="font-medium">
                        {style.label}
                      </span>

                    </div>

                  </td>

                  <td className="px-5 py-5 font-semibold">

                    {formatCurrency(
                      transaction.amount,
                      transaction.currency
                    )}

                  </td>

                  <td className="px-5 py-5">

                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium">
                      {transaction.currency}
                    </span>

                  </td>

                  <td className="px-5 py-5">

                    <StatusBadge
                      status={transaction.status}
                    />

                  </td>

                  <td className="px-5 py-5 text-slate-500">

                    {formatDate(
                      transaction.createdAt
                    )}

                  </td>

                  <td className="px-5 py-5">

                    <button
                      type="button"
                      onClick={() =>
                        onView(transaction._id)
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-600"
                    >

                      <Eye size={16} />

                      View

                    </button>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

      {/* Empty state */}

      {transactions.length === 0 && (
        <div className="text-center py-20 px-5">

          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto">

            <ArrowLeftRight
              size={36}
              className="text-slate-400"
            />

          </div>

          <h3 className="font-bold text-lg mt-5">
            No transactions found
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Try adjusting your search or filters.
          </p>

        </div>
      )}

      {/* Pagination */}

      <div className="border-t border-slate-100 flex items-center justify-between gap-4 p-5">

        <p className="text-xs sm:text-sm text-slate-500">

          Page {pagination.page} of{" "}
          {Math.max(pagination.totalPages, 1)}

        </p>

        <div className="flex items-center gap-2">

          <Button
            variant="secondary"
            aria-label="Previous page"
            disabled={pagination.page <= 1}
            onClick={() =>
              onPageChange(pagination.page - 1)
            }
          >
            <ChevronLeft size={18} />
          </Button>

          <Button
            variant="secondary"
            aria-label="Next page"
            disabled={
              pagination.page >=
              pagination.totalPages
            }
            onClick={() =>
              onPageChange(pagination.page + 1)
            }
          >
            <ChevronRight size={18} />
          </Button>

        </div>

      </div>

    </section>
  );
};

export default TransactionTable;