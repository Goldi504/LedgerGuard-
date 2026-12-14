import { useId, useState } from "react";

import { Link } from "react-router-dom";

import {
  motion,
  useReducedMotion,
  useSpring,
} from "motion/react";

import {
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
} from "lucide-react";

import "./AuthLayout.css";

// ==========================================
// AUTHENTICATION PAGE CONTENT
// ==========================================

const content = {
  login: {
    title: "Know where your money stands.",
    copy: "Invoices, payments and financial activity in one organized workspace.",
  },

  register: {
    title: "Build a better billing workflow.",
    copy: "Create a dedicated workspace for your organization and manage billing with your team.",
  },

  verify: {
    title: "A secure start for your workspace.",
    copy: "Confirm your email address before accessing your organization's billing tools.",
  },
};

// ==========================================
// LEDGERGUARD BRAND LOGO
// ==========================================

function Brand() {
  return (
    <Link
      className="lg-auth-brand"
      to="/login"
    >
      <span className="lg-auth-brand-icon">
        <ShieldCheck size={25} />
      </span>

      <span>
        LedgerGuard

        <small>
          BILLING WORKSPACE
        </small>
      </span>
    </Link>
  );
}
// ==========================================
// INTERACTIVE 3D BILLING PREVIEW
// ==========================================

function BillingPreview() {
  const reduced = useReducedMotion();

  // Smooth horizontal rotation

  const rotateX = useSpring(0, {
    stiffness: 150,
    damping: 22,
  });

  // Smooth vertical rotation

  const rotateY = useSpring(0, {
    stiffness: 150,
    damping: 22,
  });

  // Reset rotation when mouse leaves

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  // Calculate 3D hover rotation

  const tilt = (event) => {
    if (
      reduced ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const mouseX =
      event.clientX - rect.left;

    const mouseY =
      event.clientY - rect.top;

    const centerX = rect.width / 2;

    const centerY = rect.height / 2;

    const rotationX =
      ((centerY - mouseY) / rect.height) * 16;

    const rotationY =
      ((mouseX - centerX) / rect.width) * 16;

    rotateX.set(
      Math.max(-8, Math.min(8, rotationX))
    );

    rotateY.set(
      Math.max(-8, Math.min(8, rotationY))
    );
  };

  // Chart data

  const chartData = [
    { month: "Jul", height: 34 },
    { month: "Aug", height: 52 },
    { month: "Sep", height: 43 },
    { month: "Oct", height: 75 },
    { month: "Nov", height: 62 },
    { month: "Dec", height: 92 },
  ];

  return (
    <div
      className="lg-auth-stage"
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
      aria-hidden="true"
    >

      <motion.div
        className="lg-auth-visual"
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformPerspective: 1100,
              }
        }
      >

        {/* Main dashboard preview */}

        <div className="lg-auth-preview">

          {/* Dashboard header */}

          <div className="lg-auth-preview-top">

            <div className="lg-auth-window">
              <i />
              <i />
              <i />
            </div>

            <span>
              WORKSPACE PREVIEW
            </span>

          </div>

          {/* Dashboard body */}

          <div className="lg-auth-preview-body">

            <div className="lg-auth-preview-label">

              Billing overview

              <span>
                Sample data
              </span>

            </div>

            {/* ==================================
                FINANCIAL METRIC CARDS
            ================================== */}

            <div className="lg-auth-preview-metrics">

              {/* Total revenue */}

              <div>

                <small>
                  Collected revenue
                </small>

                <strong>
                  ₹1,84,500
                </strong>

                <span className="lg-auth-trend">

                  <ArrowUpRight size={13} />

                  +12.8%

                </span>

              </div>

              {/* Pending invoices */}

              <div>

                <small>
                  Open invoices
                </small>

                <strong>
                  08
                </strong>

                <span>
                  Awaiting payment
                </span>

              </div>

            </div>

            {/* ==================================
                ANIMATED REVENUE CHART
            ================================== */}

            <div className="lg-auth-chart">

              <div className="lg-auth-chart-title">

                Revenue activity

                <span>
                  6 months
                </span>

              </div>

              <div className="lg-auth-bars">

                {chartData.map((item, index) => (

                  <div key={item.month}>

                    <motion.i
                      initial={
                        reduced
                          ? false
                          : { scaleY: 0 }
                      }
                      animate={{
                        scaleY: 1,
                      }}
                      transition={{
                        duration: reduced ? 0 : 0.55,

                        delay: reduced
                          ? 0
                          : 0.12 + index * 0.07,
                      }}
                      style={{
                        height: `${item.height}%`,
                        transformOrigin: "bottom",
                      }}
                    />

                    <small>
                      {item.month}
                    </small>

                  </div>

                ))}

              </div>

            </div>

            {/* ==================================
                RECENT INVOICE PREVIEW
            ================================== */}

            <div className="lg-auth-preview-invoice">

              <span className="lg-auth-invoice-icon">

                <FileText size={18} />

              </span>

              <div>

                INV-2026-024

                <small>
                  Sample invoice
                </small>

              </div>

              <strong>
                ₹12,500
              </strong>

              <span className="lg-auth-paid">
                Paid
              </span>

            </div>

          </div>

        </div>

        {/* ==================================
            FLOATING PAYMENT NOTIFICATION
        ================================== */}

        <motion.div
          className="lg-auth-float"
          initial={false}
          animate={
            reduced
              ? { y: 0 }
              : { y: [0, -6, 0] }
          }
          transition={
            reduced
              ? undefined
              : {
                  duration: 2.2,
                  repeat: 1,
                  ease: "easeInOut",
                }
          }
        >

          <span>
            <CheckCircle2 size={21} />
          </span>

          <div>

            <strong>
              Payment recorded
            </strong>

            <small>
              Illustrative activity
            </small>

          </div>

        </motion.div>

      </motion.div>

    </div>
  );
}
// ==========================================
// MAIN AUTHENTICATION LAYOUT
// ==========================================

