import { useEffect, useState } from "react";

import {
  X,
  Copy,
  ShieldCheck,
  ArrowUpRight,
  Receipt,
} from "lucide-react";

import { Link } from "react-router-dom";

import toast from "react-hot-toast";

import {
  transactionAPI,
} from "../../services/api";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import Loader from "../common/Loader";

import StatusBadge from "../common/StatusBadge";

const TransactionDetails = ({
  transactionId,
  onClose,
}) => {
  const [transaction, setTransaction] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setTransaction(null);

    const fetchTransaction = async () => {
      try {
        const { data } =
          await transactionAPI.getById(
            transactionId
          );

        if (active) {
          setTransaction(
            data.transaction
          );
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTransaction();

    return () => {
      active = false;
    };
  }, [transactionId]);

  // Close panel using Escape key

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKey
    );

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleKey
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [onClose]);

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(
        transaction.transactionId
      );

      toast.success(
        "Transaction reference copied"
      );
    } catch {
      toast.error(
        "Could not copy transaction reference"
      );
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex justify-end">

      {/* Overlay */}

      <button
        type="button"
        aria-label="Close transaction details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
      />

      {/* Details panel */}

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-title"
        className="relative w-full sm:max-w-lg h-dvh overflow-y-auto bg-white shadow-2xl"
      >

        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between">

          <div>
            <h2
              id="transaction-title"
              className="font-bold text-lg"
            >
              Transaction details
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Financial audit information
            </p>
          </div>

          <button
            type="button"
            autoFocus
            aria-label="Close panel"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X size={23} />
          </button>

        </div>

        {loading ? (

          <Loader />

        ) : error ? (

          <div className="p-6 text-sm text-red-600">
            {error}
          </div>

        ) : transaction && (

          <div className="p-6 space-y-7">

            {/* Amount */}

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6 text-center">

              <div className="w-14 h-14 rounded-xl bg-white text-indigo-600 flex items-center justify-center mx-auto">
                <Receipt size={28} />
              </div>

              <p className="text-sm text-indigo-600 mt-4">
                Transaction amount
              </p>

              <h3 className="text-3xl font-extrabold text-indigo-700 mt-3 break-words">

                {formatCurrency(
                  transaction.amount,
                  transaction.currency
                )}

              </h3>

              <div className="mt-4">

                <StatusBadge
                  status={transaction.status}
                />

              </div>

            </div>

            {/* Transaction reference */}

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">

              <p className="text-xs text-slate-500 mb-3">
                Transaction reference
              </p>

              <div className="flex items-center justify-between gap-3">

                <p className="font-mono text-xs break-all">
                  {transaction.transactionId}
                </p>

                <button
                  type="button"
                  onClick={copyReference}
                  aria-label="Copy transaction reference"
                  className="p-2 bg-white border border-slate-200 rounded-lg"
                >
                  <Copy size={17} />
                </button>

              </div>

            </div>

            {/* Details */}

            <div className="space-y-5">

              {[
                {
                  label: "Transaction type",

                  value: transaction.type
                    ?.replaceAll("_", " ")
                    .toLowerCase(),
                },

                {
                  label: "Currency",
                  value: transaction.currency,
                },

                {
                  label: "Transaction date",

                  value: formatDate(
                    transaction.createdAt
                  ),
                },

                {
                  label: "Invoice ID",
                  value: transaction.invoiceId,
                },

                {
                  label: "Customer ID",
                  value: transaction.customerId,
                },
              ].map((item) => (

                <div
                  key={item.label}
                  className="flex justify-between items-start gap-5 border-b border-slate-100 pb-4 text-sm"
                >

                  <span className="text-slate-500 shrink-0">
                    {item.label}
                  </span>

                  <span className="text-right font-medium capitalize break-all">
                    {item.value || "—"}
                  </span>

                </div>

              ))}

            </div>

            {/* Read-only protection */}

            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

              <ShieldCheck
                size={22}
                className="text-emerald-600 shrink-0"
              />

              <div>

                <h3 className="text-sm font-semibold text-emerald-800">
                  Read-only audit record
                </h3>

                <p className="text-xs text-emerald-700 leading-relaxed mt-2">
                  Financial transactions cannot be
                  edited or deleted from this interface.
                  This preserves the original audit history.
                </p>

              </div>

            </div>

            {/* View associated invoice */}

            {transaction.invoiceId && (

              <Link
                to={`/invoices/${transaction.invoiceId}`}
                onClick={onClose}
                className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-3"
              >

                View associated invoice

                <ArrowUpRight size={18} />

              </Link>

            )}

          </div>
        )}

      </section>

    </div>
  );
};

export default TransactionDetails;
