import { useEffect, useState } from "react";

import {
  FileText,
  Wallet,
  Clock,
  Layers,
  Plus,
  RefreshCw,
  CalendarDays,
  Coins,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import { dashboardAPI } from "../services/api";

import { useAuth } from "../context/AuthContext";

import { formatCurrency, formatNumber } from "../utils/formatters";

// Common components

import Button from "../components/common/Button";
import Loader from "../components/common/Loader";

// Dashboard components

import StatCard from "../components/dashboard/StatCard";

import RevenueChart from "../components/dashboard/RevenueChart";

import BillingChart from "../components/dashboard/BillingChart";

import InvoiceStatusChart from "../components/dashboard/InvoiceStatusChart";

import CollectionRate from "../components/dashboard/CollectionRate";

import TopCustomers from "../components/dashboard/TopCustomers";

import RecentTransactions from "../components/dashboard/RecentTransactions";

// ============================================
// CONSTANTS
// ============================================

const CURRENCIES = [
  {
    value: "INR",
    label: "INR — Indian Rupee",
  },
  {
    value: "USD",
    label: "USD — US Dollar",
  },
  {
    value: "EUR",
    label: "EUR — Euro",
  },
  {
    value: "GBP",
    label: "GBP — British Pound",
  },
  {
    value: "JPY",
    label: "JPY — Japanese Yen",
  },
];

const PERIODS = [
  {
    value: 3,
    label: "Last 3 months",
  },
  {
    value: 6,
    label: "Last 6 months",
  },
  {
    value: 12,
    label: "Last 12 months",
  },
];

// ============================================
// DASHBOARD COMPONENT
// ============================================

const Dashboard = () => {
  const { user } = useAuth();

  const [currency, setCurrency] = useState("INR");

  const [months, setMonths] = useState(6);

  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [lastUpdated, setLastUpdated] = useState(null);

  // ==========================================
  // FETCH DASHBOARD ANALYTICS
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await dashboardAPI.getAnalytics({
          currency,
          months,
        });

        if (data.success !== true || !data.data) {
          throw new Error(data.message || "Unable to load dashboard analytics");
        }

        if (active) {
          setAnalytics(data.data);

          setLastUpdated(new Date());
        }
      } catch (error) {
        if (active) {
          setError(error.message || "Could not load dashboard analytics");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      active = false;
    };
  }, [currency, months, refresh]);

  // ==========================================
  // REFRESH DASHBOARD
  // ==========================================

  const refreshDashboard = () => {
    setRefresh((previous) => previous + 1);
  };

  // ==========================================
  // DASHBOARD DATA
  // ==========================================

  const kpis = analytics?.kpis || {
    totalBilled: 0,

    totalCollected: 0,

    totalOutstanding: 0,

    totalInvoices: 0,

    overdueAmount: 0,

    collectionRate: 0,
  };

  const periodTotals = analytics?.periodTotals || {
    billed: 0,

    collected: 0,

    invoices: 0,
  };

  const monthlyData = analytics?.monthlyData || [];

  const invoiceStatus = analytics?.invoiceStatus || [];

  const topCustomers = analytics?.topCustomers || [];

  const recentTransactions = analytics?.recentTransactions || [];

  // ==========================================
  // KPI CARDS
  // ==========================================

  const cards = [
    {
      title: "Total billed",

      value: formatCurrency(kpis.totalBilled, currency),

      icon: FileText,

      color: "indigo",

      description: "Current billed invoice amount",
    },

    {
      title: "Total collected",

      value: formatCurrency(kpis.totalCollected, currency),

      icon: Wallet,

      color: "emerald",

      description: "Current paid invoice amount",
    },

    {
      title: "Outstanding",

      value: formatCurrency(kpis.totalOutstanding, currency),

      icon: Clock,

      color: "amber",

      description: "Pending and overdue invoices",
    },

    {
      title: "Total invoices",

      value: formatNumber(kpis.totalInvoices),

      icon: Layers,

      color: "blue",

      description: `All ${currency} invoice statuses`,
    },
  ];

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",

    day: "numeric",

    month: "long",

    year: "numeric",
  });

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
          <p className="text-sm text-slate-500 mb-2">{today}</p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Financial overview
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Welcome back, {user?.name?.split(" ")[0] || "there"}. Monitor your
            business performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            onClick={refreshDashboard}
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>

          <Link
            to="/invoices/new"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus size={19} />
            New invoice
          </Link>
        </div>
      </div>

      {/* ====================================
          WELCOME BANNER
      ==================================== */}

      <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-slate-950 via-indigo-950 to-indigo-700 p-6 sm:p-9 text-white">
        {/* Decorative elements */}

        <div className="absolute -right-16 -top-24 w-80 h-80 rounded-full bg-white/5" />

        <div className="absolute right-28 -bottom-40 w-80 h-80 rounded-full bg-indigo-400/10" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-white/10 text-indigo-200 text-xs font-semibold">
              <ShieldCheck size={16} />
              LEDGERGUARD ANALYTICS
            </div>

            <h2 className="text-2xl sm:text-4xl font-bold leading-tight mt-5">
              Manage your finances
              <span className="text-indigo-300"> with confidence.</span>
            </h2>

            <p className="text-sm text-indigo-100 leading-relaxed mt-4 max-w-xl">
              Track invoices, monitor payments, manage outstanding balances and
              understand your organization's financial performance.
            </p>

            <Link
              to="/ledger"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 px-5 py-3 text-sm font-semibold mt-6"
            >
              Explore transactions
              <ArrowUpRight size={18} />
            </Link>
          </div>

          {/* Banner icon */}

          <div className="hidden lg:flex w-32 h-32 shrink-0 rounded-3xl bg-white/10 items-center justify-center border border-white/10">
            <TrendingUp size={65} className="text-indigo-200" />
          </div>
        </div>
      </section>

      {/* ====================================
          DASHBOARD FILTERS
      ==================================== */}

      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <h2 className="font-bold">Analytics filters</h2>

            <p className="text-xs text-slate-500 mt-1">
              Monetary values use the selected currency. Period filters apply to
              historical charts and top customers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Currency filter */}

            <div className="relative">
              <Coins
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none"
              />

              <select
                aria-label="Select dashboard currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-5 py-3 text-sm font-medium"
              >
                {CURRENCIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Period filter */}

            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none"
              />

              <select
                aria-label="Select analytics period"
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-5 py-3 text-sm font-medium"
              >
                {PERIODS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================
          LOADING AND ERROR HANDLING
      ==================================== */}

      {loading ? (
        <Loader />
      ) : error ? (
        <section className="bg-white border border-red-200 rounded-2xl p-7">
          <div className="flex items-start gap-4">
            <AlertCircle size={25} className="text-red-600 shrink-0" />

            <div>
              <h2 className="text-lg font-bold text-red-700">
                Unable to load analytics
              </h2>

              <p className="text-sm text-red-600 mt-3">{error}</p>

              <Button onClick={refreshDashboard} className="mt-5">
                <RefreshCw size={17} />
                Try again
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* ==================================
              CURRENT KPI CARDS
          ================================== */}

          {/* ==================================
    CURRENT KPI CARDS
================================== */}

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Current financial position</h2>

              <span className="text-xs text-slate-400">All time</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((card) => (
                <StatCard key={card.title} {...card} />
              ))}
            </div>
          </section>

          {/* ==================================
              OVERDUE INVOICE ALERT
          ================================== */}

          {kpis.overdueAmount > 0 && (
            <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={23} className="text-amber-600 shrink-0" />

                <div>
                  <h3 className="font-semibold text-amber-900">
                    Overdue invoices require attention
                  </h3>

                  <p className="text-sm text-amber-700 mt-2">
                    {formatCurrency(kpis.overdueAmount, currency)} in overdue
                    invoices is awaiting payment.
                  </p>
                </div>
              </div>

              <Link
                to="/invoices"
                className="text-sm font-semibold text-amber-800 hover:underline"
              >
                Review invoices
              </Link>
            </section>
          )}

          {/* ==================================
              SELECTED PERIOD SUMMARY
          ================================== */}

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold">Period performance</h2>

              <p className="text-xs text-slate-500 mt-1">
                Activity during the selected
                {` ${months}-month`} period.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              {[
                {
                  label: "Invoices created",

                  value: formatCurrency(periodTotals.billed, currency),

                  icon: FileText,

                  style: "text-indigo-600",
                },

                {
                  label: "Gross payments received",

                  value: formatCurrency(periodTotals.collected, currency),

                  icon: Wallet,

                  style: "text-emerald-600",
                },

                {
                  label: "New invoices",

                  value: formatNumber(periodTotals.invoices),

                  icon: Layers,

                  style: "text-blue-600",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                >
                  <item.icon size={23} className={item.style} />

                  <p className="text-sm text-slate-500 mt-4">{item.label}</p>

                  <h3
                    className={`text-2xl font-extrabold mt-3 break-words ${item.style}`}
                  >
                    {item.value}
                  </h3>
                </div>
              ))}
            </div>
          </section>

          {/* ==================================
              REVENUE AND BILLING CHARTS
          ================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RevenueChart data={monthlyData} currency={currency} />

            <BillingChart data={monthlyData} currency={currency} />
          </div>

          {/* ==================================
              STATUS AND COLLECTION RATE
          ================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <InvoiceStatusChart data={invoiceStatus} />

            <CollectionRate kpis={kpis} currency={currency} />
          </div>

          {/* ==================================
              CUSTOMERS AND TRANSACTIONS
          ================================== */}

          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
            <TopCustomers customers={topCustomers} currency={currency} />

            <RecentTransactions transactions={recentTransactions} />
          </div>

          {/* ==================================
              DASHBOARD FOOTER
          ================================== */}

          <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs text-slate-400">
            <p>Financial analytics · LedgerGuard</p>

            {lastUpdated && (
              <p>
                Last updated:{" "}
                {lastUpdated.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