export default function AuthLayout({
  children,
  variant = "login",
}) {
  const reduced = useReducedMotion();

  const text =
    content[variant] || content.login;

  return (
    <main className="lg-auth">

      {/* ==================================
          LEFT BRANDING SECTION
      ================================== */}

      <aside className="lg-auth-story">

        {/* Decorative background grid */}

        <div
          className="lg-auth-story-grid"
          aria-hidden="true"
        />

        {/* LedgerGuard logo */}

        <Brand />

        {/* Branding content */}

        <div className="lg-auth-story-content">

          {/* Animated heading */}

          <motion.div
            initial={
              reduced
                ? false
                : {
                    opacity: 0,
                    y: 14,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduced ? 0 : 0.45,
            }}
          >

            <span className="lg-auth-eyebrow">

              <span />

              FINANCIAL OPERATIONS, SIMPLIFIED

            </span>

            <h2>
              {text.title}
            </h2>

            <p>
              {text.copy}
            </p>

          </motion.div>

          {/* Interactive 3D financial dashboard */}

          <BillingPreview />

          {/* ==================================
              PRODUCT FEATURES
          ================================== */}

          <div className="lg-auth-features">

            <span>

              <ShieldCheck size={16} />

              Workspace isolation

            </span>

            <span>

              <FileText size={16} />

              Audit trail

            </span>

            <span>

              <LockKeyhole size={16} />

              Payment safeguards

            </span>

          </div>

        </div>

        {/* Branding footer */}

        <footer className="lg-auth-story-footer">

          © {new Date().getFullYear()} LedgerGuard

          <span>
            Designed for teams.
          </span>

        </footer>

      </aside>

      {/* ==================================
          RIGHT AUTHENTICATION SECTION
      ================================== */}

      <section className="lg-auth-main">

        {/* Mobile logo */}

        <div className="lg-auth-mobile-brand">

          <Brand />

        </div>

        {/* Top information bar */}

        <div className="lg-auth-top">

          <span>

            <LockKeyhole size={14} />

            Workspace access

          </span>

          <span>
            LEDGERGUARD / 01
          </span>

        </div>

        {/* ==================================
            AUTHENTICATION FORM
        ================================== */}

        <div className="lg-auth-center">

          <motion.div
            key={variant}
            className="lg-auth-card"
            initial={
              reduced
                ? false
                : {
                    opacity: 0,
                    y: 18,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduced ? 0 : 0.38,
              ease: "easeOut",
            }}
          >

            {children}

          </motion.div>

        </div>

        {/* Authentication footer */}

        <footer className="lg-auth-main-footer">

          Your workspace. Your financial records.

        </footer>

      </section>

    </main>
  );
}
// ==========================================
// REUSABLE AUTHENTICATION HEADING
// ==========================================

