import { useRef, useState } from "react";

import { Link } from "react-router-dom";

import {
  Building2,
  UserRound,
  Mail,
  LockKeyhole,
  CheckCircle2,
  Copy,
  ArrowRight,
  MailCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import AuthLayout, {
  AuthHeading,
  AuthField,
  AuthSubmit,
} from "../../components/layout/AuthLayout";

// ==========================================
// PASSWORD STRENGTH INDICATOR
// ==========================================

function PasswordMeter({ password }) {
  // Basic visual guideline for password strength.

  const strength =
    password.length < 8
      ? password.length
        ? 1
        : 0
      : Math.min(
          4,
          2 +
            Number(password.length >= 12) +
            Number(
              /[a-z]/.test(password) &&
              /[A-Z]/.test(password) &&
              /[0-9\W]/.test(password)
            )
        );

  const messages = [
    "Use at least 8 characters.",
    "Too short — at least 8 characters.",
    "Basic — try a longer password.",
    "Better — use a unique password.",
    "Meets the suggested length and variety.",
  ];

  return (
    <div>

      <div
        className="lg-auth-password-meter"
        data-strength={strength}
        aria-hidden="true"
      >

        {[1, 2, 3, 4].map((n) => (

          <span
            key={n}
            className={
              n <= strength
                ? "filled"
                : ""
            }
          />

        ))}

      </div>

      <p
        className="lg-auth-hint"
        aria-live="polite"
      >
        {messages[strength]}
      </p>

    </div>
  );
}

// ==========================================
// REGISTER COMPONENT
// ==========================================

export default function Register() {
  const submitting = useRef(false);

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState(null);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] = useState({
    organizationName: "",
    adminName: "",
    email: "",
    password: "",
  });

  // ========================================
  // HANDLE FORM CHANGES
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // REGISTER ORGANIZATION
  // ========================================

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting.current) return;

    const payload = {

      organizationName:
        form.organizationName.trim(),

      adminName:
        form.adminName.trim(),

      email:
        form.email.trim().toLowerCase(),

      password:
        form.password,

    };

    // Validate organization details

    if (
      payload.organizationName.length < 2 ||
      payload.adminName.length < 2
    ) {
      return toast.error(
        "Enter a valid organization and administrator name"
      );
    }

    // Validate password

    if (payload.password.length < 8) {
      return toast.error(
        "Password must contain at least 8 characters"
      );
    }

    submitting.current = true;

    setLoading(true);

    try {

      const { data } =
        await onboardingAPI.register(payload);

      if (data.success === false) {

        throw new Error(
          data.message ||
          "Registration failed"
        );

      }

      const registration = data.data;

      const tenantId =
        registration?.tenant?.id;

      if (!tenantId) {

        throw new Error(
          "Organization ID missing from response. Check your registration before retrying."
        );

      }

      setResult(registration);

      // Save organization ID

      try {

        localStorage.setItem(
          "lg_last_tenant",
          tenantId
        );

      } catch {

        // Organization ID remains visible
        // for manual copying.

      }

      // Clear password from form state

      setForm((previous) => ({
        ...previous,
        password: "",
      }));

      toast.success(
        "Organization registered"
      );

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to register"
      );

    } finally {

      submitting.current = false;

      setLoading(false);

    }
  }

  // ========================================
  // COPY ORGANIZATION ID
  // ========================================

  async function copyTenantId() {
    try {

      await navigator.clipboard.writeText(
        result.tenant.id
      );

      toast.success(
        "Organization ID copied"
      );

    } catch {

      toast.error(
        "Please copy the organization ID manually"
      );

    }
  }

  // ========================================
  // USER INTERFACE
  // ========================================

  return (
    <AuthLayout variant="register">

      {result ? (

        <>

          {/* Registration success heading */}

          <AuthHeading
            icon={CheckCircle2}
            eyebrow="Registration complete"
            title="Workspace created!"
            description="Save your organization ID and verify your administrator email before signing in."
          />

          <div className="lg-auth-result">

            {/* Organization ID */}

            <div className="lg-auth-id">

              <small>
                YOUR ORGANIZATION ID
              </small>

              <code>
                {result.tenant.id}
              </code>

              <button
                type="button"
                className="lg-auth-outline"
                onClick={copyTenantId}
              >

                <Copy size={15} />

                Copy ID

              </button>

            </div>

            {/* Email verification status */}

            {result.emailSent ? (

              <div
                role="status"
                className="lg-auth-notice success"
              >

                Check your inbox for the
                verification email.

              </div>

            ) : (

              <div
                role="status"
                className="lg-auth-notice warning"
              >

                Verification email delivery
                was not confirmed. Check your
                backend development logs or
                request a new email.

              </div>

            )}

            {/* Continue to login */}

            <Link
              className="lg-auth-submit"
              to="/login"
            >

              Continue to login

              <ArrowRight size={18} />

            </Link>

            {/* Resend verification */}

            <Link
              className="lg-auth-secondary-link"
              to="/verify?mode=resend"
            >

              <MailCheck size={15} />

              Resend verification email

            </Link>

          </div>

        </>

      ) : (

        <>

          {/* Registration heading */}

          <AuthHeading
            icon={Building2}
            eyebrow="Create an organization"
            title="Set up your workspace."
            description="Start with your organization and administrator details."
          />

          {/* Registration form */}

          <form
            className="lg-auth-form"
            onSubmit={handleSubmit}
          >

            {/* Organization name */}

            <AuthField
              label="Organization name"
              name="organizationName"
              icon={Building2}
              placeholder="Your company name"
              autoComplete="organization"
              value={form.organizationName}
              onChange={handleChange}
              minLength={2}
              disabled={loading}
              required
            />

            {/* Administrator name */}

            <AuthField
              label="Administrator name"
              name="adminName"
              icon={UserRound}
              placeholder="Your full name"
              autoComplete="name"
              value={form.adminName}
              onChange={handleChange}
              minLength={2}
              disabled={loading}
              required
            />

            {/* Work email */}

            <AuthField
              label="Work email"
              name="email"
              icon={Mail}
              type="email"
              placeholder="name@company.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              required
            />

            {/* Password */}

            <div>

              <AuthField
                label="Password"
                name="password"
                icon={LockKeyhole}
                type="password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                value={form.password}
                onChange={handleChange}
                disabled={loading}
                required
              />

              {/* Password strength */}

              <PasswordMeter
                password={form.password}
              />

            </div>

            {/* Create organization button */}

            <AuthSubmit
              loading={loading}
              busyText="Creating workspace..."
            >
              Create organization
            </AuthSubmit>

          </form>

          {/* Login link */}

          <p className="lg-auth-bottom">

            Already registered?{" "}

            <Link
              className="lg-auth-link"
              to="/login"
            >
              Sign in
            </Link>

          </p>

          {/* Security information */}

          <div className="lg-auth-security">

            <LockKeyhole size={14} />

            Email verification required

          </div>

        </>

      )}

    </AuthLayout>
  );
}