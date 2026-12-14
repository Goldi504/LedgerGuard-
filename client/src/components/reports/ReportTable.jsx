import { Link } from "react-router-dom";

import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import StatusBadge from "../common/StatusBadge";

import Button from "../common/Button";

const ReportTable = ({
  invoices = [],
  pagination,
  status,
  onStatusChange,
  onPageChange,
}) => {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">

            <FileText size={22} />

          </div>

          <div>

            <h2 className="font-bold text-lg">
              Invoice report
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              {pagination.total} matching invoices
            </p>

          </div>

        </div>

        <select
          value={status}
          aria-label="Filter report invoice status"
          onChange={(e) =>
            onStatusChange(e.target.value)
          }
          className="print:hidden border border-slate-200 rounded-xl bg-white px-4 py-3 text-sm"
        >

          <option value="">
            All statuses
          </option>

          <option value="paid">
            Paid
          </option>

          <option value="pending">
            Pending
          </option>

          <option value="overdue">
            Overdue
          </option>

          <option value="draft">
            Draft
          </option>

          <option value="cancelled">
            Cancelled
          </option>

        </select>

      </div>

      {/* Invoice table */}

      <div className="overflow-x-auto">

        <table className="w-full text-left text-sm whitespace-nowrap">

          <thead className="bg-slate-50 text-slate-500">

            <tr>

              {[
                "Invoice",
                "Customer",
                "Created date",
                "Due date",
                "Amount",
                "Status",
              ].map((heading) => (

                <th
                  key={heading}
                  className="px-5 py-4 font-medium"
                >
                  {heading}
                </th>

              ))}

              <th className="print:hidden px-5 py-4 font-medium">
                Action
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {invoices.map((invoice) => (

              <tr
                key={invoice._id}
                className="hover:bg-slate-50"
              >

                <td className="px-5 py-5 font-semibold">

                  {invoice.invoiceNumber}

                </td>

                <td className="px-5 py-5">

                  {invoice.customerName || "Customer"}

                </td>

                <td className="px-5 py-5 text-slate-500">

                  {formatDate(invoice.createdAt)}

                </td>

                <td className="px-5 py-5 text-slate-500">

                  {formatDate(invoice.dueDate)}

                </td>

                <td className="px-5 py-5 font-bold">

                  {formatCurrency(
                    invoice.total,
                    invoice.currency
                  )}

                </td>

                <td className="px-5 py-5">

                  <StatusBadge
                    status={invoice.status}
                  />

                </td>

                <td className="print:hidden px-5 py-5">

                  <Link
                    to={`/invoices/${invoice._id}`}
                    className="inline-flex items-center gap-1 text-indigo-600 font-semibold text-xs hover:underline"
                  >

                    View invoice

                    <ArrowUpRight size={15} />

                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* Empty state */}

      {invoices.length === 0 && (

        <div className="text-center py-16">

          <FileText
            size={44}
            className="mx-auto text-slate-300"
          />

          <h3 className="font-bold mt-4">
            No invoices found
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Try selecting another date range.
          </p>

        </div>

      )}

      {/* Pagination */}

      <div className="print:hidden flex items-center justify-between gap-3 p-5 border-t border-slate-100">

        <p className="text-sm text-slate-500">

          Page {pagination.page} of{" "}

          {Math.max(pagination.totalPages, 1)}

        </p>

        <div className="flex gap-2">

          <Button
            variant="secondary"
            disabled={pagination.page <= 1}
            onClick={() =>
              onPageChange(pagination.page - 1)
            }
          >

            <ChevronLeft size={18} />

          </Button>

          <Button
            variant="secondary"
            disabled={
              pagination.page >= pagination.totalPages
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

export default ReportTable;