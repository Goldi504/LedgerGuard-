import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Search,
  Mail,
  FileText,
  Plus,
} from "lucide-react";

import { getAllInvoices } from "../services/api";
import Loader from "../components/common/Loader";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const invoices = await getAllInvoices();

        const customerMap = new Map();

        invoices.forEach((invoice) => {
          if (!customerMap.has(invoice.customerId)) {
            customerMap.set(invoice.customerId, {
              id: invoice.customerId,
              name:
                invoice.customerName || "Unnamed customer",
              email: invoice.customerEmail || "",
              invoiceCount: 0,
            });
          }

          const customer = customerMap.get(
            invoice.customerId
          );

          customer.invoiceCount++;
        });

        setCustomers([...customerMap.values()]);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter(
    (customer) =>
      `${customer.name} ${customer.email} ${customer.id}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Customers
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            View customers associated with your invoices.
          </p>
        </div>

        <Link
          to="/invoices/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-3"
        >
          <Plus size={18} />
          Create customer invoice
        </Link>
      </div>

      {/* Total customers */}

      <div className="bg-white border border-slate-200 rounded-2xl p-5 max-w-sm flex items-center gap-5">
        <div className="bg-indigo-50 text-indigo-600 w-14 h-14 flex items-center justify-center rounded-xl">
          <Users size={25} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Total customers
          </p>

          <h2 className="text-3xl font-bold mt-1">
            {customers.length}
          </h2>
        </div>
      </div>

      {/* Search bar */}

      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          aria-label="Search customers"
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white rounded-xl border border-slate-200 pl-12 pr-4 py-3 text-sm"
        />
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="w-13 h-13 shrink-0 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl font-bold">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">
                      {customer.name}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      Customer
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 mt-5 pt-5 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <Mail
                      size={17}
                      className="shrink-0"
                    />

                    <span className="break-all">
                      {customer.email || "No email provided"}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <FileText size={17} />

                    {customer.invoiceCount} invoice(s)
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-400 mb-1">
                    Customer reference
                  </p>

                  <p className="font-mono text-xs break-all">
                    {customer.id}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {!filteredCustomers.length && (
            <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center">
              <Users
                size={44}
                className="mx-auto text-slate-300"
              />

              <h3 className="font-semibold mt-4">
                No customers found
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Customers appear here after invoice creation.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Customers;