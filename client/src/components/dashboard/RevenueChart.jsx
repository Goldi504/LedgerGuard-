import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { TrendingUp } from "lucide-react";

import {
  formatCurrency,
  currencyFactor,
} from "../../utils/formatters";

const RevenueChart = ({
  data = [],
  currency = "INR",
}) => {
  const factor = currencyFactor(currency);

  const chartData = data.map((item) => ({
    ...item,

    collected:
      item.collected / factor,
  }));

  return (
    <section className="min-w-0 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3 mb-7">

        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <TrendingUp size={23} />
        </div>

        <div>

          <h2 className="font-bold text-lg">
            Payment trend
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Monthly gross payments received
          </p>

        </div>

      </div>

      {/* Chart */}

      <div className="w-full h-[310px]">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 15,
              left: 5,
              bottom: 10,
            }}
          >

            <defs>

              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >

                <stop
                  offset="0%"
                  stopColor="#10b981"
                  stopOpacity={0.3}
                />

                <stop
                  offset="100%"
                  stopColor="#10b981"
                  stopOpacity={0}
                />

              </linearGradient>

            </defs>

            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              width={70}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              tickFormatter={(value) =>
                new Intl.NumberFormat(
                  "en-IN",
                  {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }
                ).format(value)
              }
            />

            <Tooltip
              formatter={(value) => [
                formatCurrency(
                  Number(value) * factor,
                  currency
                ),
                "Collected",
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow:
                  "0 4px 12px rgba(0,0,0,0.05)",
              }}
            />

            <Area
              type="monotone"
              dataKey="collected"
              stroke="#059669"
              strokeWidth={3}
              fill="url(#revenueGradient)"
              activeDot={{
                r: 6,
              }}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
};

export default RevenueChart;