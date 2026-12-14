import {
  Users,
  Trophy,
} from "lucide-react";

import {
  formatCurrency,
} from "../../utils/formatters";

const TopCustomers = ({
  customers = [],
  currency = "INR",
}) => {
  const maximum = Math.max(
    ...customers.map(
      (customer) => customer.totalBilled || 0
    ),
    1
  );

  const colors = [
    "bg-indigo-500",
    "bg-blue-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-purple-500",
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between gap-4 mb-7">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Trophy size={23} />
          </div>

          <div>

            <h2 className="font-bold text-lg">
              Top customers
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Highest billing in selected period
            </p>

          </div>

        </div>

        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
          Top 5
        </span>

      </div>

      {/* Empty state */}

      {customers.length === 0 ? (

        <div className="text-center py-16">

          <Users
            size={45}
            className="mx-auto text-slate-300"
          />

          <p className="text-sm text-slate-500 mt-4">
            No customer billing activity
          </p>

        </div>

      ) : (

        <div className="space-y-7">

          {customers.map(
            (customer, index) => {

              const name =
                customer.name ||
                "Customer";

              const initials = name
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase();

              const percentage =
                customer.totalBilled /
                maximum *
                100;

              return (

                <div
                  key={customer.customerId}
                >

                  <div className="flex items-center gap-3 mb-3">

                    <span className="text-xs text-slate-400 font-bold w-5">
                      #{index + 1}
                    </span>

                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold shrink-0">
                      {initials}
                    </div>

                    <div className="flex-1 min-w-0">

                      <h3 className="text-sm font-semibold truncate">
                        {name}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        {customer.invoiceCount} invoices
                      </p>

                    </div>

                    <span className="font-bold text-sm text-slate-900">
                      {formatCurrency(
                        customer.totalBilled,
                        currency
                      )}
                    </span>

                  </div>

                  {/* Progress bar */}

                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">

                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colors[index % colors.length]}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>

                  <div className="flex flex-wrap justify-between gap-2 mt-3 text-xs">

                    <span className="text-emerald-600">
                      Paid:{" "}
                      {formatCurrency(
                        customer.totalPaid,
                        currency
                      )}
                    </span>

                    <span className="text-amber-600">
                      Due:{" "}
                      {formatCurrency(
                        customer.outstanding,
                        currency
                      )}
                    </span>

                  </div>

                </div>

              );
            }
          )}

        </div>

      )}

    </section>
  );
};

export default TopCustomers;