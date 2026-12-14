import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  ChartColumn,
} from "lucide-react";

import {
  currencyFactor,
  formatCurrency,
} from "../../utils/formatters";

const BillingChart = ({
  data = [],
  currency = "INR",
}) => {
  const factor = currencyFactor(currency);

  const chartData = data.map((item) => ({
    month: item.month,

    billed: item.billed / factor,

    collected: item.collected / factor,
  }));

  return (
    <section className="min-w-0 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3 mb-7">

        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <ChartColumn size={23} />
        </div>

        <div>

          <h2 className="font-bold text-lg">
            Billing vs payments
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Compare monthly financial activity
          </p>

        </div>

      </div>

      {/* Chart */}

      <div className="w-full h-[310px]">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={chartData}
            barGap={5}
            margin={{
              top: 10,
              right: 10,
              left: 5,
              bottom: 10,
            }}
          >

            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#e2e8f0"
              vertical={false}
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
              width={70}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              tickFormatter={(value) =>
                new Intl.NumberFormat(
                  "en-IN",
                  {
                    notation: "compact",
                  }
                ).format(value)
              }
            />

            <Tooltip
              formatter={(value, name) => [
                formatCurrency(
                  Number(value) * factor,
                  currency
                ),

                name,
              ]}
              cursor={{
                fill: "#f8fafc",
              }}
              contentStyle={{
                borderRadius: "12px",

                border:
                  "1px solid #e2e8f0",
              }}
            />

            <Legend
              iconType="circle"
              wrapperStyle={{
                fontSize: "12px",
                paddingTop: "15px",
              }}
            />

            <Bar
              dataKey="billed"
              name="Invoices created"
              fill="#6366f1"
              radius={[5, 5, 0, 0]}
              maxBarSize={35}
            />

            <Bar
              dataKey="collected"
              name="Payments received"
              fill="#10b981"
              radius={[5, 5, 0, 0]}
              maxBarSize={35}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
};

export default BillingChart;