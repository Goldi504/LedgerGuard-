import { useRef, useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  MailCheck,
  Mail,
  Building2,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import AuthLayout, {
  AuthHeading,
  AuthField,
  AuthSubmit,
} from "../../components/layout/AuthLayout";

// ==========================================
// EMAIL VERIFICATION FORM
// ==========================================

function VerificationForm({
  isResend,
  initialToken,
}) {
  const submitting = useRef(false);

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [token, setToken] =
    useState(initialToken);

  const [email, setEmail] =
    useState("");

  const [tenantId, setTenantId] =
    useState(
      () =>
        localStorage.getItem("lg_last_tenant") ||
        ""
    );

  // ========================================
  // HANDLE VERIFICATION REQUEST
  // ========================================

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting.current) return;

    const normalizedEmail =
      email.trim().toLowerCase();

    const normalizedTenant =
      tenantId.trim();

    // Validate resend verification form

    if (
      isResend &&
      (
        !normalizedEmail ||
        !/^[a-fA-F0-9]{24}$/.test(
          normalizedTenant
        )
      )
    ) {

      return toast.error(
        "Enter your email and a valid organization ID"
      );

    }

    // Validate verification token

    if (!isResend && !token.trim()) {

      return toast.error(
        "Enter your verification token"
      );

    }

    submitting.current = true;

    setLoading(true);

    try {

      const { data } = isResend

        ? await onboardingAPI.resendVerification({
            email: normalizedEmail,
            tenantId: normalizedTenant,
          })

        : await onboardingAPI.verifyEmail({
            token: token.trim(),
          });

      if (data.success === false) {

        throw new Error(
          data.message ||
          "Verification request failed"
        );

      }

      const message =

        data.message ||

        (
          isResend
            ? "Verification request completed. Check your inbox."
            : "Email verification completed."
        );

      setSuccess(message);

      toast.success(message);

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to complete verification"
      );

    } finally {

      submitting.current = false;

      setLoading(false);

    }
  }

  // ========================================
  // USER INTERFACE
  // ========================================

  return (
    <AuthLayout variant="verify">

      {/* Verification heading */}

      <AuthHeading
        icon={
          success
            ? CheckCircle2
            : MailCheck
        }
        eyebrow="Account verification"
        title={
          success

            ? "Request completed."

            : isResend

              ? "Resend verification."

              : "Verify your email."
        }
        description={
          isResend

            ? "Request a new verification link for your organization account."

            : "Confirm your email to activate your organization workspace."
        }
      />

      {success ? (

        <div className="lg-auth-result">

          {/* Success message */}

          <div
            role="status"
            className="lg-auth-notice success"
          >

            {success}

          </div>

          {/* Continue to login */}

          <Link
            className="lg-auth-submit"
            to="/login"
          >

            Continue to login

            <ArrowRight size={18} />

          </Link>

          {/* Return to verification form */}

          {isResend && (

            <button
              type="button"
              className="lg-auth-outline"
              onClick={() => setSuccess("")}
            >

              Back to verification form

            </button>

          )}

        </div>

      ) : (

        <>

          {/* Verification form */}

          <form
            className="lg-auth-form"
            onSubmit={handleSubmit}
          >

            {isResend ? (

              <>

                {/* Email input */}

                <AuthField
                  label="Work email"
                  type="email"
                  name="email"
                  icon={Mail}
                  placeholder="name@company.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  disabled={loading}
                  required
                />

                {/* Organization ID */}

                <AuthField
                  label="Organization ID"
                  name="tenantId"
                  icon={Building2}
                  placeholder="24-character workspace ID"
                  pattern="[a-fA-F0-9]{24}"
                  maxLength={24}
                  value={tenantId}
                  onChange={(e) =>
                    setTenantId(e.target.value)
                  }
                  autoComplete="off"
                  spellCheck={false}
                  disabled={loading}
                  required
                />

              </>

            ) : (

              <AuthField
                label="Verification token"
                name="token"
                icon={KeyRound}
                placeholder="Paste your verification token"
                value={token}
                onChange={(e) =>
                  setToken(e.target.value)
                }
                autoComplete="off"
                spellCheck={false}
                disabled={loading}
                required
              />

            )}

            {/* Verification submit button */}

            <AuthSubmit
              loading={loading}
              busyText={
                isResend
                  ? "Sending request..."
                  : "Verifying email..."
              }
            >

              {isResend

                ? "Send verification email"

                : "Verify email"}

            </AuthSubmit>

          </form>

          {/* Additional instructions */}

          <div
            className="lg-auth-notice"
            style={{
              marginTop: 16,
            }}
          >

            {isResend ? (

              "Check your spam folder if you cannot find the message. Use the newest link you receive."

            ) : (

              <>

                Link expired?{" "}

                <Link
                  className="lg-auth-link"
                  to="/verify?mode=resend"
                >

                  Request a new verification email.

                </Link>

              </>

            )}

          </div>

          {/* Back to login */}

          <Link
            className="lg-auth-secondary-link"
            to="/login"
          >

            <ArrowLeft size={15} />

            Back to login

          </Link>

        </>

      )}

    </AuthLayout>
  );
}

// ==========================================
// VERIFY EMAIL PAGE
// ==========================================

export default function VerifyEmail() {

  const [params] = useSearchParams();

  const isResend =
    params.get("mode") === "resend";

  const token =
    params.get("token") || "";

  return (
    <VerificationForm
      key={JSON.stringify([
        isResend,
        token,
      ])}
      isResend={isResend}
      initialToken={token}
    />
  );
}