export function AuthHeading({
  icon: Icon,
  eyebrow,
  title,
  description,
}) {
  return (
    <div className="lg-auth-heading">

      {/* Heading icon */}

      {Icon && (

        <span className="lg-auth-heading-icon">

          <Icon size={24} />

        </span>

      )}

      {/* Small heading */}

      <div className="lg-auth-heading-kicker">

        {eyebrow}

      </div>

      {/* Main page title */}

      <h1>
        {title}
      </h1>

      {/* Page description */}

      <p>
        {description}
      </p>

    </div>
  );
}

// ==========================================
// REUSABLE AUTHENTICATION INPUT FIELD
// ==========================================

export function AuthField({
  label,
  icon: Icon,
  type = "text",
  id,
  hint,
  className = "",
  ...props
}) {
  // Generate unique field ID

  const generatedId = useId();

  const fieldId = id || generatedId;

  // Password visibility state

  const [visible, setVisible] =
    useState(false);

  const password = type === "password";

  return (
    <div className="lg-auth-field">

      {/* Input label */}

      <label htmlFor={fieldId}>

        {label}

        {props.required && (

          <span aria-hidden="true">
            {" *"}
          </span>

        )}

      </label>

      {/* ==================================
          INPUT CONTAINER
      ================================== */}

      <div className="lg-auth-input-wrap">

        {/* Input icon */}

        {Icon && (

          <Icon
            size={18}
            className="lg-auth-input-icon"
            aria-hidden="true"
          />

        )}

        {/* Input field */}

        <input
          {...props}
          id={fieldId}
          type={
            password && visible
              ? "text"
              : type
          }
          className={`
            ${Icon ? "has-icon" : ""}
            ${password ? "has-action" : ""}
            ${className}
          `}
          aria-describedby={
            hint
              ? `${fieldId}-hint`
              : props["aria-describedby"]
          }
        />

        {/* ==================================
            PASSWORD VISIBILITY BUTTON
        ================================== */}

        {password && (

          <button
            type="button"
            className="lg-auth-eye"
            aria-label={
              visible
                ? "Hide password"
                : "Show password"
            }
            aria-pressed={visible}
            disabled={props.disabled}
            onClick={() =>
              setVisible((previous) => !previous)
            }
          >

            {visible ? (

              <EyeOff size={18} />

            ) : (

              <Eye size={18} />

            )}

          </button>

        )}

      </div>

      {/* Input helper information */}

      {hint && (

        <p
          id={`${fieldId}-hint`}
          className="lg-auth-hint"
        >

          {hint}

        </p>

      )}

    </div>
  );
}
// ==========================================
// REUSABLE ANIMATED SUBMIT BUTTON
// ==========================================

export function AuthSubmit({
  loading = false,
  children,
  busyText = "Please wait...",
  disabled = false,
}) {
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="submit"
      className="lg-auth-submit"
      disabled={loading || disabled}
      aria-busy={loading}
      whileHover={
        reduced || loading || disabled

          ? undefined

          : {
              y: -2,
            }
      }
      whileTap={
        reduced || loading || disabled

          ? undefined

          : {
              scale: 0.985,
            }
      }
      transition={{
        duration: reduced ? 0 : 0.2,
      }}
    >

      {loading ? (

        <>

          {/* Loading spinner */}

          <Loader2
            size={19}
            className="lg-auth-spinner"
            aria-hidden="true"
          />

          {/* Loading text */}

          {busyText}

        </>

      ) : (

        <>

          {/* Button text */}

          {children}

          {/* Arrow icon */}

          <ArrowRight size={19} />

        </>

      )}

    </motion.button>
  );
}