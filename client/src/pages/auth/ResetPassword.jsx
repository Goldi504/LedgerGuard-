
import { useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  ShieldCheck,
  LockKeyhole,
  CircleCheck,
} from "lucide-react";

import { passwordAPI } from "../../services/api";

import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!token) {
      return setError("Invalid reset link");
    }

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    ) {
      return setError(
        "Use at least 8 characters and no more than 72 UTF-8 bytes"
      );
    }

    if (password !== confirmPassword) {
      return setError(
        "Passwords do not match"
      );
    }

    setLoading(true);

    try {
      await passwordAPI.reset({
        token,
        password,
      });

      sessionStorage.removeItem("lg_token");

      setPassword("");

      setConfirmPassword("");

      setSuccess(true);

      // Remove the consumed reset token.

      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );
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
        rounded-3xl border border-slate-200
        p-6 sm:p-9 shadow-sm
      ">

        <div className="flex items-center gap-3 mb-8">

          <div className="
            w-11 h-11 rounded-xl
            bg-indigo-600 text-white
            flex items-center justify-center
          ">

            <ShieldCheck size={26} />

          </div>

          <h1 className="font-bold text-xl">
            LedgerGuard
          </h1>

        </div>

        {success ? (

          <div className="text-center space-y-5">

            <CircleCheck
              size={60}
              className="text-emerald-600 mx-auto"
            />

            <h2 className="text-2xl font-bold">
              Password reset successfully!
            </h2>

            <p className="text-sm text-slate-500">
              You can now sign in with
              your new password.
            </p>

            <a
              href="/login"
              className="
                block bg-indigo-600 text-white
                rounded-xl py-3 font-semibold
                text-sm hover:bg-indigo-700
              "
            >

              Continue to login

            </a>

          </div>

        ) : (

          <>

            <h2 className="font-bold text-2xl">
              Reset your password
            </h2>

            <p className="text-sm text-slate-500 mt-3">
              Create a new password for
              your LedgerGuard account.
            </p>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 mt-7"
            >

              <Input
                label="New password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <Input
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                required
              />

              {(!token || error) && (

                <p className="
                  bg-red-50 text-red-600
                  rounded-xl p-3 text-sm
                ">

                  {error || "Invalid reset link"}

                </p>

              )}

              <Button
                type="submit"
                loading={loading}
                disabled={!token || loading}
                className="w-full"
              >

                <LockKeyhole size={18} />

                Reset password

              </Button>

            </form>

            <Link
              to="/forgot-password"
              className="
                block text-center text-sm
                text-indigo-600 mt-6
              "
            >

              Request another reset link

            </Link>

          </>

        )}

      </section>

    </main>
  );
};

export default ResetPassword;
