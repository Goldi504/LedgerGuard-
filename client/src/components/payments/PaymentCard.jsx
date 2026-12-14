
import { useRef, useState } from "react";

import {
  Wallet,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Circle,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { paymentAPI } from "../../services/api";

import {
  formatCurrency,
} from "../../utils/formatters";

import Button from "../common/Button";

const PAYMENT_METHODS = [
  {
    id: "SIMULATED_CARD",
    title: "Simulated card",
    description: "Test card payment",
    icon: CreditCard,
  },
  {
    id: "UPI",
    title: "UPI",
    description: "Record a completed UPI payment",
    icon: Smartphone,
  },
  {
    id: "BANK_TRANSFER",
    title: "Bank transfer",
    description: "Record a completed bank transfer",
    icon: Landmark,
  },
  {
    id: "CASH",
    title: "Cash",
    description: "Record a received cash payment",
    icon: Banknote,
  },
];

const readPendingPayment = (key) => {
  try {
    const value = sessionStorage.getItem(key);

    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

const PaymentCard = ({
  invoice,
  onPaymentSuccess,
}) => {
  const storageKey =
    `lg_payment_${invoice._id}`;

  const processingRef = useRef(false);

  const [method, setMethod] =
    useState("SIMULATED_CARD");

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [pendingPayment, setPendingPayment] =
    useState(() =>
      readPendingPayment(storageKey)
    );

  const [confirmed, setConfirmed] =
    useState(false);

  const selectedMethod =
    pendingPayment?.body?.paymentMethod ||
    method;

  const canPay =
    !["paid", "cancelled"].includes(
      invoice.status
    ) &&
    Number.isSafeInteger(invoice.total) &&
    invoice.total > 0;

  const handlePayment = async () => {
    if (
      processingRef.current ||
      !confirmed ||
      !canPay
    ) {
      return;
    }

    processingRef.current = true;

    setProcessing(true);
    setError("");

    let paymentResult = null;

    try {
      let payment = pendingPayment;

      // Generate a key only for a new payment.
      // Existing payment retries reuse the key.

      if (!payment) {
        payment = {
          key: crypto.randomUUID(),

          body: {
            invoiceId: invoice._id,
            amount: invoice.total,
            currency: invoice.currency,
            paymentMethod: selectedMethod,
          },
        };

        sessionStorage.setItem(
          storageKey,
          JSON.stringify(payment)
        );

        setPendingPayment(payment);
      }

      // Send payment to backend

      const { data } =
        await paymentAPI.create(
          payment.body,
          payment.key
        );

      if (
        data.success !== true ||
        data.status !== "paid"
      ) {
        throw new Error(
          data.message ||
            "Payment could not be confirmed"
        );
      }

      paymentResult = data;

      // Clear stored request only after
      // backend confirms successful payment.

      sessionStorage.removeItem(
        storageKey
      );

      setPendingPayment(null);
      setConfirmed(false);

      toast.success(
        data.isReplay
          ? "Existing payment confirmed"
          : "Payment recorded successfully"
      );

    } catch (error) {
      setError(
        error.message ||
          "Payment could not be confirmed"
      );

      toast.error(
        error.message ||
          "Payment request failed"
      );

    } finally {
      processingRef.current = false;

      setProcessing(false);
    }

    // Refresh invoice after payment success.

    if (paymentResult) {
      try {
        await onPaymentSuccess?.(
          paymentResult
        );
      } catch {
        toast.error(
          "Payment recorded. Refresh the page to load the updated invoice."
        );
      }
    }
  };

  if (!canPay) {
    return null;
  }

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-6">

      {/* Payment header */}

      <div className="flex items-center gap-4">

        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Wallet size={25} />
        </div>

        <div>

          <h2 className="text-lg font-bold text-slate-900">
            Record payment
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Complete the outstanding invoice
          </p>

        </div>

      </div>

      {/* Total payable */}

      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5">

        <p className="text-sm text-slate-500">
          Amount payable
        </p>

        <h3 className="text-3xl font-extrabold text-slate-900 mt-2 break-words">
          {formatCurrency(
            invoice.total,
            invoice.currency
          )}
        </h3>

        <p className="text-xs text-slate-400 mt-3">
          Full invoice amount including taxes
        </p>

      </div>

      {/* Payment method */}

      <div>

        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Choose payment method
        </h3>

        <div className="space-y-3">

          {PAYMENT_METHODS.map((item) => {

            const Icon = item.icon;

            const isSelected =
              selectedMethod === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                disabled={
                  processing ||
                  Boolean(pendingPayment)
                }
                onClick={() =>
                  setMethod(item.id)
                }
                className={`
                  w-full flex items-center
                  gap-4 p-4 rounded-xl border
                  text-left transition-all
                  ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/60"
                      : "border-slate-200 hover:border-indigo-300"
                  }
                `}
              >

                <div
                  className={`
                    w-10 h-10 rounded-lg
                    flex items-center
                    justify-center shrink-0
                    ${
                      isSelected
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-slate-100 text-slate-500"
                    }
                  `}
                >
                  <Icon size={21} />
                </div>

                <div className="flex-1 min-w-0">

                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {item.description}
                  </p>

                </div>

                {isSelected ? (
                  <CheckCircle2
                    size={20}
                    className="text-indigo-600 shrink-0"
                  />
                ) : (
                  <Circle
                    size={20}
                    className="text-slate-300 shrink-0"
                  />
                )}

              </button>
            );
          })}

        </div>

      </div>

      {/* Retry warning */}

      {pendingPayment && (

        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-100 p-4">

          <AlertCircle
            size={20}
            className="text-amber-600 shrink-0"
          />

          <div>

            <h3 className="text-sm font-semibold text-amber-800">
              Previous payment attempt
            </h3>

            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
              Retrying will reuse the original
              payment details and idempotency key.
              Check the invoice status before
              attempting another payment.
            </p>

          </div>

        </div>

      )}

      {/* Error message */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-700"
        >
          {error}
        </div>

      )}

      {/* Security information */}

      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-100 p-4">

        <ShieldCheck
          size={21}
          className="text-emerald-600 shrink-0"
        />

        <div>

          <p className="text-sm font-semibold text-emerald-800">
            Duplicate payment protection
          </p>

          <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
            Your payment request uses a unique
            idempotency key to prevent duplicate
            financial records.
          </p>

        </div>

      </div>

      {/* Confirmation checkbox */}

      <label className="flex items-start gap-3 cursor-pointer">

        <input
          type="checkbox"
          checked={confirmed}
          disabled={processing}
          onChange={(e) =>
            setConfirmed(e.target.checked)
          }
          className="w-4 h-4 mt-0.5 accent-indigo-600"
        />

        <span className="text-xs leading-relaxed text-slate-600">

          {selectedMethod === "SIMULATED_CARD"
            ? "I understand that this is a simulated payment."
            : "I confirm that this payment has already been received outside LedgerGuard."}

        </span>

      </label>

      {/* Payment action */}

      <Button
        variant="success"
        loading={processing}
        disabled={!confirmed || !canPay}
        onClick={handlePayment}
        className="w-full py-3.5"
      >

        <Wallet size={19} />

        {processing
          ? "Processing payment..."
          : pendingPayment
            ? "Retry payment"
            : "Record payment"}

      </Button>

      <p className="text-xs text-slate-400 text-center leading-relaxed">
        LedgerGuard records financial transactions.
        It does not transfer actual money.
      </p>

    </section>
  );
};

export default PaymentCard;
