import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Printer,
  ShieldCheck,
  FileText,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { invoiceAPI } from "../../services/api";

import { formatCurrency, formatDate } from "../../utils/formatters";

import Loader from "../../components/common/Loader";

import Button from "../../components/common/Button";

import Input from "../../components/common/Input";

import StatusBadge from "../../components/common/StatusBadge";

import PaymentCard from "../../components/payments/PaymentCard";

import PaymentSuccess from "../../components/payments/PaymentSuccess";

const InvoiceDetails = () => {
  const { id } = useParams();

  const [invoice, setInvoice] = useState(null);

  const [loading, setLoading] = useState(true);

  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");

  const [status, setStatus] = useState("");

  const [reason, setReason] = useState("");
  // =====================================
  // UPDATE INVOICE STATUS
  // =====================================

  const handleStatusUpdate = async (e) => {
    e.preventDefault();

    if (!status || updating) {
      return;
    }

    // Prevent status update during pending payment

    if (sessionStorage.getItem(`lg_payment_${id}`)) {
      toast.error(
        "Resolve the pending payment attempt before updating invoice status",
      );

      return;
    }

    // Ask for user confirmation

    const confirmed = window.confirm(`Change invoice status to ${status}?`);

    if (!confirmed) return;

    setUpdating(true);

    try {
      await invoiceAPI.updateStatus(id, {
        status,
        reason: reason.trim(),
      });

      toast.success("Invoice status updated");

      setStatus("");

      setReason("");

      await fetchInvoice();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not update invoice status",
      );
    } finally {
      setUpdating(false);
    }
  };
  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return <Loader />;
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (error || !invoice) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="font-bold text-lg">Could not load invoice</h2>

        <p className="text-sm text-red-600 mt-3">
          {error || "Invoice not found"}
        </p>

        <Button type="button" onClick={fetchInvoice} className="mt-5">
          <RefreshCw size={17} />
          Try again
        </Button>
      </div>
    );
  }

  // =====================================
  // ALLOWED INVOICE STATUS TRANSITIONS
  // =====================================

  const transitions = {
    draft: ["pending", "cancelled"],

    pending: ["overdue", "cancelled"],

    overdue: ["cancelled"],
  };

  const availableStatuses = transitions[invoice.status] || [];

  const isPaid = invoice.status === "paid";

  const isCancelled = invoice.status === "cancelled";
  // =====================================
  // USER INTERFACE
  // =====================================

  return (
    <div className="space-y-6">
      {/* Back navigation */}

      <Link
        to="/invoices"
        className="print:hidden inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to invoices
      </Link>

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {invoice.invoiceNumber}
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Invoice details and payment management
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="secondary" onClick={fetchInvoice}>
            <RefreshCw size={17} />
            Refresh
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => window.print()}
          >
            <Printer size={17} />
            Print invoice
          </Button>
        </div>
      </div>

      {/* Main content */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start print:block">
        {/* Invoice document */}

        <section
          id="invoice-document"
          className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm"
        >
          {/* Invoice header */}

          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-slate-100 pb-7">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                  <ShieldCheck size={25} />
                </div>

                <span className="text-xl font-bold">LedgerGuard</span>
              </div>

              <h2 className="text-3xl font-extrabold mt-5">INVOICE</h2>

              <p className="text-sm text-slate-500 mt-2">
                {invoice.invoiceNumber}
              </p>
            </div>

            <StatusBadge status={invoice.status} />
          </div>
          {/* Customer details */}

          <div className="grid sm:grid-cols-2 gap-6 py-7">
            <div>
              <p className="text-xs font-semibold tracking-widest text-slate-400">
                BILL TO
              </p>

              <h3 className="font-bold text-lg mt-3">
                {invoice.customerName || invoice.customerId}
              </h3>

              <p className="text-sm text-slate-500 mt-2 break-all">
                {invoice.customerEmail || "No email provided"}
              </p>
            </div>

            <div className="sm:text-right text-sm space-y-3">
              <p>
                <span className="text-slate-400">Created: </span>

                {formatDate(invoice.createdAt)}
              </p>

              <p>
                <span className="text-slate-400">Due date: </span>

                {formatDate(invoice.dueDate)}
              </p>

              <p>
                <span className="text-slate-400">Currency: </span>

                {invoice.currency}
              </p>
            </div>
          </div>

          {/* Invoice item table */}

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-4 font-medium">Description</th>

                  <th className="px-4 py-4 font-medium">Qty</th>

                  <th className="px-4 py-4 font-medium whitespace-nowrap">
                    Unit price
                  </th>

                  <th className="px-4 py-4 font-medium text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {(invoice.items || []).map((item, index) => (
                  <tr key={item._id || index}>
                    <td className="px-4 py-5">
                      <div className="flex items-center gap-2">
                        <FileText
                          size={16}
                          className="text-indigo-500 shrink-0"
                        />

                        {item.description}
                      </div>
                    </td>

                    <td className="px-4 py-5">{item.quantity}</td>

                    <td className="px-4 py-5 whitespace-nowrap">
                      {formatCurrency(item.unitPrice, invoice.currency)}
                    </td>

                    <td className="px-4 py-5 text-right font-semibold whitespace-nowrap">
                      {formatCurrency(item.amount, invoice.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Amount summary */}

          <div className="max-w-sm ml-auto mt-8 space-y-5">
            {/* Subtotal */}

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>

              <span className="font-semibold">
                {formatCurrency(invoice.subtotal, invoice.currency)}
              </span>
            </div>

            {/* Tax */}

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">
                Tax ({invoice.taxRatePercent || 0}%)
              </span>

              <span className="font-semibold">
                {formatCurrency(invoice.tax, invoice.currency)}
              </span>
            </div>

            {/* Grand total */}

            <div className="border-t border-dashed border-slate-200 pt-5">
              <div className="bg-indigo-50 rounded-xl p-5">
                <p className="text-sm text-indigo-700 font-medium">
                  Grand total
                </p>

                <h3 className="text-3xl font-extrabold text-indigo-600 mt-2 break-words">
                  {formatCurrency(invoice.total, invoice.currency)}
                </h3>
              </div>
            </div>

            {/* Paid amount */}

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Amount paid</span>

              <span className="font-bold text-emerald-600">
                {formatCurrency(isPaid ? invoice.total : 0, invoice.currency)}
              </span>
            </div>

            {/* Outstanding balance */}

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Outstanding balance</span>

              <span className="font-bold text-slate-900">
                {isCancelled
                  ? "Cancelled"
                  : formatCurrency(
                      isPaid ? 0 : invoice.total,
                      invoice.currency,
                    )}
              </span>
            </div>
          </div>
          {/* Invoice notes */}

          {invoice.notes && (
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 mt-8">
              <h3 className="font-semibold text-sm">Invoice notes</h3>

              <p className="text-sm text-slate-500 mt-3 whitespace-pre-wrap">
                {invoice.notes}
              </p>
            </div>
          )}

          {/* Invoice footer */}

          <div className="mt-10 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">Generated by LedgerGuard</p>
          </div>
        </section>

        {/* Payment and status sidebar */}

        <div className="space-y-6 print:hidden">
          {isPaid ? (
            <PaymentSuccess invoice={invoice} />
          ) : isCancelled ? (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
              <h2 className="font-bold text-red-700">Invoice cancelled</h2>

              <p className="text-sm text-red-600 mt-3">
                Payments cannot be recorded against cancelled invoices.
              </p>
            </div>
          ) : (
            <PaymentCard
              key={invoice._id}
              invoice={invoice}
              onPaymentSuccess={handlePaymentSuccess}
            />
          )}
          {/* Status management */}

          {availableStatuses.length > 0 && (
            <form
              onSubmit={handleStatusUpdate}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm"
            >
              <div>
                <h2 className="font-bold text-lg">Update invoice status</h2>

                <p className="text-xs text-slate-500 mt-2">
                  Manage the current invoice lifecycle.
                </p>
              </div>

              {/* Select status */}

              <div>
                <label
                  htmlFor="invoiceStatus"
                  className="block text-sm font-medium mb-2"
                >
                  New status
                </label>

                <select
                  id="invoiceStatus"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm capitalize"
                  required
                >
                  <option value="">Select status</option>

                  {availableStatuses.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status update reason */}

              <Input
                label="Reason"
                placeholder="Reason for status change"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />

              {/* Update button */}

              <Button
                type="submit"
                variant="secondary"
                loading={updating}
                disabled={updating}
                className="w-full"
              >
                {updating ? "Updating status..." : "Update status"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetails;
