import {
  CalendarDays,
  Filter,
  RotateCcw,
} from "lucide-react";

import Button from "../common/Button";

const inputStyle = `
  w-full rounded-xl border border-slate-200
  bg-white px-4 py-3 text-sm
  focus:border-indigo-500
  focus:ring-4 focus:ring-indigo-500/10
`;

const ReportFilters = ({
  filters,
  customers = [],
  onChange,
  onGenerate,
  onReset,
  loading,
}) => {
  return (
    <section className="print:hidden bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3 mb-6">

        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">

          <Filter size={22} />

        </div>

        <div>

          <h2 className="font-bold text-lg">
            Report filters
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Customize your financial report
          </p>

        </div>

      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
        className="space-y-5"
      >

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* Start date */}

          <div>

            <label
              htmlFor="reportStartDate"
              className="block text-sm font-medium mb-2"
            >
              Start date
            </label>

            <input
              id="reportStartDate"
              type="date"
              value={filters.startDate}
              max={filters.endDate || undefined}
              onChange={(e) =>
                onChange(
                  "startDate",
                  e.target.value
                )
              }
              className={inputStyle}
              required
            />

          </div>

          {/* End date */}

          <div>

            <label
              htmlFor="reportEndDate"
              className="block text-sm font-medium mb-2"
            >
              End date
            </label>

            <input
              id="reportEndDate"
              type="date"
              value={filters.endDate}
              min={filters.startDate || undefined}
              onChange={(e) =>
                onChange(
                  "endDate",
                  e.target.value
                )
              }
              className={inputStyle}
              required
            />

          </div>

          {/* Currency */}

          <div>

            <label
              htmlFor="reportCurrency"
              className="block text-sm font-medium mb-2"
            >
              Currency
            </label>

            <select
              id="reportCurrency"
              value={filters.currency}
              onChange={(e) =>
                onChange(
                  "currency",
                  e.target.value
                )
              }
              className={inputStyle}
            >

              <option value="INR">
                INR — Indian Rupee
              </option>

              <option value="USD">
                USD — US Dollar
              </option>

              <option value="EUR">
                EUR — Euro
              </option>

              <option value="GBP">
                GBP — British Pound
              </option>

              <option value="JPY">
                JPY — Japanese Yen
              </option>

            </select>

          </div>

          {/* Customer */}

          <div>

            <label
              htmlFor="reportCustomer"
              className="block text-sm font-medium mb-2"
            >
              Customer
            </label>

            <select
              id="reportCustomer"
              value={filters.customerId}
              onChange={(e) =>
                onChange(
                  "customerId",
                  e.target.value
                )
              }
              className={inputStyle}
            >

              <option value="">
                All customers
              </option>

              {customers.map((customer) => (

                <option
                  key={customer._id}
                  value={customer._id}
                >

                  {customer.name}

                </option>

              ))}

            </select>

          </div>

        </div>

        {/* Action buttons */}

        <div className="flex flex-wrap items-center gap-3 pt-2">

          <Button
            type="submit"
            loading={loading}
          >

            <CalendarDays size={18} />

            Generate report

          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={onReset}
            disabled={loading}
          >

            <RotateCcw size={17} />

            Reset filters

          </Button>

        </div>

        <p className="text-xs text-slate-400">
          Reports support up to 366 days.
          Date filtering uses UTC.
        </p>

      </form>

    </section>
  );
};

export default ReportFilters;