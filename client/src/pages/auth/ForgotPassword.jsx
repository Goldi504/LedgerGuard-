import { useState } from "react";

import { Link } from "react-router-dom";

import {
  ShieldCheck,
  Mail,
  ArrowLeft,
  CircleCheck,
} from "lucide-react";

import { passwordAPI } from "../../services/api";

import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

const ForgotPassword = () => {
  const [form, setForm] = useState({
    email: "",
    tenantId: "",
  });

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,

      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    setError("");

    try {
      const { data } =
        await passwordAPI.forgot(form);

      setSuccess(data.message);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="
      min-h-dvh bg-slate-50
      flex items-center justify-center p-4
    ">

      <section className="
        w-full max-w-md bg-white
        border border-slate-200
        rounded-3xl p-6 sm:p-9 shadow-sm
      ">

        <div className="flex items-center gap-3 mb-8">

          <div className="
            w-11 h-11 rounded-xl
            bg-indigo-600 text-white
            flex items-center justify-center
          ">

            <ShieldCheck size={26} />

          </div>

          <h1 className="text-xl font-bold">
            LedgerGuard
          </h1>

        </div>

        {success ? (

          <div className="text-center space-y-4">

            <CircleCheck
              size={60}
              className="mx-auto text-emerald-600"
            />

            <h2 className="font-bold text-2xl">
              Check your email
            </h2>

            <p className="text-sm text-slate-500 leading-relaxed">
              {success}
            </p>

          </div>

        ) : (

          <>

            <h2 className="font-bold text-2xl">
              Forgot password?
            </h2>

            <p className="text-sm text-slate-500 mt-3">
              Enter your account details to
              request a password reset link.
            </p>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 mt-7"
            >

              <Input
                label="Email address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <Input
                label="Organization ID"
                name="tenantId"
                value={form.tenantId}
                onChange={handleChange}
                required
              />

              {error && (

                <p className="
                  bg-red-50 text-red-600
                  p-3 rounded-lg text-sm
                ">
                  {error}
                </p>

              )}

              <Button
                type="submit"
                loading={loading}
                disabled={loading}
                className="w-full"
              >

                <Mail size={18} />

                Send reset link

              </Button>

            </form>

          </>

        )}

        <Link
          to="/login"
          className="
            flex items-center justify-center gap-2
            text-sm font-semibold text-indigo-600
            mt-7
          "
        >

          <ArrowLeft size={16} />

          Back to login

        </Link>

      </section>

    </main>
  );
};

export default ForgotPassword;