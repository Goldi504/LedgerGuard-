import {
  Search,
  Filter,
  RotateCcw,
} from "lucide-react";

import Button from "../common/Button";

const selectStyle = `
  w-full rounded-xl border
  border-slate-200 bg-white
  px-4 py-3 text-sm
  focus:border-indigo-500
  focus:ring-4 focus:ring-indigo-500/10
`;

const TransactionFilters = ({
  filters,
  onChange,
  onReset,
}) => {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">

      {/* Header */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Filter size={21} />
          </div>

          <div>
            <h2 className="font-bold">
              Transaction filters
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Find specific financial records
            </p>
          </div>

        </div>

        <Button
          variant="secondary"
          onClick={onReset}
        >
          <RotateCcw size={16} />
          Reset
        </Button>

      </div>

      {/* Search */}

      <div className="relative">

        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          aria-label="Search transactions"
          placeholder="Search transaction ID or invoice ID..."
          value={filters.search}
          onChange={(e) =>
            onChange(
              "search",
              e.target.value
            )
          }
          className="w-full border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />

      </div>

      {/* Type, status and currency */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div>

          <label
            htmlFor="transactionType"
            className="block text-sm font-medium mb-2"
          >
            Transaction type
          </label>

          <select
            id="transactionType"
            value={filters.type}
            onChange={(e) =>
              onChange(
                "type",
                e.target.value
              )
            }
            className={selectStyle}
          >
            <option value="">All types</option>

            <option value="INVOICE_CREATED">
              Invoice created
            </option>

            <option value="PAYMENT_RECEIVED">
              Payment received
            </option>

            <option value="REFUND_ISSUED">
              Refund issued
            </option>

            <option value="PAYMENT_REVERSED">
              Payment reversed
            </option>
          </select>

        </div>

        <div>

          <label
            htmlFor="transactionStatus"
            className="block text-sm font-medium mb-2"
          >
            Status
          </label>

          <select
            id="transactionStatus"
            value={filters.status}
            onChange={(e) =>
              onChange(
                "status",
                e.target.value
              )
            }
            className={selectStyle}
          >
            <option value="">All statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="reversed">Reversed</option>
          </select>

        </div>

        <div>

          <label
            htmlFor="transactionCurrency"
            className="block text-sm font-medium mb-2"
          >
            Currency
          </label>

          <select
            id="transactionCurrency"
            value={filters.currency}
            onChange={(e) =>
              onChange(
                "currency",
                e.target.value
              )
            }
            className={selectStyle}
          >
            <option value="">All currencies</option>
            <option value="INR">INR — Indian Rupee</option>
            <option value="USD">USD — US Dollar</option>
            <option value="EUR">EUR — Euro</option>
            <option value="GBP">GBP — British Pound</option>
            <option value="JPY">JPY — Japanese Yen</option>
          </select>

        </div>

      </div>

      {/* Date range */}

      <div className="grid sm:grid-cols-2 gap-4">

        <div>

          <label
            htmlFor="startDate"
            className="block text-sm font-medium mb-2"
          >
            Start date
          </label>

          <input
            id="startDate"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) =>
              onChange(
                "startDate",
                e.target.value
              )
            }
            className={selectStyle}
          />

        </div>

        <div>

          <label
            htmlFor="endDate"
            className="block text-sm font-medium mb-2"
          >
            End date
          </label>

          <input
            id="endDate"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) =>
              onChange(
                "endDate",
                e.target.value
              )
            }
            className={selectStyle}
          />

        </div>

      </div>

      <p className="text-xs text-slate-400">
        Date range filters use UTC dates.
      </p>

    </section>
  );
};

export default TransactionFilters;