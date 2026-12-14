import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import {
  ChartPie,
  FileText,
} from "lucide-react";

const STATUS_COLORS = {
  paid: "#10b981",

  pending: "#f59e0b",

  overdue: "#ef4444",

  draft: "#94a3b8",

  cancelled: "#f43f5e",
};

const InvoiceStatusChart = ({
  data = [],
}) => {
  const total = data.reduce(
    (sum, item) =>
      sum + Number(item.count || 0),
    0
  );

  const chartData = data
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: item.status,

      value: item.count,

      color:
        STATUS_COLORS[item.status] ||
        "#64748b",
    }));

  return (
    <section className="min-w-0 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3 mb-5">

        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <ChartPie size={23} />
        </div>

        <div>

          <h2 className="font-bold text-lg">
            Invoice distribution
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Current invoice status breakdown
          </p>

        </div>

      </div>

      {/* Empty state */}

      {total === 0 ? (

        <div className="h-[240px] flex flex-col items-center justify-center">

          <FileText
            size={45}
            className="text-slate-300"
          />

          <p className="text-sm text-slate-500 mt-4">
            No invoices available
          </p>

        </div>

      ) : (

        <div className="relative w-full h-[240px]">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <PieChart>

              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
                stroke="none"
              >

                {chartData.map((item) => (

                  <Cell
                    key={item.name}
                    fill={item.color}
                  />

                ))}

              </Pie>

              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  fontSize: "13px",
                }}
              />

            </PieChart>

          </ResponsiveContainer>

          {/* Center text */}

          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">

            <span className="text-3xl font-extrabold">
              {total}
            </span>

            <span className="text-xs text-slate-500 mt-1">
              Invoices
            </span>

          </div>

        </div>

      )}

      {/* Status legend */}

      <div className="space-y-4 mt-5">

        {data.map((item) => (

          <div
            key={item.status}
            className="flex items-center justify-between gap-3 text-sm"
          >

            <div className="flex items-center gap-3">

              <span
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor:
                    STATUS_COLORS[item.status] ||
                    "#64748b",
                }}
              />

              <span className="capitalize text-slate-600">
                {item.status}
              </span>

            </div>

            <div className="flex items-center gap-4">

              <span className="font-semibold">
                {item.count}
              </span>

              <span className="text-xs text-slate-400 w-12 text-right">

                {total > 0
                  ? (
                      item.count /
                      total *
                      100
                    ).toFixed(1)
                  : "0.0"}

                %

              </span>

            </div>

          </div>

        ))}

      </div>

    </section>
  );
};

export default InvoiceStatusChart;