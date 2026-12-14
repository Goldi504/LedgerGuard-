import { Link } from "react-router-dom";

import {
  Wallet,
  FileText,
  ArrowLeftRight,
  ArrowUpRight,
  Activity,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import StatusBadge from "../common/StatusBadge";

const RecentTransactions = ({
  transactions = [],
}) => {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between gap-3 mb-6">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Activity size={23} />
          </div>

          <div>

            <h2 className="text-lg font-bold">
              Recent transactions
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Latest financial activities
            </p>

          </div>

        </div>

        <Link
          to="/ledger"
          className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-indigo-600 hover:underline"
        >
          View all

          <ArrowUpRight size={16} />

        </Link>

      </div>

      {/* Transactions */}

      {transactions.length === 0 ? (

        <div className="text-center py-16">

          <ArrowLeftRight
            size={40}
            className="mx-auto text-slate-300"
          />

          <p className="text-sm text-slate-500 mt-4">
            No transactions available
          </p>

        </div>

      ) : (

        <div className="divide-y divide-slate-100">

          {transactions.map((transaction) => {
            const isPayment =
              transaction.type ===
              "PAYMENT_RECEIVED";

            const Icon = isPayment
              ? Wallet
              : transaction.type ===
                  "INVOICE_CREATED"
                ? FileText
                : ArrowLeftRight;

            return (

              <div
                key={transaction._id}
                className="flex items-center gap-3 py-5"
              >

                <div
                  className={`
                    w-11 h-11 rounded-xl
                    flex items-center justify-center shrink-0
                    ${
                      isPayment
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-indigo-50 text-indigo-600"
                    }
                  `}
                >
                  <Icon size={20} />
                </div>

                <div className="flex-1 min-w-0">

                  <h3 className="text-sm font-semibold capitalize">

                    {transaction.type
                      .replaceAll("_", " ")
                      .toLowerCase()}

                  </h3>

                  <p className="text-xs text-slate-400 truncate mt-1">
                    {transaction.transactionId}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {formatDate(
                      transaction.createdAt
                    )}
                  </p>

                </div>

                <div className="text-right shrink-0">

                  <p
                    className={`font-bold text-sm ${
                      isPayment
                        ? "text-emerald-600"
                        : "text-slate-900"
                    }`}
                  >

                    {formatCurrency(
                      transaction.amount,
                      transaction.currency
                    )}

                  </p>

                  <div className="mt-2">

                    <StatusBadge
                      status={transaction.status}
                    />

                  </div>

                </div>

              </div>

            );
          })}

        </div>

      )}

    </section>
  );
};

export default RecentTransactions;