
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FileText,
  Wallet,
  Clock,
  Layers,
  Download,
  Printer,
  ChartColumn,
  Coins,
  Users,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  reportAPI,
  customerAPI,
} from "../services/api";

import {
  formatCurrency,
  formatDate,
  formatNumber,
} from "../utils/formatters";

import {
  exportFinancialSummary,
  exportInvoiceReport,
} from "../utils/exportReport";

import { useAuth } from "../context/AuthContext";

import Button from "../components/common/Button";

import Loader from "../components/common/Loader";

import StatCard from "../components/dashboard/StatCard";

import BillingChart from "../components/dashboard/BillingChart";

import ReportFilters from "../components/reports/ReportFilters";

import ReportTable from "../components/reports/ReportTable";

// ============================================
// DEFAULT FILTERS
// ============================================

const getDefaultFilters = () => {
  const now = new Date();

  const firstDay = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      1
    )
  );

  return {
    startDate:
      firstDay.toISOString().slice(0, 10),

    endDate:
      now.toISOString().slice(0, 10),

    currency: "INR",

    customerId: "",
  };
};

const MAX_EXPORT_RECORDS = 5000;

// ============================================
// REPORTS PAGE
// ============================================

const Reports = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const exportLock = useRef(false);

  const [filters, setFilters] =
    useState(getDefaultFilters);

  const [appliedFilters, setAppliedFilters] =
    useState(getDefaultFilters);

  const [customers, setCustomers] =
    useState([]);

  const [report, setReport] =
    useState(null);

  const [invoices, setInvoices] =
    useState([]);

  const [status, setStatus] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [pagination, setPagination] =
    useState({
      total: 0,
      page: 1,
      totalPages: 1,
    });

  const [loading, setLoading] =
    useState(true);

  const [tableLoading, setTableLoading] =
    useState(true);

  const [exporting, setExporting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [tableError, setTableError] =
    useState("");

  const [refresh, setRefresh] =
    useState(0);

  // ==========================================
  // FETCH ALL CUSTOMERS
  // ==========================================

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    const fetchCustomers = async () => {
      try {
        let currentPage = 1;

        const records = [];

        while (active) {
          const { data } =
            await customerAPI.getAll({
              page: currentPage,
              limit: 100,
            });

          records.push(
            ...(data.customers || [])
          );

          if (
            currentPage >=
            data.pagination.totalPages
          ) {
            break;
          }

          currentPage++;
        }

        if (active) {
          setCustomers(records);
        }
      } catch (error) {
        if (active) {
          toast.error(
            "Could not load customer filters"
          );
        }
      }
    };

    fetchCustomers();

    return () => {
      active = false;
    };
  }, [isAdmin]);

  // ==========================================
  // FETCH FINANCIAL REPORT
  // ==========================================

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    const fetchReport = async () => {
      setLoading(true);

      setError("");

      try {
        const { data } =
          await reportAPI.getFinancialReport(
            appliedFilters
          );

        if (
          data.success !== true ||
          !data.data
        ) {
          throw new Error(
            data.message ||
            "Could not generate report"
          );
        }

        if (active) {
          setReport(data.data);
        }
      } catch (error) {
        if (active) {
          setReport(null);

          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      active = false;
    };
  }, [
    isAdmin,
    appliedFilters,
    refresh,
  ]);

  // ==========================================
  // FETCH REPORT INVOICES
  // ==========================================

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    const fetchInvoices = async () => {
      setTableLoading(true);

      setTableError("");

      try {
        const { data } =
          await reportAPI.getInvoiceReport({
            ...appliedFilters,

            status,

            page,

            limit: 20,
          });

        if (active) {
          setInvoices(data.invoices || []);

          setPagination(data.pagination);

          const lastPage = Math.max(
            data.pagination.totalPages,
            1
          );

          if (page > lastPage) {
            setPage(lastPage);
          }
        }
      } catch (error) {
        if (active) {
          setInvoices([]);

          setTableError(error.message);
        }
      } finally {
        if (active) {
          setTableLoading(false);
        }
      }
    };

    fetchInvoices();

    return () => {
      active = false;
    };
  }, [
    isAdmin,
    appliedFilters,
    status,
    page,
    refresh,
  ]);

  // ==========================================
  // HANDLE FILTER CHANGE
  // ==========================================

  const handleFilterChange = (
    field,
    value
  ) => {
    setFilters((previous) => ({
      ...previous,

      [field]: value,
    }));
  };

  // ==========================================
  // GENERATE REPORT
  // ==========================================

  const generateReport = () => {
    if (
      !filters.startDate ||
      !filters.endDate
    ) {
      toast.error(
        "Please select a valid date range"
      );

      return;
    }

    if (
      filters.startDate >
      filters.endDate
    ) {
      toast.error(
        "Start date cannot be after end date"
      );

      return;
    }

    const days =
      (
        new Date(filters.endDate).getTime() -
        new Date(filters.startDate).getTime()
      ) /
      86400000 + 1;

    if (days > 366) {
      toast.error(
        "Please select a maximum of 366 days"
      );

      return;
    }

    setLoading(true);

    setTableLoading(true);

    setPage(1);

    setAppliedFilters({
      ...filters,
    });
  };

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const resetFilters = () => {
    const defaults = getDefaultFilters();

    setLoading(true);

    setTableLoading(true);

    setFilters(defaults);

    setAppliedFilters(defaults);

    setPage(1);

    setStatus("");
  };

  // ==========================================
  // EXPORT SUMMARY
  // ==========================================

  const handleSummaryExport = () => {
    try {
      exportFinancialSummary(report);

      toast.success(
        "Financial report exported"
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  // ==========================================
  // EXPORT ALL FILTERED INVOICES
  // ==========================================

  const handleInvoiceExport = async () => {
    if (exportLock.current) return;

    exportLock.current = true;

    setExporting(true);

    try {
      const exportFilters = {
        ...appliedFilters,
        status,
      };

      const { data } =
        await reportAPI.getInvoiceReport({
          ...exportFilters,
          page: 1,
          limit: 100,
        });

      if (
        data.pagination.total >
        MAX_EXPORT_RECORDS
      ) {
        throw new Error(
          "Narrow your filters to export 5000 invoices or fewer"
        );
      }

      const records = new Map();

      data.invoices.forEach((invoice) => {
        records.set(invoice._id, invoice);
      });

      const totalPages =
        data.pagination.totalPages;

      for (
        let currentPage = 2;
        currentPage <= totalPages;
        currentPage++
      ) {
        const response =
          await reportAPI.getInvoiceReport({
            ...exportFilters,
            page: currentPage,
            limit: 100,
          });

        response.data.invoices.forEach(
          (invoice) => {
            records.set(
              invoice._id,
              invoice
            );
          }
        );
      }

      const allInvoices = [
        ...records.values(),
      ];

      exportInvoiceReport(
        allInvoices,
        exportFilters
      );

      toast.success(
        `${allInvoices.length} invoices exported`
      );
    } catch (error) {
      toast.error(error.message);
    } finally {
      exportLock.current = false;

      setExporting(false);
    }
  };

  // ==========================================
  // ACCESS CONTROL
  // ==========================================

  if (!isAdmin) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

        <ShieldCheck
          size={50}
          className="mx-auto text-indigo-500"
        />

        <h2 className="text-xl font-bold mt-5">
          Administrator access required
        </h2>

        <p className="text-sm text-slate-500 mt-3">
          Only workspace administrators
          can generate financial reports.
        </p>

      </section>
    );
  }

  // ==========================================
  // REPORT DATA
  // ==========================================

  const currency =
    report?.currency ||
    appliedFilters.currency;

  const summary =
    report?.summary || {};

  const cards = [
    {
      title: "Total billed",

      value: formatCurrency(
        summary.totalBilled || 0,
        currency
      ),

      icon: FileText,

      color: "indigo",

      description:
        "Billed invoices created in period",
    },

    {
      title: "Total collected",

      value: formatCurrency(
        summary.totalCollected || 0,
        currency
      ),

      icon: Wallet,

      color: "emerald",

      description:
        "Current paid amount of period invoices",
    },

    {
      title: "Outstanding",

      value: formatCurrency(
        summary.outstanding || 0,
        currency
      ),

      icon: Clock,

      color: "amber",

      description:
        "Current unpaid amount of period invoices",
    },

    {
      title: "Total invoices",

      value: formatNumber(
        summary.totalInvoices || 0
      ),

      icon: Layers,

      color: "blue",

      description:
        "All invoice statuses in period",
    },
  ];

  const selectedCustomer = customers.find(
    (customer) =>
      customer._id ===
      appliedFilters.customerId
  );

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div
      id="financial-report"
      className="space-y-7"
    >

      {/* PAGE HEADER */}

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Financial reports
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Generate, analyze and export
            your organization's financial records.
          </p>

        </div>

        <div className="print:hidden flex flex-wrap gap-3">

          <Button
            variant="secondary"
            disabled={loading}
            onClick={() =>
              setRefresh(
                (previous) => previous + 1
              )
            }
          >

            <RefreshCw size={17} />

            Refresh

          </Button>

          <Button
            variant="secondary"
            disabled={
              loading ||
              tableLoading ||
              Boolean(tableError) ||
              !report
            }
            onClick={() => window.print()}
          >

            <Printer size={18} />

            Print report

          </Button>

          <Button
            disabled={loading || !report}
            onClick={handleSummaryExport}
          >

            <Download size={18} />

            Export summary

          </Button>

        </div>

      </div>

      {/* REPORT BANNER */}

      <section className="print:hidden relative overflow-hidden rounded-2xl bg-linear-to-r from-slate-950 to-indigo-700 text-white p-6 sm:p-8">

        <div className="absolute -right-20 -top-24 w-80 h-80 rounded-full bg-white/5" />

        <div className="relative flex items-center justify-between gap-5">

          <div>

            <p className="text-xs font-semibold tracking-widest text-indigo-300">
              LEDGERGUARD REPORTING
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold mt-4">
              Financial clarity.
              Better decisions.
            </h2>

            <p className="max-w-xl text-sm text-indigo-100 leading-relaxed mt-4">
              Analyze invoice performance,
              review payment activity and
              generate currency-specific
              business reports.
            </p>

          </div>

          <div className="hidden md:flex w-24 h-24 rounded-3xl bg-white/10 items-center justify-center shrink-0">

            <ChartColumn size={48} />

          </div>

        </div>

      </section>

      {/* REPORT FILTERS */}

      <ReportFilters
        filters={filters}
        customers={customers}
        onChange={handleFilterChange}
        onGenerate={generateReport}
        onReset={resetFilters}
        loading={loading}
      />

      {loading ? (

        <Loader />

      ) : error ? (

        <section className="bg-white rounded-2xl border border-red-200 p-6">

          <div className="flex items-start gap-3">

            <AlertCircle
              size={24}
              className="text-red-600 shrink-0"
            />

            <div>

              <h2 className="font-bold text-red-700">
                Report generation failed
              </h2>

              <p className="text-sm text-red-600 mt-3">
                {error}
              </p>

              <Button
                className="mt-5"
                onClick={generateReport}
              >
                Try again
              </Button>

            </div>

          </div>

        </section>

      ) : report && (

        <>

          {/* APPLIED FILTERS */}

          <section className="bg-white border border-slate-200 rounded-xl p-5">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>

                <h2 className="font-bold">
                  Report period
                </h2>

                <p className="text-sm text-slate-500 mt-2">

                  {appliedFilters.startDate}

                  {" — "}

                  {appliedFilters.endDate}

                </p>

              </div>

              <div className="text-sm text-slate-500">

                Customer:{" "}

                <span className="font-semibold text-slate-700">

                  {selectedCustomer?.name ||
                    appliedFilters.customerId ||
                    "All customers"}

                </span>

              </div>

              <span className="rounded-lg bg-indigo-50 text-indigo-700 px-3 py-2 font-semibold text-xs">

                {currency}

              </span>

            </div>

          </section>

          {/* FOUR KPI CARDS IN ONE ROW */}

          <section className="space-y-4">

            <div>

              <h2 className="text-xl font-bold">
                Financial summary
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Current status of invoices created
                during the selected period.
              </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              {cards.map((card) => (

                <StatCard
                  key={card.title}
                  {...card}
                />

              ))}

            </div>

          </section>

          {/* PAYMENT ACTIVITY */}

          <section className="space-y-4">

            <div>

              <h2 className="text-xl font-bold">
                Payment activity
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Completed financial events recorded
                during the selected dates.
              </p>

            </div>

            <div className="grid sm:grid-cols-3 gap-4">

              {[
                {
                  title: "Payments received",

                  value:
                    report.paymentActivity
                      .received.amount,

                  count:
                    report.paymentActivity
                      .received.count,

                  color: "text-emerald-600",
                },

                {
                  title: "Refund events",

                  value:
                    report.paymentActivity
                      .refunded.amount,

                  count:
                    report.paymentActivity
                      .refunded.count,

                  color: "text-amber-600",
                },

                {
                  title: "Reversal events",

                  value:
                    report.paymentActivity
                      .reversed.amount,

                  count:
                    report.paymentActivity
                      .reversed.count,

                  color: "text-red-600",
                },

              ].map((item) => (

                <article
                  key={item.title}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                >

                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>

                  <h3 className={`font-extrabold text-2xl mt-3 break-words ${item.color}`}>

                    {formatCurrency(
                      item.value,
                      currency
                    )}

                  </h3>

                  <p className="text-xs text-slate-400 mt-3">
                    {item.count} recorded events
                  </p>

                </article>

              ))}

            </div>

          </section>

          {/* MONTHLY BILLING CHART */}

          <BillingChart
            data={report.monthlyData}
            currency={currency}
          />

          {/* COLLECTION RATE */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <div className="flex items-center justify-between gap-4">

              <div>

                <h2 className="font-bold text-lg">
                  Collection performance
                </h2>

                <p className="text-xs text-slate-500 mt-2">
                  Current payment percentage
                  of billed period invoices
                </p>

              </div>

              <h3 className="text-3xl font-extrabold text-emerald-600">

                {summary.collectionRate || 0}%

              </h3>

            </div>

            <div className="w-full h-3 rounded-full bg-slate-100 mt-6 overflow-hidden">

              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      summary.collectionRate || 0
                    )
                  )}%`,
                }}
              />

            </div>

            <div className="flex justify-between gap-4 text-xs text-slate-500 mt-3">

              <span>
                Collected
              </span>

              <span>
                100%
              </span>

            </div>

          </section>

          {/* CURRENCY-WISE REPORT */}

          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

            <div className="p-5 sm:p-6 flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

                <Coins size={23} />

              </div>

              <div>

                <h2 className="font-bold text-lg">
                  Currency-wise financial report
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  All currencies within the report dates
                </p>

              </div>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left whitespace-nowrap">

                <thead className="bg-slate-50 text-slate-500">

                  <tr>

                    {[
                      "Currency",
                      "Invoices",
                      "Total billed",
                      "Collected",
                      "Outstanding",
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

                  {report.currencySummary.map(
                    (item) => (

                      <tr key={item.currency}>

                        <td className="px-5 py-5">

                          <span className="bg-indigo-50 text-indigo-700 rounded-lg px-3 py-1.5 text-xs font-bold">

                            {item.currency}

                          </span>

                        </td>

                        <td className="px-5 py-5">

                          {item.invoiceCount}

                        </td>

                        <td className="px-5 py-5 font-semibold">

                          {formatCurrency(
                            item.billed,
                            item.currency
                          )}

                        </td>

                        <td className="px-5 py-5 font-semibold text-emerald-600">

                          {formatCurrency(
                            item.collected,
                            item.currency
                          )}

                        </td>

                        <td className="px-5 py-5 font-semibold text-amber-600">

                          {formatCurrency(
                            item.outstanding,
                            item.currency
                          )}

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

            {report.currencySummary.length === 0 && (

              <p className="p-8 text-center text-sm text-slate-500">
                No financial records found.
              </p>

            )}

          </section>

          {/* CUSTOMER-WISE REPORT */}

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">

            <div className="p-5 sm:p-6 flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">

                <Users size={23} />

              </div>

              <div>

                <h2 className="font-bold text-lg">
                  Customer-wise report
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Top 100 customers by billed amount
                </p>

              </div>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm whitespace-nowrap">

                <thead className="bg-slate-50 text-slate-500">

                  <tr>

                    {[
                      "Customer",
                      "Invoices",
                      "Total billed",
                      "Paid amount",
                      "Outstanding",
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

                  {report.customerSummary.map(
                    (customer) => (

                      <tr
                        key={customer.customerId}
                      >

                        <td className="px-5 py-5 font-semibold">

                          {customer.customerName ||
                            "Customer"}

                        </td>

                        <td className="px-5 py-5">

                          {customer.invoiceCount}

                        </td>

                        <td className="px-5 py-5 font-semibold">

                          {formatCurrency(
                            customer.billed,
                            currency
                          )}

                        </td>

                        <td className="px-5 py-5 text-emerald-600 font-semibold">

                          {formatCurrency(
                            customer.collected,
                            currency
                          )}

                        </td>

                        <td className="px-5 py-5 text-amber-600 font-semibold">

                          {formatCurrency(
                            customer.outstanding,
                            currency
                          )}

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

            {report.customerSummary.length === 0 && (

              <p className="text-center text-sm text-slate-500 py-10">
                No customer billing records found.
              </p>

            )}

          </section>

          {/* INVOICE REPORT HEADER */}

          <div className="print:hidden flex items-center justify-between gap-3">

            <h2 className="text-xl font-bold">
              Detailed invoice records
            </h2>

            <Button
              variant="secondary"
              loading={exporting}
              disabled={
                tableLoading ||
                Boolean(tableError) ||
                pagination.total === 0
              }
              onClick={handleInvoiceExport}
            >

              <Download size={18} />

              Export invoices

            </Button>

          </div>

          {/* INVOICE TABLE */}

          {tableLoading ? (

            <Loader />

          ) : tableError ? (

            <div className="bg-white border border-red-200 rounded-xl p-5 text-sm text-red-600">

              {tableError}

            </div>

          ) : (

            <>

              <p className="hidden print:block text-xs">
                Printed invoice records:
                page {pagination.page} of{" "}
                {Math.max(
                  pagination.totalPages,
                  1
                )}.
                The CSV export contains all
                matching invoice pages.
              </p>

              <ReportTable
                invoices={invoices}
                pagination={pagination}
                status={status}
                onStatusChange={(value) => {
                  setTableLoading(true);
                  setStatus(value);
                  setPage(1);
                }}
                onPageChange={(value) => {
                  setTableLoading(true);
                  setPage(value);
                }}
              />

            </>

          )}

          {/* REPORT FOOTER */}

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 py-4">

            <p>
              Generated by LedgerGuard
            </p>

            <p>

              Report generated:{" "}

              {formatDate(report.generatedAt)}

            </p>

          </div>

        </>

      )}

    </div>
  );
};

export default Reports;
