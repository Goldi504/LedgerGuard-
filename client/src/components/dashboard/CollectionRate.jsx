import {
  Target,
  Wallet,
  Clock,
} from "lucide-react";

import {
  formatCurrency,
} from "../../utils/formatters";

const CollectionRate = ({
  kpis = {},
  currency = "INR",
}) => {
  const rate = Math.min(
    100,
    Math.max(
      0,
      Number(kpis.collectionRate) || 0
    )
  );

  const radius = 65;

  const circumference =
    2 * Math.PI * radius;

  const progress =
    circumference -
    (rate / 100) * circumference;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3">

        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Target size={23} />
        </div>

        <div>

          <h2 className="font-bold text-lg">
            Collection rate
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Percentage of billed invoices paid
          </p>

        </div>

      </div>

      {/* Circular progress */}

      <div className="relative w-52 h-52 mx-auto my-8">

        <svg
          viewBox="0 0 160 160"
          className="w-full h-full -rotate-90"
        >

          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#e2e8f0"
            strokeWidth="12"
            fill="none"
          />

          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#10b981"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            fill="none"
            className="transition-all duration-700"
            style={{
              opacity: rate > 0 ? 1 : 0,
            }}
          />

        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">

          <h3 className="text-4xl font-extrabold text-slate-900">
            {rate.toFixed(1)}%
          </h3>

          <p className="text-xs text-slate-500 mt-2">
            Collected
          </p>

        </div>

      </div>

      {/* Financial values */}

      <div className="space-y-4">

        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4">

          <Wallet
            size={22}
            className="text-emerald-600 shrink-0"
          />

          <div className="flex-1">

            <p className="text-xs text-emerald-700">
              Total collected
            </p>

            <p className="text-lg font-bold text-emerald-700 mt-1 break-words">

              {formatCurrency(
                kpis.totalCollected || 0,
                currency
              )}

            </p>

          </div>

        </div>

        <div className="flex items-center gap-3 rounded-xl bg-amber-50 p-4">

          <Clock
            size={22}
            className="text-amber-600 shrink-0"
          />

          <div className="flex-1">

            <p className="text-xs text-amber-700">
              Outstanding balance
            </p>

            <p className="text-lg font-bold text-amber-700 mt-1 break-words">

              {formatCurrency(
                kpis.totalOutstanding || 0,
                currency
              )}

            </p>

          </div>

        </div>

      </div>

    </section>
  );
};

export default CollectionRate;