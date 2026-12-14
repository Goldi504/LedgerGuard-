import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  Search,
  FileText,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

import { invoiceAPI } from "../../services/api";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;

    const fetchInvoices = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await invoiceAPI.getAll({
          page,
          limit: 20,
          ...(status ? { status } : {}),
        });

        if (!active) return;

        setInvoices(data.invoices);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        if (active) setError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInvoices();

    return () => {
      active = false;
    };
  }, [page, status]);

  const filteredInvoices = invoices.filter((invoice) =>
    `${invoice.invoiceNumber}
     ${invoice.customerName || ""}
     ${invoice.customerEmail || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Invoices
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Create, monitor and manage customer invoices.
          </p>
        </div>

        <Link
          to="/invoices/new"
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl px-5 py-3 text-sm font-semibold text-white"
        >
          <Plus size={19} />
          Create invoice
        </Link>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Filters */}

        <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              aria-label="Search current invoice page"
              placeholder="Search this page..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            aria-label="Invoice status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border border-slate-200 rounded-xl px-4 py-3 bg-white text-sm"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <Loader />
        ) : error ? (
          <div className="p-6 text-sm text-red-600">
            {error}
          </div>
        ) : (
          <>
            {/* Invoice table */}

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-y border-slate-100 text-slate-500">
                  <tr>
                    {[
                      "Invoice number",
                      "Customer",
                      "Due date",
                      "Amount",
                      "Status",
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
                  {filteredInvoices.map((invoice) => (
                    <tr
                      key={invoice._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                            <FileText size={18} />
                          </div>

                          <span className="font-semibold">
                            {invoice.invoiceNumber}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-medium">
                          {invoice.customerName ||
                            invoice.customerId}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          {invoice.customerEmail}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-slate-500">
                        {formatDate(invoice.dueDate)}
                      </td>

                      <td className="px-5 py-5 font-semibold">
                        {formatCurrency(
                          invoice.total,
                          invoice.currency
                        )}
                      </td>

                      <td className="px-5 py-5">
                        <StatusBadge status={invoice.status} />
                      </td>

                      <td className="px-5 py-5">
                        <Link
                          to={`/invoices/${invoice._id}`}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600"
                        >
                          View
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!filteredInvoices.length && (
              <div className="text-center py-16">
                <FileText
                  size={42}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 font-semibold">
                  No invoices found
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  Create an invoice or change your filters.
                </p>
              </div>
            )}

            {/* Pagination */}

            <div className="border-t border-slate-100 p-5 flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-500">
                Page {page} of {Math.max(totalPages, 1)}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </Button>

                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Invoices;