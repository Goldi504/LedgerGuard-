
import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  Plus,
  Trash2,
  FileText,
  Calculator,
  Building2,
  Receipt,
  Percent,
  Info,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import {
  invoiceAPI,
  getAllInvoices,
  settingsAPI,
} from "../../services/api";

import {
  currencyFactor,
  formatCurrency,
  generateObjectId,
} from "../../utils/formatters";

import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
// ============================================
// CONSTANTS
// ============================================

const TAX_RATES = [0, 5, 12, 18, 28];

const CURRENCIES = [
  { code: "INR", name: "Indian Rupee" },
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
];

const emptyItem = () => ({
  id: crypto.randomUUID(),
  description: "",
  quantity: 1,
  price: "",
});

// ============================================
// CREATE INVOICE COMPONENT
// ============================================

const CreateInvoice = () => {
  const navigate = useNavigate();

  const customerReference = useRef(generateObjectId());

  const submitting = useRef(false);

  const [loading, setLoading] = useState(false);

  const [customersLoading, setCustomersLoading] =
    useState(true);

  const [customers, setCustomers] = useState([]);

  // ==========================================
  // FORM STATE
  // ==========================================

  const [form, setForm] = useState({
    customerId: "",
    customerName: "",
    customerEmail: "",
    currency: "INR",
    dueDate: "",
    taxRatePercent: "18",
    notes: "",
  });

  const [items, setItems] = useState([
    emptyItem(),
  ]);

  // ==========================================
  // FETCH EXISTING CUSTOMERS
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchCustomers = async () => {
      try {
        const invoices = await getAllInvoices();

        const uniqueCustomers = new Map();

        invoices.forEach((invoice) => {
          if (!invoice.customerId) return;

          const customerId = String(
            invoice.customerId
          );

          if (!uniqueCustomers.has(customerId)) {
            uniqueCustomers.set(customerId, {
              customerId,
              customerName:
                invoice.customerName || "",
              customerEmail:
                invoice.customerEmail || "",
            });
          }
        });

        if (active) {
          setCustomers([
            ...uniqueCustomers.values(),
          ]);
        }
      } catch (error) {
        if (active) {
          toast.error(
            "Could not load existing customers: " +
              error.message
          );
        }
      } finally {
        if (active) {
          setCustomersLoading(false);
        }
      }
    };

    fetchCustomers();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // HANDLE FORM INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // SELECT TAX PERCENTAGE
  // ==========================================

  const handleTaxSelect = (rate) => {
    setForm((previous) => ({
      ...previous,
      taxRatePercent: String(rate),
    }));
  };

  // ==========================================
  // SELECT EXISTING CUSTOMER
  // ==========================================

  const selectCustomer = (e) => {
    const id = e.target.value;

    if (!id) {
      customerReference.current =
        generateObjectId();
    }

    const customer = customers.find(
      (item) => item.customerId === id
    );

    setForm((previous) => ({
      ...previous,

      customerId: id,

      customerName:
        customer?.customerName || "",

      customerEmail:
        customer?.customerEmail || "",
    }));
  };

  // ==========================================
  // UPDATE INVOICE ITEM
  // ==========================================

  const updateItem = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  // ==========================================
  // ADD INVOICE ITEM
  // ==========================================

  const addItem = () => {
    setItems((previous) => [
      ...previous,
      emptyItem(),
    ]);
  };

  // ==========================================
  // REMOVE INVOICE ITEM
  // ==========================================

  const removeItem = (id) => {
    if (items.length === 1) {
      toast.error(
        "At least one invoice item is required"
      );

      return;
    }

    setItems((previous) =>
      previous.filter(
        (item) => item.id !== id
      )
    );
  };

  // ==========================================
  // AUTOMATIC INVOICE CALCULATION
  // ==========================================

  // INR: 100 paise = 1 rupee
  // USD: 100 cents = 1 dollar
  // JPY: factor = 1

  const factor = currencyFactor(
    form.currency
  );

  // Convert price into minor units

  const getUnitPrice = (price) => {
    const value = Number(price);

    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      return 0;
    }

    return Math.round(value * factor);
  };

  // Calculate individual item amount

  const getItemAmount = (item) => {
    const quantity = Number(
      item.quantity
    );

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return 0;
    }

    return (
      quantity * getUnitPrice(item.price)
    );
  };

  // Calculate subtotal

  const subtotal = items.reduce(
    (sum, item) =>
      sum + getItemAmount(item),
    0
  );

  // Calculate selected tax rate

  const enteredTaxRate = Number(
    form.taxRatePercent
  );

  const validTaxRate =
    form.taxRatePercent.trim() !== "" &&
    Number.isFinite(enteredTaxRate) &&
    enteredTaxRate >= 0 &&
    enteredTaxRate <= 100;

  const taxRate = validTaxRate
    ? enteredTaxRate
    : 0;

  // Calculate tax amount automatically

  const tax = Math.round(
    (subtotal * taxRate) / 100
  );

  // Calculate grand total

  const total = subtotal + tax;

  const validTotal =
    Number.isSafeInteger(subtotal) &&
    Number.isSafeInteger(tax) &&
    Number.isSafeInteger(total) &&
    total >= 0;

  // Format amount for UI

  const displayAmount = (amount) => {
    return Number.isSafeInteger(amount)
      ? formatCurrency(
          amount,
          form.currency
        )
      : "Invalid amount";
  };

  // ==========================================
  // VALIDATE INVOICE
  // ==========================================

  const validateInvoice = () => {
    if (!form.customerName.trim()) {
      toast.error(
        "Customer name is required"
      );

      return false;
    }

    if (!form.dueDate) {
      toast.error(
        "Please select a due date"
      );

      return false;
    }

    if (!validTaxRate) {
      toast.error(
        "Tax percentage must be between 0 and 100"
      );

      return false;
    }

    if (items.length === 0) {
      toast.error(
        "Please add at least one invoice item"
      );

      return false;
    }

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      const quantity = Number(
        item.quantity
      );

      const price = Number(item.price);

      if (!item.description.trim()) {
        toast.error(
          `Item ${i + 1}: Description is required`
        );

        return false;
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        toast.error(
          `Item ${i + 1}: Enter a valid quantity`
        );

        return false;
      }

      if (
        String(item.price).trim() === "" ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isSafeInteger(
          getUnitPrice(item.price)
        ) ||
        !Number.isSafeInteger(
          getItemAmount(item)
        )
      ) {
        toast.error(
          `Item ${i + 1}: Enter a valid unit price`
        );

        return false;
      }
    }

    if (!validTotal) {
      toast.error(
        "Invoice amount is too large"
      );

      return false;
    }

    if (total <= 0) {
      toast.error(
        "Invoice total must be greater than zero"
      );

      return false;
    }

    return true;
  };

  // ==========================================
  // SUBMIT INVOICE TO BACKEND
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting.current) return;

    if (!validateInvoice()) return;

    submitting.current = true;

    setLoading(true);

    try {
      const payload = {
        customerId:
          form.customerId ||
          customerReference.current,

        customerName:
          form.customerName.trim(),

        customerEmail:
          form.customerEmail
            .trim()
            .toLowerCase(),

        currency: form.currency,

        dueDate: form.dueDate,

        // Send selected tax percentage
        // to the backend.

        taxRatePercent: taxRate,

        notes: form.notes.trim(),

        items: items.map((item) => ({
          description:
            item.description.trim(),

          quantity:
            Number(item.quantity),

          unitPrice:
            getUnitPrice(item.price),
        })),
      };

      // Development debugging

      if (import.meta.env.DEV) {
        console.log(
          "[Frontend Invoice Calculation]",
          {
            currency: form.currency,
            taxRatePercent: taxRate,
            subtotal,
            tax,
            total,
          }
        );
      }

      // Create invoice API request

      const { data } =
        await invoiceAPI.create(payload);

      if (data.success === false) {
        throw new Error(
          data.message ||
            "Failed to create invoice"
        );
      }

      const createdInvoice =
        data.invoice || data.data?.invoice;

      // Check backend response

      if (!createdInvoice?._id) {
        toast.error(
          "Invoice response could not be confirmed. Check the invoice list before retrying."
        );

        navigate("/invoices");

        return;
      }

      if (import.meta.env.DEV) {
        console.log(
          "[Backend Invoice Calculation]",
          {
            subtotal:
              createdInvoice.subtotal,

            taxRatePercent:
              createdInvoice.taxRatePercent,

            tax:
              createdInvoice.tax,

            total:
              createdInvoice.total,

            currency:
              createdInvoice.currency,
          }
        );
      }

      // Compare frontend and backend calculation.
      // Do not modify the saved invoice from here.

      if (
        createdInvoice.total !== undefined &&
        Number(createdInvoice.total) !== total
      ) {
        toast.error(
          "Invoice saved, but backend total differs from the calculated total. Check backend tax calculation.",
          {
            duration: 7000,
          }
        );

        if (import.meta.env.DEV) {
          console.warn(
            "[Invoice Total Mismatch]",
            {
              expectedTotal: total,

              backendTotal:
                createdInvoice.total,

              expectedTax: tax,

              backendTax:
                createdInvoice.tax,
            }
          );
        }
      } else {
        toast.success(
          "Invoice created successfully"
        );
      }

      // Open invoice details page

      navigate(
        `/invoices/${createdInvoice._id}`
      );
    } catch (error) {
      toast.error(
        error.message ||
          "Something went wrong while creating invoice"
      );
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  };

  const loadBillingDefaults = async () => {
  try {
    const { data } =
      await settingsAPI.getSettings();

    const defaults =
      data.data.organization.billingSettings;

    const dueDate = new Date();

    dueDate.setUTCDate(
      dueDate.getUTCDate() +
      defaults.paymentTermsDays
    );

    setForm((previous) => ({
      ...previous,

      currency: defaults.defaultCurrency,

      taxRatePercent:
        String(defaults.defaultTaxRate),

      dueDate:
        dueDate.toISOString().split("T")[0],
    }));
  } catch (error) {
    console.error(
      "Unable to load billing defaults:",
      error.message
    );
  }
};

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div className="space-y-6">

      {/* Back navigation */}

      <Link
        to="/invoices"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft size={18} />

        Back to invoices
      </Link>

      {/* Page heading */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Create invoice
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Enter customer information, invoice items
            and tax details.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2.5 rounded-xl text-xs font-semibold self-start">
          <Calculator size={17} />

          Automatic calculation
        </div>

      </div>

      {/* Main form */}

      <form onSubmit={handleSubmit}>

        <fieldset
          disabled={loading}
          className="min-w-0 space-y-6"
        >

          {/* ==================================
              CUSTOMER INFORMATION
          ================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">

            <div className="flex items-center gap-4 mb-7">

              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Building2 size={22} />
              </div>

              <div>
                <h2 className="font-bold text-lg">
                  Customer information
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Select or enter customer details.
                </p>
              </div>

            </div>

            {/* Existing customers */}

            <div className="mb-5">

              <label
                htmlFor="existingCustomer"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Select existing customer
              </label>

              <select
                id="existingCustomer"
                value={form.customerId}
                onChange={selectCustomer}
                disabled={customersLoading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="">
                  {customersLoading
                    ? "Loading customers..."
                    : "New customer"}
                </option>

                {customers.map((customer) => (
                  <option
                    key={customer.customerId}
                    value={customer.customerId}
                  >
                    {customer.customerName ||
                      customer.customerId}
                  </option>
                ))}
              </select>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Input
                label="Customer name"
                name="customerName"
                placeholder="Customer or company name"
                value={form.customerName}
                onChange={handleChange}
                required
              />

              <Input
                label="Customer email"
                name="customerEmail"
                type="email"
                placeholder="customer@example.com"
                value={form.customerEmail}
                onChange={handleChange}
              />

              <Input
                label="Due date"
                name="dueDate"
                type="date"
                value={form.dueDate}
                onChange={handleChange}
                required
              />

              {/* Currency */}

              <div>

                <label
                  htmlFor="currency"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Invoice currency
                </label>

                <select
                  id="currency"
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                >
                  {CURRENCIES.map(
                    (currency) => (
                      <option
                        key={currency.code}
                        value={currency.code}
                      >
                        {currency.code} —{" "}
                        {currency.name}
                      </option>
                    )
                  )}
                </select>

                <p className="text-xs text-slate-400 mt-2">
                  Enter prices in the selected currency.
                </p>

              </div>

            </div>

          </section>

          {/* ==================================
              INVOICE ITEMS
          ================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">

            <div className="flex items-center justify-between gap-3 mb-7">

              <div className="flex items-center gap-4">

                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Receipt size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Invoice items
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Add products and services.
                  </p>
                </div>

              </div>

              <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full text-xs font-semibold">
                {items.length} item(s)
              </span>

            </div>

            {/* Dynamic invoice items */}

            <div className="space-y-4">

              {items.map((item, index) => (

                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/50"
                >

                  <div className="flex items-center justify-between mb-4">

                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Item {index + 1}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove item ${index + 1}`}
                      onClick={() =>
                        removeItem(item.id)
                      }
                      disabled={items.length === 1}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-40"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                  <div className="grid grid-cols-2 xl:grid-cols-12 gap-4 items-end">

                    {/* Description */}

                    <div className="col-span-2 xl:col-span-5">

                      <Input
                        label="Description"
                        placeholder="Product or service name"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "description",
                            e.target.value
                          )
                        }
                        required
                      />

                    </div>

                    {/* Quantity */}

                    <div className="xl:col-span-2">

                      <Input
                        label="Quantity"
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "quantity",
                            e.target.value
                          )
                        }
                        required
                      />

                    </div>

                    {/* Unit price */}

                    <div className="xl:col-span-3">

                      <Input
                        label={`Unit price (${form.currency})`}
                        type="number"
                        min="0"
                        step={
                          factor === 1
                            ? "1"
                            : "0.01"
                        }
                        placeholder="0.00"
                        value={item.price}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "price",
                            e.target.value
                          )
                        }
                        required
                      />

                    </div>

                    {/* Item total */}

                    <div className="col-span-2 xl:col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2.5">

                      <p className="text-xs text-slate-500 mb-1">
                        Amount
                      </p>

                      <p className="text-sm font-bold text-slate-900 break-words">
                        {displayAmount(
                          getItemAmount(item)
                        )}
                      </p>

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* Add item button */}

            <button
              type="button"
              onClick={addItem}
              className="mt-5 w-full border-2 border-dashed border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 rounded-xl py-4 flex items-center justify-center gap-2 text-sm font-semibold transition-all"
            >

              <Plus size={19} />

              Add another item

            </button>

          </section>

          {/* ==================================
              TAX SETTINGS AND BILLING SUMMARY
          ================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

            {/* Tax settings */}

            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-6">

              <div className="flex items-center gap-4">

                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">

                  <Percent size={23} />

                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Tax and additional details
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Configure the applicable invoice tax.
                  </p>
                </div>

              </div>

              {/* Tax percentage options */}

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Select tax percentage
                </label>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">

                  {TAX_RATES.map((rate) => (

                    <button
                      key={rate}
                      type="button"
                      aria-pressed={
                        validTaxRate &&
                        taxRate === rate
                      }
                      onClick={() =>
                        handleTaxSelect(rate)
                      }
                      className={`
                        rounded-xl border px-3 py-3
                        text-sm font-semibold
                        transition-all duration-200
                        ${
                          validTaxRate &&
                          taxRate === rate
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white text-slate-600 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50"
                        }
                      `}
                    >
                      {rate}%
                    </button>

                  ))}

                </div>

              </div>

              {/* Custom tax percentage */}

              <Input
                label="Tax percentage (%)"
                name="taxRatePercent"
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Enter tax percentage"
                value={form.taxRatePercent}
                onChange={handleChange}
                error={
                  !validTaxRate
                    ? "Enter a percentage between 0 and 100"
                    : undefined
                }
                required
              />

              {/* Tax information */}

              <div className="flex items-start gap-3 rounded-xl bg-indigo-50 border border-indigo-100 p-4">

                <Info
                  size={19}
                  className="text-indigo-600 shrink-0 mt-0.5"
                />

                <div>

                  <p className="text-sm font-semibold text-indigo-900">
                    Automatic tax calculation
                  </p>

                  <p className="text-xs text-indigo-700 leading-relaxed mt-1">
                    The tax amount and grand total
                    automatically update when you
                    change the quantity, unit price
                    or tax percentage.
                  </p>

                </div>

              </div>

              {/* Invoice notes */}

              <div>

                <label
                  htmlFor="notes"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Invoice notes
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  placeholder="Payment terms or additional notes..."
                  value={form.notes}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm resize-y focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />

              </div>

            </section>

            {/* ==================================
                LIVE INVOICE SUMMARY
            ================================== */}

            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">

              <div className="flex items-center gap-4 mb-7">

                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">

                  <Calculator size={23} />

                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Invoice summary
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Live billing calculation
                  </p>
                </div>

              </div>

              <div className="space-y-5">

                {/* Number of items */}

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-slate-500">
                    Total items
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    {items.length}
                  </span>

                </div>

                {/* Currency */}

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-slate-500">
                    Currency
                  </span>

                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full">
                    {form.currency}
                  </span>

                </div>

                {/* Subtotal */}

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-slate-500">
                    Subtotal
                  </span>

                  <span className="font-semibold text-slate-900 break-all">
                    {displayAmount(subtotal)}
                  </span>

                </div>

                {/* Tax rate */}

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-slate-500">
                    Tax rate
                  </span>

                  <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold">
                    {validTaxRate
                      ? `${taxRate}%`
                      : "Invalid"}
                  </span>

                </div>

                {/* Tax amount */}

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-slate-500">
                    Tax amount
                  </span>

                  <span className="font-semibold text-slate-900 break-all">
                    + {displayAmount(tax)}
                  </span>

                </div>

                {/* Formula */}

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">

                  <p className="text-xs font-medium text-slate-500">
                    Calculation formula
                  </p>

                  <p className="text-xs text-slate-600 mt-2 break-words">
                    {displayAmount(subtotal)}
                    {" × "}
                    {taxRate}% ={" "}
                    {displayAmount(tax)}
                  </p>

                </div>

                {/* Grand total */}

                <div className="border-t border-dashed border-slate-200 pt-6">

                  <div className="bg-indigo-50 rounded-2xl p-5">

                    <p className="text-sm font-semibold text-indigo-900">
                      Grand total
                    </p>

                    <h3
                      aria-live="polite"
                      className="text-3xl sm:text-4xl font-extrabold text-indigo-600 tracking-tight mt-3 break-words"
                    >
                      {validTaxRate && validTotal
                        ? displayAmount(total)
                        : "Invalid amount"}
                    </h3>

                    <p className="text-xs text-indigo-500 mt-3">
                      Final invoice amount including tax
                    </p>

                  </div>

                </div>

                {/* Submit invoice */}

                <Button
                  type="submit"
                  loading={loading}
                  disabled={
                    !validTaxRate ||
                    !validTotal ||
                    total <= 0
                  }
                  className="w-full py-3.5 text-sm"
                >

                  <FileText size={19} />

                  {loading
                    ? "Creating invoice..."
                    : "Create invoice"}

                </Button>

                {/* Cancel button */}

                <Link
                  to="/invoices"
                  aria-disabled={loading}
                  onClick={(e) => {
                    if (loading) {
                      e.preventDefault();
                    }
                  }}
                  className="flex items-center justify-center w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </Link>

                <p className="text-xs text-center text-slate-400 leading-relaxed">
                  Your invoice will be saved to your
                  organization's billing workspace.
                </p>

              </div>

            </section>

          </div>

        </fieldset>

      </form>

    </div>
  );
};

export default CreateInvoice;
