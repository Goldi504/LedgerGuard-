import { useRef, useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  ShieldCheck,
  LockKeyhole,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";

import toast from "react-hot-toast";

import { teamAPI } from "../../services/api";

import Button from "../../components/common/Button";

const AcceptInvitation = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const submitting = useRef(false);

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState(null);

  const [error, setError] =
    useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting.current) return;

    setError("");

    if (!token) {
      setError("Invalid invitation link");
      return;
    }

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    ) {
      setError(
        "Password must contain at least 8 characters and no more than 72 UTF-8 bytes"
      );

      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {
      const { data } =
        await teamAPI.acceptInvitation({
          token,
          password,
        });

      setResult(data.data);

      setPassword("");

      setConfirmPassword("");

      // Remove invitation token from browser URL.

      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );

      toast.success(
        "Account activated successfully"
      );
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  };

  const copyTenantId = async () => {
    try {
      await navigator.clipboard.writeText(
        result.tenantId
      );

      toast.success(
        "Organization ID copied"
      );
    } catch {
      toast.error(
        "Please copy the organization ID manually"
      );
    }
  };

  return (
    <main className="min-h-dvh bg-slate-50 flex items-center justify-center p-4">

      <section className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-9 shadow-sm">

        {/* Brand */}

        <div className="flex items-center justify-center gap-3 mb-8">

          <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">

            <ShieldCheck size={28} />

          </div>

          <h1 className="font-extrabold text-xl">
            LedgerGuard
          </h1>

        </div>

        {/* Success state */}

        {result ? (

          <div className="text-center space-y-5">

            <CheckCircle2
              size={65}
              className="mx-auto text-emerald-600"
            />

            <h2 className="font-bold text-2xl">
              Account activated!
            </h2>

            <p className="text-sm text-slate-500">
              Welcome to {result.organizationName}.
              You can now sign in.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left">

              <p className="text-xs text-slate-500 mb-2">
                Your organization ID
              </p>

              <div className="flex items-center justify-between gap-3">

                <p className="font-mono text-xs break-all">
                  {result.tenantId}
                </p>

                <button
                  type="button"
                  onClick={copyTenantId}
                  aria-label="Copy organization ID"
                  className="p-2 bg-white rounded-lg border border-slate-200"
                >

                  <Copy size={17} />

                </button>

              </div>

            </div>

            <p className="text-xs text-slate-500">
              Save this organization ID for signing in.
            </p>

            <Link
              to="/login"
              className="block bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold py-3 text-sm"
            >
              Continue to login
            </Link>

          </div>

        ) : (

          <>

            <h2 className="font-bold text-2xl">
              Join your workspace
            </h2>

            <p className="text-sm text-slate-500 mt-3">
              Create your password to activate
              your LedgerGuard account.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-5"
            >

              <div>

                <label
                  htmlFor="invitation-password"
                  className="block font-medium text-sm mb-2"
                >
                  Create password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="invitation-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-200 pl-10 pr-12 py-3 text-sm"
                    placeholder="Minimum 8 characters"
                  />

                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >

                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}

                  </button>

                </div>

              </div>

              <div>

                <label
                  htmlFor="invitation-confirm-password"
                  className="block font-medium text-sm mb-2"
                >
                  Confirm password
                </label>

                <input
                  id="invitation-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                  placeholder="Enter password again"
                />

              </div>

              {(!token || error) && (

                <div className="bg-red-50 text-red-600 border border-red-100 rounded-xl p-4 text-xs">

                  {error || "Invitation link is invalid"}

                </div>

              )}

              <Button
                type="submit"
                loading={loading}
                disabled={!token}
                className="w-full py-3.5"
              >

                Activate account

              </Button>

            </form>

            <p className="text-center text-sm text-slate-500 mt-6">

              Already activated?{" "}

              <Link
                to="/login"
                className="font-semibold text-indigo-600"
              >

                Sign in

              </Link>

            </p>

          </>

        )}

      </section>

    </main>
  );
};

export default AcceptInvitation;