
import { useRef, useState } from "react";

import { Link } from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  Building2,
  UserRound,
  Mail,
  LockKeyhole,
  CheckCircle2,
  Copy,
  ArrowRight,
  MailCheck,
  Eye,
  EyeOff,
  Loader2,
  UsersRound,
} from "lucide-react";

import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import "./Register.css";

// ==========================================
// REUSABLE INPUT FIELD
// ==========================================

const RegisterField = ({
  label,
  icon: Icon,
  rightContent,
  ...props
}) => {
  return (
    <div className="lg-register-field">

      <label htmlFor={`register-${props.name}`}>
        {label}

        {props.required && <span> *</span>}
      </label>

      <div className="lg-register-input-wrapper">

        <Icon
          size={18}
          className="lg-register-input-icon"
          aria-hidden="true"
        />

        <input
          {...props}
          id={`register-${props.name}`}
          className={`lg-register-input ${
            rightContent ? "has-action" : ""
          }`}
        />

        {rightContent}

      </div>

    </div>
  );
};

// ==========================================
// PASSWORD STRENGTH INDICATOR
// ==========================================

function PasswordMeter({ password }) {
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
    "Meets suggested length and variety.",
  ];

  return (
    <div className="lg-register-password-strength">

      <div
        className="lg-register-meter"
        data-strength={strength}
        aria-hidden="true"
      >
        {[1, 2, 3, 4].map((item) => (
          <span
            key={item}
            className={
              item <= strength ? "filled" : ""
            }
          />
        ))}
      </div>

      <p aria-live="polite">
        {messages[strength]}
      </p>

    </div>
  );
}

// ==========================================
// REGISTER COMPONENT
// ==========================================

