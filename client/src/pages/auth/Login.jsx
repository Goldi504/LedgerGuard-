import { useRef, useState } from "react";

import {
  Mail,
  LockKeyhole,
  Building2,
  ShieldCheck,
  MailCheck,
} from "lucide-react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import AuthLayout, {
  AuthHeading,
  AuthField,
  AuthSubmit,
} from "../../components/layout/AuthLayout";

import { useAuth } from "../../context/AuthContext";

// ==========================================
// LOGIN COMPONENT
// ==========================================

export default function Login() {
  const { user, login } = useAuth();

  const navigate = useNavigate();

  const submitting = useRef(false);

  const [loading, setLoading] =
    useState(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] = useState(() => ({
    email: "",
    password: "",
    tenantId:
      localStorage.getItem("lg_last_tenant") ||
      "",
  }));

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
  // HANDLE LOGIN REQUEST
  // ========================================

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting.current) return;

    const email = form.email
      .trim()
      .toLowerCase();

    const tenantId = form.tenantId.trim();

    const password = form.password;

    // Validate required fields

    if (!email || !password || !tenantId) {
      return toast.error(
        "Please fill in all required fields"
      );
    }

    // Validate organization ID

    if (!/^[a-fA-F0-9]{24}$/.test(tenantId)) {
      return toast.error(
        "Please enter a valid organization ID"
      );
    }

    submitting.current = true;

    setLoading(true);

    try {

      await login({
        email,
        password,
        tenantId,
      });

      // Remember organization ID

      try {
        localStorage.setItem(
          "lg_last_tenant",
          tenantId
        );
      } catch {
        // Login can still succeed.
      }

      toast.success(
        "Welcome to LedgerGuard"
      );

      navigate("/", {
        replace: true,
      });

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to sign in. Please try again."
      );

    } finally {

      submitting.current = false;

      setLoading(false);

    }
  }

  // Redirect authenticated users

  if (user) {
    return <Navigate to="/" replace />;
  }

  // ========================================
  // USER INTERFACE
  // ========================================

  return (
    <AuthLayout variant="login">

      {/* Page heading */}

      <AuthHeading
        icon={ShieldCheck}
        eyebrow="Member access"
        title="Welcome back."
        description="Sign in to continue to your billing workspace."
      />

      {/* Login form */}

      <form
        className="lg-auth-form"
        onSubmit={handleSubmit}
      >

        {/* Email address */}

        <AuthField
          label="Work email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="name@company.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          disabled={loading}
          required
        />

        {/* Password */}

        <div>

          <AuthField
            label="Password"
            name="password"
            type="password"
            icon={LockKeyhole}
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            disabled={loading}
            required
          />

          {/* Forgot password */}

          <div className="lg-auth-forgot">

            <Link
              className="lg-auth-link"
              to="/forgot-password"
            >
              Forgot password?
            </Link>

          </div>

        </div>

        {/* Organization ID */}

        <AuthField
          label="Organization ID"
          name="tenantId"
          icon={Building2}
          placeholder="24-character workspace ID"
          pattern="[a-fA-F0-9]{24}"
          maxLength={24}
          value={form.tenantId}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
          disabled={loading}
          required
          hint="Use the ID from workspace registration or your team invitation."
        />

        {/* Animated sign-in button */}

        <AuthSubmit
          loading={loading}
          busyText="Signing in..."
        >
          Sign in to workspace
        </AuthSubmit>

      </form>

      {/* Divider */}

      <div className="lg-auth-divider">
        NEW TO LEDGERGUARD?
      </div>

      {/* Registration link */}

      <p className="lg-auth-bottom">

        New organization?{" "}

        <Link
          className="lg-auth-link"
          to="/register"
        >
          Create workspace
        </Link>

      </p>

      {/* Resend verification */}

      <Link
        className="lg-auth-secondary-link"
        to="/verify?mode=resend"
      >

        <MailCheck size={15} />

        Resend verification email

      </Link>

      {/* Security information */}

      <div className="lg-auth-security">

        <LockKeyhole size={14} />

        Organization-based workspace access

      </div>

    </AuthLayout>
  );
}