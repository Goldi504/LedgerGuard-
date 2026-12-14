
import { useRef, useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  MailCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import "./Login.css";

// ============================================
// REUSABLE INPUT FIELD
// ============================================

const LoginField = ({
  label,
  icon: Icon,
  rightContent,
  ...props
}) => {
  return (
    <div className="lg-login-field">
      <label htmlFor={`login-${props.name}`}>
        {label}
        {props.required && <span> *</span>}
      </label>

      <div className="lg-login-input-wrapper">
        <Icon
          size={18}
          className="lg-login-input-icon"
        />

        <input
          {...props}
          id={`login-${props.name}`}
          className={`lg-login-input ${
            rightContent ? "has-action" : ""
          }`}
        />

        {rightContent}
      </div>
    </div>
  );
};

// ============================================
// LOGIN PAGE
// ============================================

export default function Login() {
  const { user, login } = useAuth();

  const navigate = useNavigate();

  const reduceMotion = useReducedMotion();

  const submitting = useRef(false);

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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE LOGIN
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting.current) return;

    const email = form.email.trim().toLowerCase();

    const password = form.password;

    const tenantId = form.tenantId.trim();

    if (!email || !password || !tenantId) {
      return toast.error(
        "Please fill in all required fields"
      );
    }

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

      localStorage.setItem(
        "lg_last_tenant",
        tenantId
      );

      toast.success("Welcome to LedgerGuard");

      navigate("/", { replace: true });
    } catch (error) {
      toast.error(
        error.message || "Unable to sign in"
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="lg-login-page">

      {/* =====================================
          LEFT BRANDING SECTION
      ===================================== */}

      <section className="lg-login-brand-panel">

        <div className="lg-login-grid" />

        <div className="lg-login-glow" />

        {/* Logo */}

        <motion.header
          className="lg-login-brand"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="lg-login-logo">
            <ShieldCheck size={28} />
          </div>

          <h2>LedgerGuard</h2>
        </motion.header>

        {/* Minimal animated illustration */}

        <div className="lg-login-brand-content">

          <motion.div
            className="lg-login-visual"
            initial={{
              opacity: 0,
              scale: reduceMotion ? 1 : 0.95,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{ duration: 0.6 }}
          >

            {/* Decorative rings */}

            <div className="lg-login-ring ring-one" />

            <div className="lg-login-ring ring-two" />

            <div className="lg-login-ring ring-three" />

            {/* Background invoice */}

            <div
              className="lg-login-back-invoice"
              aria-hidden="true"
            >
              <FileText size={26} />

              {[1, 2, 3, 4, 5].map((item) => (
                <span key={item} />
              ))}
            </div>

            {/* Main invoice */}

            <motion.div
              className="lg-login-invoice"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -8, 0] }
              }
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="lg-login-invoice-header">
                <span>INVOICE</span>
                <FileText size={21} />
              </div>

              <h3>#INV-0024</h3>

              <div className="lg-login-invoice-lines">
                {[1, 2, 3].map((item) => (
                  <div key={item}>
                    <span />
                    <span />
                  </div>
                ))}
              </div>

              <div className="lg-login-invoice-total">
                <small>Total amount</small>
                <strong>₹12,500</strong>
              </div>
            </motion.div>

            {/* Floating shield */}

            <motion.div
              className="lg-login-floating-shield"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, 8, 0] }
              }
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ShieldCheck size={32} />
            </motion.div>

            {/* Payment confirmation */}

            <motion.div
              className="lg-login-payment"
              initial={{
                opacity: 0,
                x: reduceMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 0.5,
                delay: reduceMotion ? 0 : 0.4,
              }}
            >
              <div className="lg-login-payment-icon">
                <CheckCircle2 size={23} />
              </div>

              <div>
                <strong>Payment recorded</strong>
                <small>Sample transaction</small>
              </div>
            </motion.div>

          </motion.div>

          {/* Simple heading */}

          <motion.div
            className="lg-login-brand-caption"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{ duration: 0.5 }}
          >
            <h1>Billing made simple.</h1>

            <p>
              Your invoices. Your payments.
              Your workspace.
            </p>
          </motion.div>

        </div>

        <footer className="lg-login-brand-footer">
          © {new Date().getFullYear()} LedgerGuard
        </footer>

      </section>

      {/* =====================================
          RIGHT LOGIN SECTION
      ===================================== */}

      <section className="lg-login-form-panel">

        {/* Mobile branding */}

        <div className="lg-login-mobile-brand">
          <div className="lg-login-logo">
            <ShieldCheck size={25} />
          </div>

          <h2>LedgerGuard</h2>
        </div>

        <motion.div
          className="lg-login-card"
          initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 18,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.45,
            ease: "easeOut",
          }}
        >

          {/* Header */}

          <div className="lg-login-heading">

            <div className="lg-login-heading-icon">
              <ShieldCheck size={25} />
            </div>

            <h2>Welcome back.</h2>

            <p>
              Sign in to your billing workspace.
            </p>

          </div>

          {/* Login form */}

          <form
            className="lg-login-form"
            onSubmit={handleSubmit}
          >

            <LoginField
              label="Work email"
              name="email"
              type="email"
              icon={Mail}
              placeholder="name@company.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              required
            />

            {/* Password */}

            <div>
              <LoginField
                label="Password"
                name="password"
                type={
                  showPassword ? "text" : "password"
                }
                icon={LockKeyhole}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
                required
                rightContent={
                  <button
                    type="button"
                    className="lg-login-password-toggle"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                }
              />

              <Link
                to="/forgot-password"
                className="lg-login-forgot"
              >
                Forgot password?
              </Link>
            </div>

            {/* Organization ID */}

            <div>
              <LoginField
                label="Organization ID"
                name="tenantId"
                icon={Building2}
                placeholder="Enter your organization ID"
                pattern="[a-fA-F0-9]{24}"
                maxLength={24}
                autoComplete="off"
                spellCheck={false}
                value={form.tenantId}
                onChange={handleChange}
                disabled={loading}
                required
              />

              <p className="lg-login-hint">
                Use the ID from registration or
                your team invitation.
              </p>
            </div>

            {/* Submit button */}

            <motion.button
              type="submit"
              className="lg-login-submit"
              disabled={loading}
              whileHover={
                reduceMotion || loading
                  ? undefined
                  : { y: -2 }
              }
              whileTap={
                reduceMotion || loading
                  ? undefined
                  : { scale: 0.98 }
              }
            >
              {loading ? (
                <>
                  <Loader2
                    size={19}
                    className="lg-login-spinner"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to workspace
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>

          </form>

          {/* Divider */}

          <div className="lg-login-divider">
            <span />
            <small>OR</small>
            <span />
          </div>

          {/* Registration */}

          <p className="lg-login-register">
            New organization?{" "}
            <Link to="/register">
              Create workspace
            </Link>
          </p>

          {/* Verification */}

          <Link
            to="/verify?mode=resend"
            className="lg-login-resend"
          >
            <MailCheck size={15} />
            Resend verification email
          </Link>

        </motion.div>

      </section>

    </main>
  );
}
