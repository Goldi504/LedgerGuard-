import { useState } from "react";

import {
  FileText,
  CircleCheck,
  ClockAlert,
  Mail,
  Save,
} from "lucide-react";

import toast from "react-hot-toast";

import { settingsAPI } from "../../services/api";

import Button from "../common/Button";
import SettingsSection from "./SettingsSection";

const preferences = [
  {
    key: "invoiceCreated",
    title: "Invoice created",
    description: "Receive alerts when new invoices are created.",
    icon: FileText,
  },

  {
    key: "paymentReceived",
    title: "Payment received",
    description: "Get notified when payments are recorded.",
    icon: CircleCheck,
  },

  {
    key: "invoiceOverdue",
    title: "Overdue invoices",
    description: "Receive alerts for overdue invoices.",
    icon: ClockAlert,
  },

  {
    key: "reminderSent",
    title: "Payment reminders",
    description: "Get notified when reminder emails are sent.",
    icon: Mail,
  },
];

const NotificationSettings = ({
  profile,
  onUpdate,
}) => {
  const [loading, setLoading] =
    useState(false);

  const [form, setForm] = useState({
    ...profile.notificationPreferences,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const { data } =
        await settingsAPI.updateNotifications(form);

      onUpdate(data.profile);

      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsSection
      title="Notification preferences"
      description="Choose which workspace notifications you want to receive."
    >

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {preferences.map((item) => (

          <label
            key={item.key}
            className="
              flex items-center justify-between
              gap-4 p-4 rounded-xl
              border border-slate-200
              hover:bg-slate-50 cursor-pointer
            "
          >

            <div className="flex items-start gap-3">

              <div className="
                w-11 h-11 rounded-xl
                bg-indigo-50 text-indigo-600
                flex items-center justify-center
                shrink-0
              ">

                <item.icon size={21} />

              </div>

              <div>

                <h3 className="font-semibold text-sm">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {item.description}
                </p>

              </div>

            </div>

            <input
              type="checkbox"
              checked={form[item.key] ?? true}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,

                  [item.key]: e.target.checked,
                }))
              }
              className="sr-only peer"
            />

            <span className="
              relative w-11 h-6 shrink-0
              bg-slate-300 rounded-full
              peer-checked:bg-indigo-600
              peer-focus-visible:ring-2
              peer-focus-visible:ring-indigo-400
              transition-colors
              after:content-['']
              after:absolute
              after:top-1 after:left-1
              after:w-4 after:h-4
              after:bg-white after:rounded-full
              after:transition-transform
              peer-checked:after:translate-x-5
            " />

          </label>

        ))}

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

            Save preferences

          </Button>

        </div>

      </form>

    </SettingsSection>
  );
};

export default NotificationSettings;