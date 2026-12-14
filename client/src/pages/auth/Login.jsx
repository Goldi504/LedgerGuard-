
import { useRef, useState } from "react";

import {
  Mail,
  LockKeyhole,
  Building2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const { user, login } = useAuth();

  const navigate = useNavigate();

  const submitting = useRef(false);

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    tenantId:
      localStorage.getItem("lg_last_tenant") || "",
  });

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE LOGIN
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate login requests.

    if (submitting.current) return;

    const email = form.email.trim().toLowerCase();

    const tenantId = form.tenantId.trim();

    const password = form.password;

    // Validate required fields.

    if (!email || !password || !tenantId) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Validate MongoDB organization ID.

    if (!/^[a-fA-F0-9]{24}$/.test(tenantId)) {
      toast.error("Please enter a valid organization ID");
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {
      await login({
        email,
        password,
        tenantId,
      });

      // Remember organization ID for future login.

      localStorage.setItem(
        "lg_last_tenant",
        tenantId
      );

      toast.success("Welcome to LedgerGuard");

      navigate("/", { replace: true });
    } catch (error) {
      toast.error(
        error.message || "Unable to sign in. Please try again."
      );
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  };

  // ==========================================
  // REDIRECT AUTHENTICATED USERS
  // ==========================================

  if (user) {
    return <Navigate to="/" replace />;
  }

  // ==========================================
  // LOGIN PAGE
  // ==========================================

  return (
    <AuthLayout>

      {/* PAGE HEADING */}

      <div className="mb-8">

        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back
        </h1>

        <p className="text-slate-500 text-sm mt-3">
          Enter your credentials to access your workspace.
        </p>

      </div>

      {/* LOGIN FORM */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* EMAIL INPUT */}

        <Input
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

        {/* PASSWORD INPUT */}

        <div>

          <div className="relative">

            <Input
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              icon={LockKeyhole}
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              className="pr-12"
              disabled={loading}
              required
            />

            {/* SHOW / HIDE PASSWORD */}

            <button
              type="button"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              aria-pressed={showPassword}
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              className="
                absolute right-4 bottom-3.5
                text-slate-400 hover:text-indigo-600
                transition-colors
              "
            >

              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}

            </button>

          </div>

          {/* FORGOT PASSWORD LINK */}

          <div className="flex justify-end mt-2">

            <Link
              to="/forgot-password"
              className="
                text-sm font-semibold
                text-indigo-600
                hover:text-indigo-700
                hover:underline
                transition-colors
              "
            >

              Forgot password?

            </Link>

          </div>

        </div>

        {/* ORGANIZATION ID */}

        <Input
          label="Organization ID"
          name="tenantId"
          icon={Building2}
          placeholder="Enter your tenant ID"
          pattern="[a-fA-F0-9]{24}"
          maxLength={24}
          value={form.tenantId}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
          disabled={loading}
          required
        />

        {/* ORGANIZATION ID HELP TEXT */}

        <p className="text-xs text-slate-500 leading-relaxed">
          Use the organization ID generated during
          workspace registration or provided after
          accepting your team invitation.
        </p>

        {/* LOGIN BUTTON */}

        <Button
          type="submit"
          loading={loading}
          disabled={loading}
          className="w-full py-3"
        >

          Sign in

          <ArrowRight size={18} />

        </Button>

      </form>

      {/* DIVIDER */}

      <div className="flex items-center gap-4 mt-7">

        <div className="flex-1 h-px bg-slate-200" />

        <span className="text-xs text-slate-400">
          OR
        </span>

        <div className="flex-1 h-px bg-slate-200" />

      </div>

      {/* CREATE ORGANIZATION */}

      <p className="text-center mt-6 text-sm text-slate-500">

        New organization?{" "}

        <Link
          to="/register"
          className="
            font-semibold text-indigo-600
            hover:text-indigo-700 hover:underline
          "
        >

          Create workspace

        </Link>

      </p>

      {/* RESEND VERIFICATION EMAIL */}

      <div className="text-center mt-4">

        <Link
          to="/verify?mode=resend"
          className="
            text-sm text-indigo-600
            hover:text-indigo-700 hover:underline
          "
        >

          Resend verification email

        </Link>

      </div>

      {/* SECURITY INFORMATION */}

      <div className="
        flex items-center justify-center gap-2
        mt-8 pt-5 border-t border-slate-100
        text-xs text-slate-400
      ">

        <LockKeyhole size={14} />

        <span>
          Secure and protected workspace access
        </span>

      </div>

    </AuthLayout>
  );
};

export default Login;
