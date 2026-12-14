
import { useState } from "react";

import {
  Save,
  FileText,
  BellRing,
} from "lucide-react";

import toast from "react-hot-toast";

import { settingsAPI } from "../../services/api";

import Input from "../common/Input";
import Button from "../common/Button";
import SettingsSection from "./SettingsSection";

const BillingSettings = ({
  organization,
  onUpdate,
}) => {
  const [loading, setLoading] =
    useState(false);

  const [form, setForm] = useState({
    ...organization.billingSettings,
  });

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setForm((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const { data } =
        await settingsAPI.updateBilling({
          ...form,

          defaultTaxRate:
            Number(form.defaultTaxRate),

          paymentTermsDays:
            Number(form.paymentTermsDays),
        });

      onUpdate(data.organization);

      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsSection
      title="Billing and invoice preferences"
      description="Configure default billing values and invoice branding."
    >

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* BILLING DEFAULTS */}

        <div className="
          grid grid-cols-1 md:grid-cols-2 gap-5
        ">

          <div>

            <label
              htmlFor="defaultCurrency"
              className="block text-sm font-medium mb-2"
            >
              Default currency
            </label>

            <select
              id="defaultCurrency"
              name="defaultCurrency"
              value={form.defaultCurrency}
              onChange={handleChange}
              className="
                w-full rounded-xl border
                border-slate-200 bg-white
                px-4 py-3 text-sm
              "
            >

              <option value="INR">
                INR - Indian Rupee
              </option>

              <option value="USD">
                USD - US Dollar
              </option>

              <option value="EUR">
                EUR - Euro
              </option>

              <option value="GBP">
                GBP - British Pound
              </option>

              <option value="JPY">
                JPY - Japanese Yen
              </option>

            </select>

          </div>

          <Input
            label="Default tax rate (%)"
            type="number"
            name="defaultTaxRate"
            value={form.defaultTaxRate}
            onChange={handleChange}
            min={0}
            max={100}
            step="0.01"
            required
          />

          <Input
            label="Payment terms (days)"
            type="number"
            name="paymentTermsDays"
            value={form.paymentTermsDays}
            onChange={handleChange}
            min={0}
            max={365}
            step={1}
            required
          />

        </div>

        {/* INVOICE BRANDING */}

        <div className="border-t border-slate-100 pt-6">

          <h3 className="font-semibold text-lg">
            Invoice branding
          </h3>

          <p className="text-xs text-slate-500 mt-2">
            Customize how your invoices appear.
          </p>

          <label className="block text-sm font-medium mt-5 mb-2">
            Invoice accent color
          </label>

          <div className="flex items-center gap-3">

            <input
              type="color"
              name="invoiceAccentColor"
              value={form.invoiceAccentColor}
              onChange={handleChange}
              className="
                w-14 h-12 rounded-lg
                border border-slate-200 cursor-pointer
              "
            />

            <span className="text-sm font-mono">
              {form.invoiceAccentColor}
            </span>

          </div>

          <label
            htmlFor="invoiceFooter"
            className="block text-sm font-medium mt-5 mb-2"
          >
            Invoice footer
          </label>

          <textarea
            id="invoiceFooter"
            name="invoiceFooter"
            value={form.invoiceFooter}
            onChange={handleChange}
            rows={3}
            maxLength={500}
            className="
              w-full rounded-xl border
              border-slate-200 p-3 text-sm
            "
          />

        </div>

        {/* LIVE INVOICE PREVIEW */}

        <div className="rounded-xl border border-slate-200 overflow-hidden">

          <div
            style={{
              backgroundColor:
                form.invoiceAccentColor,
            }}
            className="p-5 text-white"
          >

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs opacity-80">
                  INVOICE PREVIEW
                </p>

                <h3 className="font-bold text-xl mt-2">
                  {organization.name}
                </h3>

              </div>

              <FileText size={35} />

            </div>

          </div>

          <div className="p-5 space-y-4">

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Currency
              </span>

              <strong>
                {form.defaultCurrency}
              </strong>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Tax rate
              </span>

              <strong>
                {form.defaultTaxRate}%
              </strong>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Payment terms
              </span>

              <strong>
                {form.paymentTermsDays} days
              </strong>

            </div>

            <p className="
              text-center text-xs text-slate-500
              border-t border-slate-100 pt-4
            ">
              {form.invoiceFooter}
            </p>

          </div>

        </div>

        {/* AUTOMATIC REMINDER SETTINGS */}

        <label className="
          flex items-center justify-between gap-4
          border border-slate-200 rounded-xl p-4
          cursor-pointer
        ">

          <div className="flex items-start gap-3">

            <BellRing
              size={23}
              className="text-indigo-600 shrink-0"
            />

            <div>

              <h3 className="font-semibold text-sm">
                Automatic payment reminders
              </h3>

              <p className="text-xs text-slate-500 mt-2">
                Send an automatic email for
                eligible overdue invoices when
                server email reminders are enabled.
              </p>

            </div>

          </div>

          <input
            type="checkbox"
            name="automaticReminders"
            checked={form.automaticReminders}
            onChange={handleChange}
            className="w-5 h-5 accent-indigo-600 shrink-0"
          />

        </label>

        <div className="
          flex justify-end
          border-t border-slate-100 pt-5
        ">

          <Button
            type="submit"
            loading={loading}
            disabled={loading}
          >
            <Save size={18} />

            Save billing settings
          </Button>

        </div>

      </form>

    </SettingsSection>
  );
};

export default BillingSettings;