export default function Register() {
  const reduceMotion = useReducedMotion();

  const submitting = useRef(false);

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    organizationName: "",
    adminName: "",
    email: "",
    password: "",
  });

  // ========================================
  // HANDLE INPUT CHANGES
  // ========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // REGISTER ORGANIZATION
  // ========================================

  async function handleSubmit(event) {
    event.preventDefault();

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

    if (
      payload.organizationName.length < 2 ||
      payload.adminName.length < 2
    ) {
      return toast.error(
        "Enter a valid organization and administrator name"
      );
    }

    if (
      payload.password.length < 8
    ) {
      return toast.error(
        "Password must contain at least 8 characters"
      );
    }

    if (
      new TextEncoder().encode(payload.password).length > 72
    ) {
      return toast.error(
        "Password must not exceed 72 UTF-8 bytes"
      );
    }

    submitting.current = true;

    setLoading(true);

    try {
      const { data } =
        await onboardingAPI.register(payload);

      if (data.success === false) {
        throw new Error(
          data.message || "Registration failed"
        );
      }

      const registration = data.data;

      const tenantId =
        registration?.tenant?.id ||
        registration?.tenant?._id ||
        registration?.tenantId ||
        registration?.organizationId;

      if (!tenantId) {
        throw new Error(
          "Organization ID missing. Check your registration before retrying."
        );
      }

      // Save registration response.

      setResult({
        ...registration,

        tenant: {
          ...registration.tenant,
          id: tenantId,
        },
      });

      // Remember organization ID.

      try {
        localStorage.setItem(
          "lg_last_tenant",
          tenantId
        );
      } catch {
        // Registration is still successful
        // when browser storage is unavailable.
      }

      setForm((previous) => ({
        ...previous,
        password: "",
      }));

      toast.success(
        "Organization registered successfully"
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

      toast.success("Organization ID copied");

    } catch {
      toast.error(
        "Please copy the organization ID manually"
      );
    }
  }

  // ========================================
  // ANIMATION CONFIGURATION
  // ========================================

  const entranceAnimation = {
    initial: {
      opacity: 0,
      y: reduceMotion ? 0 : 18,
    },

    animate: {
      opacity: 1,
      y: 0,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.5,
      ease: "easeOut",
    },
  };

  // ========================================
  // USER INTERFACE
  // ========================================

  return (
    <main className="lg-register-page">

      {/* =====================================
          LEFT BRANDING PANEL
      ===================================== */}

      <section className="lg-register-brand-panel">

        <div className="lg-register-grid" />

        <div className="lg-register-glow" />

        {/* Logo */}

        <motion.header
          className="lg-register-brand"
          {...entranceAnimation}
        >

          <div className="lg-register-logo">
            <ShieldCheck size={28} />
          </div>

          <h2>LedgerGuard</h2>

        </motion.header>

        {/* Main illustration */}

        <div className="lg-register-brand-content">

          <motion.div
            className="lg-register-visual"
            initial={{
              opacity: 0,
              scale: reduceMotion ? 1 : 0.95,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            {/* Background rings */}

            <div className="lg-register-ring ring-one" />

            <div className="lg-register-ring ring-two" />

            <div className="lg-register-ring ring-three" />

            {/* Background card */}

            <div
              className="lg-register-back-card"
              aria-hidden="true"
            >

              <Building2 size={28} />

              {[1, 2, 3, 4].map((item) => (
                <span key={item} />
              ))}

            </div>

            {/* Floating workspace card */}

            <motion.div
              className="lg-register-workspace"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -8, 0] }
              }
              transition={{
                duration: 4,
                repeat: reduceMotion ? 0 : 1,
                ease: "easeInOut",
              }}
            >

              <div className="lg-register-company-icon">

                <Building2 size={28} />

              </div>

              <span className="lg-register-workspace-label">
                WORKSPACE
              </span>

              <h3>Your Company</h3>

              <div className="lg-register-workspace-lines">

                {[1, 2, 3].map((item) => (

                  <div key={item}>

                    <div className="lg-register-avatar">

                      <UserRound size={13} />

                    </div>

                    <div className="lg-register-line" />

                  </div>

                ))}

              </div>

            </motion.div>

            {/* Floating team icon */}

            <motion.div
              className="lg-register-floating-user"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, 8, 0] }
              }
              transition={{
                duration: 4,
                repeat: reduceMotion ? 0 : 1,
                ease: "easeInOut",
              }}
            >

              <UsersRound size={29} />

            </motion.div>

            {/* Workspace confirmation illustration */}

            <motion.div
              className="lg-register-confirmation"
              initial={{
                opacity: 0,
                x: reduceMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
                delay: reduceMotion ? 0 : 0.4,
              }}
            >

              <div className="lg-register-confirmation-icon">

                <CheckCircle2 size={23} />

              </div>

              <div>

                <strong>Workspace ready</strong>

                <small>Workspace preview</small>

              </div>

            </motion.div>

          </motion.div>

          {/* Minimal heading */}

          <motion.div
            className="lg-register-brand-caption"
            {...entranceAnimation}
          >

            <h1>
              Your business.
              <br />
              Your workspace.
            </h1>

            <p>
              Start managing your billing with confidence.
            </p>

          </motion.div>

        </div>

        {/* Footer */}

        <footer className="lg-register-brand-footer">

          © {new Date().getFullYear()} LedgerGuard

        </footer>

      </section>

      {/* =====================================
          RIGHT REGISTRATION PANEL
      ===================================== */}

      <section className="lg-register-form-panel">

        {/* Mobile logo */}

        <div className="lg-register-mobile-brand">

          <div className="lg-register-logo">
            <ShieldCheck size={25} />
          </div>

          <h2>LedgerGuard</h2>

        </div>

        <motion.div
          key={result ? "success" : "register"}
          className="lg-register-card"
          {...entranceAnimation}
        >

          {result ? (

            /* =================================
               REGISTRATION SUCCESS
            ================================= */

            <>

              <div className="lg-register-heading">

                <motion.div
                  className="lg-register-success-icon"
                  initial={{
                    scale: reduceMotion ? 1 : 0.6,
                  }}
                  animate={{ scale: 1 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.4,
                    type: "spring",
                  }}
                >

                  <CheckCircle2 size={30} />

                </motion.div>

                <h2>Workspace created!</h2>

                <p>
                  Save your organization ID and verify
                  your email before signing in.
                </p>

              </div>

              <div className="lg-register-result">

                {/* Organization ID */}

                <div className="lg-register-id">

                  <small>
                    YOUR ORGANIZATION ID
                  </small>

                  <code>{result.tenant.id}</code>

                  <button
                    type="button"
                    onClick={copyTenantId}
                    className="lg-register-copy"
                  >

                    <Copy size={15} />

                    Copy ID

                  </button>

                </div>

                {/* Email verification status */}

                {result.emailSent ? (

                  <div
                    role="status"
                    className="lg-register-notice success"
                  >

                    <MailCheck size={20} />

                    <p>
                      Verification email requested.
                      Check your inbox and spam folder.
                    </p>

                  </div>

                ) : (

                  <div
                    role="status"
                    className="lg-register-notice warning"
                  >

                    <Mail size={20} />

                    <p>
                      Email sending was not confirmed.
                      Please request another verification
                      email.
                    </p>

                  </div>

                )}

                {/* Continue to login */}

                <Link
                  to="/login"
                  className="lg-register-submit"
                >

                  Continue to login

                  <ArrowRight size={18} />

                </Link>

                {/* Resend verification */}

                <Link
                  to="/verify?mode=resend"
                  className="lg-register-secondary-link"
                >

                  <MailCheck size={16} />

                  Resend verification email

                </Link>

              </div>

            </>

          ) : (

            /* =================================
               REGISTRATION FORM
            ================================= */

            <>

              <div className="lg-register-heading">

                <div className="lg-register-heading-icon">

                  <Building2 size={24} />

                </div>

                <h2>Create your workspace.</h2>

                <p>
                  Get started with LedgerGuard.
                </p>

              </div>

              <form
                className="lg-register-form"
                onSubmit={handleSubmit}
              >

                {/* Organization name */}

                <RegisterField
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

                <RegisterField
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

                <RegisterField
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

                  <RegisterField
                    label="Password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    icon={LockKeyhole}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    rightContent={

                      <button
                        type="button"
                        className="lg-register-password-toggle"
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

                  {/* Password meter */}

                  <PasswordMeter
                    password={form.password}
                  />

                </div>

                {/* Submit button */}

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="lg-register-submit"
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
                        className="lg-register-spinner"
                      />

                      Creating workspace...

                    </>

                  ) : (

                    <>

                      Create organization

                      <ArrowRight size={18} />

                    </>

                  )}

                </motion.button>

              </form>

              {/* Divider */}

              <div className="lg-register-divider">

                <span />

                <small>OR</small>

                <span />

              </div>

              {/* Login link */}

              <p className="lg-register-bottom">

                Already registered?{" "}

                <Link to="/login">

                  Sign in

                </Link>

              </p>

            </>

          )}

        </motion.div>

      </section>

    </main>
  );
}
