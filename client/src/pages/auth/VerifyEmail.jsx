import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MailCheck } from "lucide-react";
import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

const VerifyEmail = () => {
  const [params] = useSearchParams();

  const isResend = params.get("mode") === "resend";

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [token, setToken] = useState(
    params.get("token") || ""
  );

  const [email, setEmail] = useState("");

  const [tenantId, setTenantId] = useState(
    localStorage.getItem("lg_last_tenant") || ""
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const { data } = isResend
        ? await onboardingAPI.resendVerification({
            email,
            tenantId,
          })
        : await onboardingAPI.verifyEmail({
            token,
          });

      setSuccess(
        data.message || "Request completed successfully"
      );

      toast.success(data.message || "Success");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6">
        <MailCheck
          size={32}
          className="text-indigo-600"
        />
      </div>

      <h1 className="text-3xl font-bold">
        {isResend
          ? "Resend verification"
          : "Verify your email"}
      </h1>

      <p className="text-sm text-slate-500 mt-3 mb-8">
        Confirm your email to activate your organization
        workspace.
      </p>

      {success ? (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
          {success}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {isResend ? (
            <>
              <Input
                label="Work email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Input
                label="Tenant ID"
                value={tenantId}
                pattern="[a-fA-F0-9]{24}"
                onChange={(e) =>
                  setTenantId(e.target.value)
                }
                required
              />
            </>
          ) : (
            <Input
              label="Verification token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full"
          >
            {isResend
              ? "Send verification email"
              : "Verify email"}
          </Button>
        </form>
      )}

      <Link
        to="/login"
        className="block text-center mt-6 text-sm text-indigo-600 font-semibold"
      >
        Back to login
      </Link>
    </AuthLayout>
  );
};

export default VerifyEmail;