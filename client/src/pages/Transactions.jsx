
import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import {
  Download,
  RefreshCw,
  Receipt,
  Wallet,
  ArrowLeftRight,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  transactionAPI,
} from "../services/api";

import {
  formatCurrency,
} from "../utils/formatters";

import {
  exportTransactionsCSV,
} from "../utils/exportCSV";

import Button from "../components/common/Button";

import Loader from "../components/common/Loader";

import StatCard from "../components/dashboard/StatCard";

import TransactionFilters
  from "../components/transactions/TransactionFilters";

import TransactionTable
  from "../components/transactions/TransactionTable";

import TransactionDetails
  from "../components/transactions/TransactionDetails";

// ============================================
// DEFAULT FILTERS
// ============================================

const DEFAULT_FILTERS = {
  search: "",
  type: "",
  status: "",
  currency: "",
  startDate: "",
  endDate: "",
};

const MAX_EXPORT_RECORDS = 5000;

// ============================================
// TRANSACTIONS PAGE
// ============================================

const Transactions = () => {

  const exportingRef = useRef(false);

  const [transactions, setTransactions] =
    useState([]);

  const [summary, setSummary] =
    useState([]);

  const [filters, setFilters] =
    useState(DEFAULT_FILTERS);

  const [page, setPage] =
    useState(1);

  const [pagination, setPagination] =
    useState({
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    });

  const [loading, setLoading] =
    useState(true);

  const [exporting, setExporting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [
    selectedTransaction,
    setSelectedTransaction,
  ] = useState(null);

  const [refresh, setRefresh] =
    useState(0);

  // ==========================================
  // FETCH TRANSACTIONS AND SUMMARY
  // ==========================================

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    // Debounce search requests.

    const timeout = setTimeout(async () => {

      if (
        filters.startDate &&
        filters.endDate &&
        filters.startDate > filters.endDate
      ) {
        if (active) {
          setError(
            "Start date cannot be after end date"
          );

          setLoading(false);
        }

        return;
      }

      try {

        const [
          transactionResponse,
          summaryResponse,
        ] = await Promise.all([

          transactionAPI.getAll({
            ...filters,
            page,
            limit: 20,
          }),

          transactionAPI.getSummary(
            filters
          ),

        ]);

        if (!active) return;

        const transactionData =
          transactionResponse.data;

        setTransactions(
          transactionData.transactions || []
        );

        setPagination(
          transactionData.pagination
        );

        setSummary(
          summaryResponse.data.summary || []
        );

        const lastPage = Math.max(
          transactionData.pagination.totalPages,
          1
        );

        if (page > lastPage) {
          setPage(lastPage);
        }

      } catch (error) {

        if (active) {
          setError(
            error.message ||
              "Unable to load transactions"
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
    };

  }, [filters, page, refresh]);

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const handleFilterChange = (
    field,
    value
  ) => {

    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPage(1);

  };

  const resetFilters = () => {

    setFilters({
      ...DEFAULT_FILTERS,
    });

    setPage(1);

  };

  const reloadTransactions = () => {

    setRefresh(
      (previous) => previous + 1
    );

  };

  // ==========================================
  // EXPORT FILTERED TRANSACTIONS
  // ==========================================

  const handleExport = async () => {

    if (exportingRef.current) return;

    exportingRef.current = true;

    setExporting(true);

    try {

      const exportFilters = {
        ...filters,
      };

      const firstResponse =
        await transactionAPI.getAll({
          ...exportFilters,
          page: 1,
          limit: 100,
        });

      const firstPage =
        firstResponse.data;

      if (firstPage.pagination.total === 0) {

        throw new Error(
          "No transactions available for export"
        );

      }

      if (
        firstPage.pagination.total >
        MAX_EXPORT_RECORDS
      ) {

        throw new Error(
          "Please narrow your filters to export 5000 records or fewer"
        );

      }

      const records = new Map();

      firstPage.transactions.forEach(
        (transaction) => {

          records.set(
            transaction._id,
            transaction
          );

        }
      );

      const totalPages =
        firstPage.pagination.totalPages;

      // Export all filtered pages.

      for (
        let currentPage = 2;
        currentPage <= totalPages;
        currentPage++
      ) {

        const { data } =
          await transactionAPI.getAll({
            ...exportFilters,
            page: currentPage,
            limit: 100,
          });

        data.transactions.forEach(
          (transaction) => {

            records.set(
              transaction._id,
              transaction
            );

          }
        );

      }

      const allTransactions = [
        ...records.values(),
      ];

      exportTransactionsCSV(
        allTransactions
      );

      toast.success(
        `${allTransactions.length} transactions exported successfully`
      );

    } catch (error) {

      toast.error(error.message);

    } finally {

      exportingRef.current = false;

      setExporting(false);

    }
  };

  // ==========================================
  // CLOSE DETAILS PANEL
  // ==========================================

  const closeDetails = useCallback(() => {

    setSelectedTransaction(null);

  }, []);

  // ==========================================
  // CALCULATE TOTAL TRANSACTION COUNT
  // ==========================================

  const totalTransactions =
    summary.reduce(
      (total, item) =>
        total +
        Number(item.totalTransactions || 0),
      0
    );

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div className="space-y-7">

      {/* ====================================
          PAGE HEADER
      ==================================== */}

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">

        <div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Transactions
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Monitor, search and export financial activity.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <Button
            variant="secondary"
            onClick={reloadTransactions}
            disabled={loading}
          >

            <RefreshCw size={18} />

            Refresh

          </Button>

          <Button
            onClick={handleExport}
            loading={exporting}
            disabled={
              loading ||
              Boolean(error) ||
              pagination.total === 0
            }
          >

            <Download size={18} />

            {exporting
              ? "Exporting..."
              : "Export CSV"}

          </Button>

        </div>

      </div>

      {/* ====================================
          FINANCIAL LEDGER BANNER
      ==================================== */}

      <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-slate-900 to-indigo-800 p-6 sm:p-8 text-white">

        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/5" />

        <div className="relative flex items-start gap-4">

          <div className="hidden sm:flex w-14 h-14 shrink-0 rounded-2xl bg-white/10 items-center justify-center">

            <ShieldCheck size={30} />

          </div>

          <div>

            <p className="text-xs text-indigo-300 font-semibold tracking-widest">
              FINANCIAL AUDIT LEDGER
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold mt-3">
              Every transaction accounted for.
            </h2>

            <p className="text-sm text-indigo-100 mt-3 max-w-xl leading-relaxed">
              Review recorded invoices and payments
              in a tenant-isolated, read-only
              financial workspace.
            </p>

          </div>

        </div>

      </section>

      {/* ====================================
          ADVANCED FILTERS
      ==================================== */}

      <TransactionFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={resetFilters}
      />

      {loading ? (

        <Loader />

      ) : error ? (

        <div
          role="alert"
          className="rounded-2xl bg-white border border-red-200 p-6"
        >

          <h3 className="font-bold text-red-700">
            Could not load transactions
          </h3>

          <p className="text-sm text-red-600 mt-3">
            {error}
          </p>

          <Button
            onClick={reloadTransactions}
            className="mt-5"
          >
            Try again
          </Button>

        </div>

      ) : (

        <>

          {/* ==================================
              TOTAL TRANSACTIONS
          ================================== */}

          <div className="max-w-sm">

            <StatCard
              title="Total transactions"
              value={totalTransactions.toLocaleString("en-IN")}
              icon={ArrowLeftRight}
              color="blue"
              description="Matching the current filters"
            />

          </div>

          {/* ==================================
              CURRENCY-WISE SUMMARY
          ================================== */}

          <section className="space-y-5">

            <div>

              <h2 className="text-xl font-bold">
                Financial summary
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Recorded amounts grouped by currency
                using the current filters.
              </p>

            </div>

            {summary.length === 0 ? (

              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">

                No financial activity matches
                your selected filters.

              </div>

            ) : summary.map((item) => (

              <div
                key={item.currency}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
              >

                <div className="flex justify-between items-center mb-5">

                  <span className="bg-indigo-50 text-indigo-700 rounded-lg px-3 py-2 text-xs font-bold">

                    {item.currency}

                  </span>

                  <span className="text-xs text-slate-500">

                    {item.totalTransactions} transactions

                  </span>

                </div>

                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">

                  <StatCard
                    title="Invoices created"
                    value={formatCurrency(
                      item.invoiceCreatedAmount,
                      item.currency
                    )}
                    icon={Receipt}
                    color="indigo"
                    description="Recorded invoice creation events"
                  />

                  <StatCard
                    title="Payments received"
                    value={formatCurrency(
                      item.paymentsReceived,
                      item.currency
                    )}
                    icon={Wallet}
                    color="emerald"
                    description="Completed payment events"
                  />

                  <StatCard
                    title="Refunds issued"
                    value={formatCurrency(
                      item.refunds,
                      item.currency
                    )}
                    icon={RotateCcw}
                    color="amber"
                    description="Recorded refund events"
                  />

                  <StatCard
                    title="Payments reversed"
                    value={formatCurrency(
                      item.reversedPayments,
                      item.currency
                    )}
                    icon={ArrowLeftRight}
                    color="blue"
                    description="Recorded reversal events"
                  />

                </div>

              </div>

            ))}

          </section>

          {/* ==================================
              TRANSACTION TABLE
          ================================== */}

          <TransactionTable
            transactions={transactions}
            pagination={pagination}
            onPageChange={setPage}
            onView={setSelectedTransaction}
          />

        </>

      )}

      {/* ====================================
          TRANSACTION DETAILS PANEL
      ==================================== */}

      {selectedTransaction && (

        <TransactionDetails
          key={selectedTransaction}
          transactionId={selectedTransaction}
          onClose={closeDetails}
        />

      )}

    </div>
  );
};

export default Transactions;
