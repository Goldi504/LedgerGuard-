import { useState } from "react";

import {
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

import toast from "react-hot-toast";

import { passwordAPI } from "../../services/api";

import Button from "../common/Button";

import SettingsSection from "./SettingsSection";

const SecuritySettings = () => {
  const [loading, setLoading] =
    useState(false);

  const [visible, setVisible] =
    useState(false);

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fields = [
    {
      name: "currentPassword",
      label: "Current password",
    },

    {
      name: "newPassword",
      label: "New password",
    },

    {
      name: "confirmPassword",
      label: "Confirm new password",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (
      form.newPassword.length < 8 ||
      new TextEncoder().encode(
        form.newPassword
      ).length > 72
    ) {
      return toast.error(
        "Use at least 8 characters and no more than 72 UTF-8 bytes"
      );
    }

    if (
      form.newPassword !==
      form.confirmPassword
    ) {
      return toast.error(
        "Passwords do not match"
      );
    }

    setLoading(true);

    try {
      await passwordAPI.change({
        currentPassword:
          form.currentPassword,

        newPassword:
          form.newPassword,
      });

      // Remove the now-invalid JWT.

      sessionStorage.removeItem("lg_token");

      window.location.replace("/login");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsSection
      title="Password and security"
      description="Protect your account by updating your password."
    >

      <div className="
        flex items-start gap-3
        bg-indigo-50 text-indigo-700
        rounded-xl p-4 mb-6
      ">

        <ShieldCheck
          size={24}
          className="shrink-0"
        />

        <p className="text-sm leading-relaxed">
          Changing your password will sign
          you out of your existing sessions.
          You will need to log in again.
        </p>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {fields.map((field) => (

          <div key={field.name}>

            <label
              htmlFor={field.name}
              className="block text-sm font-medium mb-2"
            >
              {field.label}
            </label>

            <div className="relative">

              <LockKeyhole
                size={18}
                className="
                  absolute left-3 top-1/2
                  -translate-y-1/2 text-slate-400
                "
              />

              <input
                id={field.name}
                type={visible ? "text" : "password"}
                value={form[field.name]}
                autoComplete={
                  field.name === "currentPassword"
                    ? "current-password"
                    : "new-password"
                }
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,

                    [field.name]: e.target.value,
                  }))
                }
                required
                className="
                  w-full border border-slate-200
                  rounded-xl pl-10 pr-11 py-3
                  text-sm
                "
              />

              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setVisible(!visible)}
                className="
                  absolute right-3 top-1/2
                  -translate-y-1/2 text-slate-400
                "
              >
                {visible
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>

            </div>

          </div>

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
            <LockKeyhole size={17} />

            Update password
          </Button>

        </div>

      </form>

    </SettingsSection>
  );
};

export default SecuritySettings;