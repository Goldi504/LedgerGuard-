
import {
  CheckCircle2,
  Copy,
  ArrowUpRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

const PaymentSuccess = ({ invoice }) => {

  if (invoice.status !== "paid") {
    return null;
  }

  const copyReference = async () => {

    if (!invoice.paymentReference) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        invoice.paymentReference
      );

      toast.success(
        "Payment reference copied"
      );

    } catch {
      toast.error(
        "Could not copy payment reference"
      );
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">

      {/* Success icon */}

      <div className="text-center">

        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">

          <CheckCircle2
            size={43}
            className="text-emerald-600"
          />

        </div>

        <h2 className="text-2xl font-bold text-slate-900 mt-5">
          Payment successful
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          This invoice has been paid in full.
        </p>

        <h3 className="text-3xl font-extrabold text-emerald-600 mt-5">

          {formatCurrency(
            invoice.total,
            invoice.currency
          )}

        </h3>

      </div>

      {/* Payment information */}

      <div className="mt-7 border-t border-slate-100 pt-6 space-y-5">

        <div className="flex justify-between gap-4 text-sm">

          <span className="text-slate-500">
            Invoice number
          </span>

          <span className="font-semibold">
            {invoice.invoiceNumber}
          </span>

        </div>

        <div className="flex justify-between gap-4 text-sm">

          <span className="text-slate-500">
            Payment date
          </span>

          <span className="font-semibold">
            {formatDate(invoice.paidAt)}
          </span>

        </div>

        <div className="flex justify-between gap-4 text-sm">

          <span className="text-slate-500">
            Payment status
          </span>

          <span className="bg-emerald-50 text-emerald-700 text-xs px-3 py-1 rounded-full font-semibold">
            Paid
          </span>

        </div>

        <div className="flex justify-between gap-4 text-sm">

          <span className="text-slate-500">
            Outstanding balance
          </span>

          <span className="font-semibold text-emerald-600">

            {formatCurrency(
              0,
              invoice.currency
            )}

          </span>

        </div>

      </div>

      {/* Payment reference */}

      {invoice.paymentReference && (

        <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 mt-6">

          <p className="text-xs text-slate-500 mb-2">
            Transaction reference
          </p>

          <div className="flex items-center justify-between gap-3">

            <p className="font-mono text-xs break-all">

              {invoice.paymentReference}

            </p>

            <button
              type="button"
              aria-label="Copy payment reference"
              onClick={copyReference}
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600"
            >
              <Copy size={17} />
            </button>

          </div>

        </div>

      )}

      {/* Ledger navigation */}

      <Link
        to="/ledger"
        className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-white font-semibold text-sm"
      >

        View transactions

        <ArrowUpRight size={18} />

      </Link>

    </section>
  );
};

export default PaymentSuccess;
