
import { useRef, useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  MailCheck,
  Mail,
  Building2,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Loader2,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import "./VerifyEmail.css";

// ==========================================
// REUSABLE INPUT FIELD
// ==========================================

function VerifyField({
  label,
  icon: Icon,
  ...props
}) {
  return (
    <div className="lg-verify-field">

      <label htmlFor={`verify-${props.name}`}>
        {label}

        {props.required && <span> *</span>}
      </label>

      <div className="lg-verify-input-wrapper">

        <Icon
          size={18}
          className="lg-verify-input-icon"
          aria-hidden="true"
        />

        <input
          {...props}
          id={`verify-${props.name}`}
          className="lg-verify-input"
        />

      </div>

    </div>
  );
}

// ==========================================
// VERIFICATION FORM
// ==========================================

function VerificationForm({
  isResend,
  initialToken,
  initialEmail,
}) {
  const reduceMotion = useReducedMotion();

  const submitting = useRef(false);

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [token, setToken] =
    useState(initialToken);

  const [email, setEmail] =
    useState(initialEmail);

  const [tenantId, setTenantId] =
    useState(() => {
      try {
        return (
          localStorage.getItem(
            "lg_last_tenant"
          ) || ""
        );
      } catch {
        return "";
      }
    });

  // ========================================
  // HANDLE VERIFICATION REQUEST
  // ========================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current) return;

    const normalizedEmail =
      email.trim().toLowerCase();

    const normalizedTenant =
      tenantId.trim();

    const normalizedToken =
      token.trim();

    // Validate resend form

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

    if (!isResend && !normalizedToken) {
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
            token: normalizedToken,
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

            ? "If an eligible account exists, a verification email will be sent."

            : "Email verification completed successfully."
        );

      setSuccess(message);

      // Remember organization ID

      if (isResend) {
        try {
          localStorage.setItem(
            "lg_last_tenant",
            normalizedTenant
          );
        } catch {
          // Continue without browser storage.
        }
      } else {
        // Remove the used verification token
        // from the browser URL.

        setToken("");

        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname
        );
      }

      toast.success(
        isResend
          ? "Request completed"
          : "Email verified successfully"
      );

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Unable to complete verification"
      );

    } finally {

      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // MOTION CONFIGURATION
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
  // PAGE CONTENT
  // ========================================

  return (
    <main className="lg-verify-page">

      {/* =====================================
          LEFT BRANDING SECTION
      ===================================== */}

      <section className="lg-verify-brand-panel">

        {/* Background effects */}

        <div className="lg-verify-grid" />

        <div className="lg-verify-glow" />

        {/* LedgerGuard logo */}

        <motion.header
          className="lg-verify-brand"
          {...entranceAnimation}
        >

          <div className="lg-verify-logo">

            <ShieldCheck size={28} />

          </div>

          <h2>LedgerGuard</h2>

        </motion.header>

        {/* Animated email illustration */}

        <div className="lg-verify-brand-content">

          <motion.div
            className="lg-verify-visual"
            aria-hidden="true"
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

            <div className="lg-verify-ring ring-one" />

            <div className="lg-verify-ring ring-two" />

            <div className="lg-verify-ring ring-three" />

            {/* Email document */}

            <motion.div
              className="lg-verify-document"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -10, 0] }
              }
              transition={{
                duration: 4,
                repeat: reduceMotion ? 0 : 1,
                ease: "easeInOut",
              }}
            >

              <div className="lg-verify-document-icon">

                <ShieldCheck size={27} />

              </div>

              <div className="lg-verify-document-lines">

                <span />

                <span />

                <span />

                <span />

              </div>

            </motion.div>

            {/* Envelope */}

            <div className="lg-verify-envelope">

              <svg
                viewBox="0 0 280 170"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >

                <defs>

                  <linearGradient
                    id="lgEnvelopeGradient"
                    x1="0"
                    y1="0"
                    x2="280"
                    y2="170"
                    gradientUnits="userSpaceOnUse"
                  >

                    <stop stopColor="#39486e" />

                    <stop
                      offset="1"
                      stopColor="#202b46"
                    />

                  </linearGradient>

                </defs>

                <rect
                  x="1"
                  y="1"
                  width="278"
                  height="168"
                  rx="18"
                  fill="url(#lgEnvelopeGradient)"
                  stroke="#6575a0"
                  strokeWidth="1.5"
                />

                <path
                  d="M5 160 L108 78"
                  stroke="#6575a0"
                  strokeWidth="1.5"
                />

                <path
                  d="M275 160 L172 78"
                  stroke="#6575a0"
                  strokeWidth="1.5"
                />

                <path
                  d="M3 12 L122 104 Q140 117 158 104 L277 12"
                  fill="#354367"
                  stroke="#7787af"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

              </svg>

            </div>

            {/* Floating security icon */}

            <motion.div
              className="lg-verify-floating-lock"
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

              <LockKeyhole size={29} />

            </motion.div>

            {/* Verification preview */}

            <motion.div
              className="lg-verify-confirmation"
              initial={{
                opacity: 0,
                x: reduceMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                delay: reduceMotion ? 0 : 0.4,
                duration: reduceMotion ? 0 : 0.5,
              }}
            >

              <div className="lg-verify-confirmation-icon">

                <CheckCircle2 size={24} />

              </div>

              <div>

                <strong>Email verified</strong>

                <small>Verification preview</small>

              </div>

            </motion.div>

          </motion.div>

          {/* Minimal heading */}

          <motion.div
            className="lg-verify-brand-caption"
            {...entranceAnimation}
          >

            <h1>One step closer.</h1>

            <p>
              Verify your email. Secure your workspace.
            </p>

          </motion.div>

        </div>

        {/* Footer */}

        <footer className="lg-verify-brand-footer">

          © {new Date().getFullYear()} LedgerGuard

        </footer>

      </section>

      {/* =====================================
          RIGHT VERIFICATION PANEL
      ===================================== */}

      <section className="lg-verify-form-panel">

        {/* Mobile branding */}

        <div className="lg-verify-mobile-brand">

          <div className="lg-verify-logo">

            <ShieldCheck size={25} />

          </div>

          <h2>LedgerGuard</h2>

        </div>

        <motion.div
          key={success ? "success" : "form"}
          className="lg-verify-card"
          {...entranceAnimation}
        >

          {success ? (

            /* =================================
               SUCCESS SCREEN
            ================================= */

            <>

              <div className="lg-verify-heading">

                <motion.div
                  className="lg-verify-success-icon"
                  initial={{
                    scale: reduceMotion ? 1 : 0.7,
                  }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    duration: reduceMotion ? 0 : 0.5,
                  }}
                >

                  {isResend ? (

                    <MailCheck size={30} />

                  ) : (

                    <CheckCircle2 size={30} />

                  )}

                </motion.div>

                <h2>

                  {isResend

                    ? "Request completed."

                    : "Email verified!"}

                </h2>

                <p>

                  {isResend

                    ? "Check your email for the verification link."

                    : "Your workspace is ready to access."}

                </p>

              </div>

              <div className="lg-verify-result">

                {/* API response message */}

                <div
                  role="status"
                  className={`lg-verify-notice ${
                    isResend
                      ? "information"
                      : "success"
                  }`}
                >

                  {isResend ? (

                    <Mail size={20} />

                  ) : (

                    <CheckCircle2 size={20} />

                  )}

                  <p>{success}</p>

                </div>

                {/* Continue to login */}

                <Link
                  to="/login"
                  className="lg-verify-submit"
                >

                  Continue to login

                  <ArrowRight size={18} />

                </Link>

                {/* Request another verification */}

                {isResend && (

                  <button
                    type="button"
                    className="lg-verify-outline"
                    onClick={() => setSuccess("")}
                  >

                    <RefreshCw size={16} />

                    Back to verification form

                  </button>

                )}

              </div>

            </>

          ) : (

            /* =================================
               VERIFICATION FORM
            ================================= */

            <>

              {/* Heading */}

              <div className="lg-verify-heading">

                <div className="lg-verify-heading-icon">

                  {isResend ? (

                    <Mail size={25} />

                  ) : (

                    <MailCheck size={25} />

                  )}

                </div>

                <h2>

                  {isResend

                    ? "Resend verification."

                    : "Verify your email."}

                </h2>

                <p>

                  {isResend

                    ? "Request a new verification link."

                    : "Activate your organization workspace."}

                </p>

              </div>

              {/* Form */}

              <form
                className="lg-verify-form"
                onSubmit={handleSubmit}
              >

                {isResend ? (

                  <>

                    {/* Work email */}

                    <VerifyField
                      label="Work email"
                      name="email"
                      type="email"
                      icon={Mail}
                      placeholder="name@company.com"
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      disabled={loading}
                      required
                    />

                    {/* Organization ID */}

                    <VerifyField
                      label="Organization ID"
                      name="tenantId"
                      icon={Building2}
                      placeholder="Enter your organization ID"
                      pattern="[a-fA-F0-9]{24}"
                      maxLength={24}
                      autoComplete="off"
                      spellCheck={false}
                      value={tenantId}
                      onChange={(event) =>
                        setTenantId(event.target.value)
                      }
                      disabled={loading}
                      required
                    />

                  </>

                ) : (

                  /* Verification token */

                  <VerifyField
                    label="Verification token"
                    name="token"
                    icon={KeyRound}
                    placeholder="Paste your verification token"
                    value={token}
                    onChange={(event) =>
                      setToken(event.target.value)
                    }
                    autoComplete="off"
                    spellCheck={false}
                    disabled={loading}
                    required
                  />

                )}

                {/* Submit button */}

                <motion.button
                  type="submit"
                  className="lg-verify-submit"
                  disabled={loading}
                  whileHover={
                    loading || reduceMotion
                      ? undefined
                      : { y: -2 }
                  }
                  whileTap={
                    loading || reduceMotion
                      ? undefined
                      : { scale: 0.98 }
                  }
                >

                  {loading ? (

                    <>

                      <Loader2
                        size={19}
                        className="lg-verify-spinner"
                      />

                      {isResend

                        ? "Sending request..."

                        : "Verifying email..."}

                    </>

                  ) : (

                    <>

                      {isResend

                        ? "Send verification email"

                        : "Verify email"}

                      <ArrowRight size={18} />

                    </>

                  )}

                </motion.button>

              </form>

              {/* Additional instructions */}

              <div className="lg-verify-help">

                {isResend ? (

                  <>

                    <Mail size={18} />

                    <p>

                      Check your inbox and spam folder.
                      Use the newest verification link.

                    </p>

                  </>

                ) : (

                  <>

                    <RefreshCw size={18} />

                    <p>

                      Link expired?{" "}

                      <Link to="/verify?mode=resend">

                        Request a new verification email.

                      </Link>

                    </p>

                  </>

                )}

              </div>

              {/* Divider */}

              <div className="lg-verify-divider" />

              {/* Back to login */}

              <Link
                to="/login"
                className="lg-verify-back"
              >

                <ArrowLeft size={16} />

                Back to login

              </Link>

            </>

          )}

        </motion.div>

      </section>

    </main>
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

  const email =
    params.get("email") || "";

  return (
    <VerificationForm
      key={JSON.stringify([
        isResend,
        token,
        email,
      ])}
      isResend={isResend}
      initialToken={token}
      initialEmail={email}
    />
  );
}
