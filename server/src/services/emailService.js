

// ============================================
// RESEND CLIENT CONFIGURATION
// ============================================

// let resendClient = null;

// const getResendClient = () => {
//   const apiKey = process.env.RESEND_API_KEY;

//   if (!apiKey) {
//     throw new Error(
//       "RESEND_API_KEY is missing in .env"
//     );
//   }

//   if (!resendClient) {
//     resendClient = new Resend(apiKey);
//   }

//   return resendClient;
// };

// ============================================
// HTML ESCAPING HELPER
// ============================================

const escapeHtml = (value = "") => {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

// ============================================
// EMAIL CONFIGURATION
// ============================================

// const getEmailConfig = () => {
//   const from = process.env.RESEND_FROM_EMAIL;

//   const clientUrl =
//     process.env.CLIENT_URL ||
//     "http://localhost:5173";

//   const apiBaseUrl =
//     process.env.API_BASE_URL ||
//     "http://localhost:5000";

//   if (!from) {
//     throw new Error(
//       "RESEND_FROM_EMAIL is missing in .env"
//     );
//   }

//   return {
//     from,
//     clientUrl,
//     apiBaseUrl,
//   };
// };
const getEmailConfig = () => {
  const apiKey = process.env.BREVO_API_KEY;

  const senderEmail =
    process.env.BREVO_SENDER_EMAIL;

  const senderName =
    process.env.BREVO_SENDER_NAME ||
    "LedgerGuard";

  const clientUrl =
    process.env.CLIENT_URL ||
    "http://localhost:5173";

  const apiBaseUrl =
    process.env.API_BASE_URL ||
    "http://localhost:5000";

  if (!apiKey) {
    throw new Error(
      "BREVO_API_KEY is missing in .env"
    );
  }

  if (!senderEmail) {
    throw new Error(
      "BREVO_SENDER_EMAIL is missing in .env"
    );
  }

  return {
    apiKey,
    senderEmail,
    senderName,
    clientUrl,
    apiBaseUrl,
  };
};

// ============================================
// COMMON EMAIL TEMPLATE
// ============================================

const emailTemplate = ({
  heading,
  content,
  buttonText,
  buttonUrl,
  footer,
}) => {
  return `
<!DOCTYPE html>
<html lang="en">

<head>

  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>${escapeHtml(heading)}</title>

</head>

<body style="
  margin:0;
  padding:24px 12px;
  background-color:#f1f5f9;
  font-family:Arial,Helvetica,sans-serif;
  color:#1e293b;
">

  <div style="
    max-width:600px;
    margin:0 auto;
    background-color:#ffffff;
    border-radius:16px;
    overflow:hidden;
    border:1px solid #e2e8f0;
  ">

    <!-- BRAND HEADER -->

    <div style="
      background-color:#0f172a;
      padding:30px;
      text-align:center;
    ">

      <h1 style="
        color:#ffffff;
        font-size:28px;
        margin:0;
        font-weight:700;
      ">
        LedgerGuard
      </h1>

      <p style="
        color:#a5b4fc;
        font-size:12px;
        margin:10px 0 0;
        letter-spacing:2px;
      ">
        SECURE BILLING WORKSPACE
      </p>

    </div>

    <!-- EMAIL CONTENT -->

    <div style="padding:32px 24px;">

      <h2 style="
        color:#0f172a;
        font-size:24px;
        margin:0 0 20px;
      ">
        ${escapeHtml(heading)}
      </h2>

      <div style="
        font-size:14px;
        color:#475569;
        line-height:1.8;
      ">

        ${content}

      </div>

      ${
        buttonText && buttonUrl
          ? `
          <div style="
            text-align:center;
            margin:30px 0;
          ">

            <a
              href="${escapeHtml(buttonUrl)}"
              style="
                display:inline-block;
                background-color:#4f46e5;
                color:#ffffff;
                padding:15px 28px;
                text-decoration:none;
                border-radius:8px;
                font-size:14px;
                font-weight:600;
              "
            >

              ${escapeHtml(buttonText)}

            </a>

          </div>

          <p style="
            font-size:12px;
            color:#64748b;
            line-height:1.7;
          ">

            If the button does not work,
            copy and paste the following
            link into your browser:

          </p>

          <p style="
            font-size:12px;
            color:#4f46e5;
            word-break:break-all;
          ">

            ${escapeHtml(buttonUrl)}

          </p>
        `
          : ""
      }

      ${
        footer
          ? `
          <div style="
            background-color:#f8fafc;
            border:1px solid #e2e8f0;
            border-radius:8px;
            padding:15px;
            margin:24px 0;
            font-size:12px;
            color:#64748b;
            line-height:1.7;
          ">

            ${escapeHtml(footer)}

          </div>
        `
          : ""
      }

      <p style="
        font-size:14px;
        color:#475569;
        line-height:1.8;
        margin-top:24px;
      ">

        Regards,<br/>

        <strong>LedgerGuard Team</strong>

      </p>

    </div>

    <!-- EMAIL FOOTER -->

    <div style="
      background-color:#f8fafc;
      border-top:1px solid #e2e8f0;
      padding:24px;
      text-align:center;
    ">

      <p style="
        color:#64748b;
        font-size:12px;
        margin:0;
      ">

        Powered by LedgerGuard

      </p>

      <p style="
        font-size:11px;
        color:#94a3b8;
        margin:8px 0 0;
      ">

        &copy; ${new Date().getFullYear()}
        LedgerGuard. All rights reserved.

      </p>

    </div>

  </div>

</body>

</html>
`;
};

// ============================================
// COMMON SEND EMAIL FUNCTION
// ============================================

// const sendEmail = async ({
//   to,
//   subject,
//   html,
//   text,
// }) => {
//   if (
//     typeof to !== "string" ||
//     !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)
//   ) {
//     throw new Error(
//       "Invalid recipient email address"
//     );
//   }

//   const { from } = getEmailConfig();

//   const resend = getResendClient();

//   const { data, error } =
//     await resend.emails.send({
//       from,
//       to,
//       subject,
//       html,
//       text,
//     });

//   if (error) {
//     throw new Error(
//       error.message || "Email sending failed"
//     );
//   }

//   console.log(
//     "[Email] Provider accepted email:",
//     data?.id
//   );

//   return data;
// };

// ============================================
// COMMON BREVO EMAIL SENDING FUNCTION
// ============================================

const sendEmail = async ({
  to,
  subject,
  html,
  text,
}) => {
  // Validate recipient email

  if (
    typeof to !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)
  ) {
    throw new Error(
      "Invalid recipient email address"
    );
  }

  const {
    apiKey,
    senderEmail,
    senderName,
  } = getEmailConfig();

  try {
    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",

        headers: {
          accept: "application/json",

          "content-type": "application/json",

          "api-key": apiKey,
        },

        body: JSON.stringify({
          sender: {
            name: senderName,

            email: senderEmail,
          },

          to: [
            {
              email: to.trim(),
            },
          ],

          subject,

          htmlContent: html,

          textContent: text,
        }),

        signal: AbortSignal.timeout(15000),
      }
    );

    const data = await response
      .json()
      .catch(() => ({}));

    // Check Brevo API response

    if (!response.ok) {
      const error = new Error(
        data.message ||
        "Brevo email sending failed"
      );

      error.providerStatus = response.status;

      error.providerCode = data.code;

      throw error;
    }

    console.log(
      "[Brevo] Email accepted:",
      data.messageId
    );

    // Keep compatibility with previous
    // LedgerGuard reminder service.

    return {
      id: data.messageId,
      messageId: data.messageId,
      success: true,
    };

  } catch (error) {
    console.error(
      "[Brevo] Email sending failed:",
      error.providerStatus || "",
      error.providerCode || "",
      error.message
    );

    throw error;
  }
};


// ============================================
// 1. ORGANIZATION EMAIL VERIFICATION
// ============================================

export async function sendVerificationEmail({
  email,
  name,
  adminName,
  organizationName,
  token,
  verificationToken,
  verificationUrl,
}) {
  const { clientUrl } = getEmailConfig();

  const recipientName =
    name || adminName || "Administrator";

  const organization =
    organizationName || "your workspace";

  const verificationCode =
    token || verificationToken;

  let url;

  if (verificationUrl) {
    url = verificationUrl;
  } else {
    if (!verificationCode) {
      throw new Error(
        "Email verification token is required"
      );
    }

    const link = new URL(
      "/verify",
      clientUrl
    );

    link.searchParams.set(
      "token",
      verificationCode
    );

    link.searchParams.set(
      "email",
      email
    );

    url = link.toString();
  }

  const html = emailTemplate({
    heading: "Verify your email address",

    content: `
      <p>
        Hello ${escapeHtml(recipientName)},
      </p>

      <p>
        Welcome to LedgerGuard!
      </p>

      <p>
        Your organization
        <strong>${escapeHtml(organization)}</strong>
        has been registered successfully.
      </p>

      <p>
        Please verify your email address
        to activate your administrator account
        and start managing your billing workspace.
      </p>
    `,

    buttonText: "Verify email address",

    buttonUrl: url,

    footer:
      "This verification link expires in 30 minutes. " +
      "If you did not create this account, " +
      "you can ignore this email.",
  });

  return sendEmail({
    to: email,

    subject:
      "Verify your email - LedgerGuard",

    html,

    text: `
Hello ${recipientName},

Welcome to LedgerGuard.

Your organization ${organization}
has been registered successfully.

Verify your email address:

${url}

This verification link expires in 30 minutes.

Regards,
LedgerGuard Team
    `,
  });
}

// ============================================
// 2. TEAM MEMBER INVITATION EMAIL
// ============================================

export async function sendTeamInvitationEmail({
  email,
  name,
  organizationName,
  token,
}) {
  const { clientUrl } = getEmailConfig();

  if (!token) {
    throw new Error(
      "Invitation token is required"
    );
  }

  const invitationUrl = new URL(
    "/accept-invitation",
    clientUrl
  );

  invitationUrl.searchParams.set(
    "token",
    token
  );

  const html = emailTemplate({
    heading: "You are invited!",

    content: `
      <p>
        Hello ${escapeHtml(name)},
      </p>

      <p>
        You have been invited to join
        <strong>
          ${escapeHtml(organizationName)}
        </strong>
        on LedgerGuard.
      </p>

      <p>
        LedgerGuard helps your organization
        manage invoices, payments, customers
        and financial transactions.
      </p>

      <div style="
        background-color:#eef2ff;
        border-radius:10px;
        padding:18px;
        margin:20px 0;
      ">

        <p style="
          margin:0;
          color:#4338ca;
          font-weight:600;
        ">
          Assigned role: Member
        </p>

        <p style="
          margin:8px 0 0;
          color:#6366f1;
          font-size:13px;
        ">
          Access your organization's billing
          workspace according to your permissions.
        </p>

      </div>

      <p>
        Click the button below to accept
        your invitation and create your password.
      </p>
    `,

    buttonText: "Accept invitation",

    buttonUrl: invitationUrl.toString(),

    footer:
      "This invitation expires in 24 hours " +
      "and can only be used once. " +
      "If you were not expecting this invitation, " +
      "you can ignore this email.",
  });

  return sendEmail({
    to: email,

    subject:
      `Join ${organizationName} on LedgerGuard`,

    html,

    text: `
Hello ${name},

You have been invited to join
${organizationName} on LedgerGuard.

Assigned role: Member

Accept your invitation:

${invitationUrl.toString()}

This invitation expires in 24 hours.

Regards,
LedgerGuard Team
    `,
  });
}

// ============================================
// 3. AUTOMATIC PAYMENT REMINDER EMAIL
// ============================================

export async function sendPaymentReminderEmail({
  invoice,
  organizationName,
}) {
  if (!invoice) {
    throw new Error(
      "Invoice information is required"
    );
  }

  if (!invoice.customerEmail) {
    throw new Error(
      "Customer email is missing"
    );
  }

  const currency =
    invoice.currency || "INR";

  const currencyFactor =
    currency === "JPY" ? 1 : 100;

  const total = Number(invoice.total);

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error(
      "Invalid invoice amount"
    );
  }

  const amount =
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(total / currencyFactor);

  const date = new Date(invoice.dueDate);

  if (Number.isNaN(date.getTime())) {
    throw new Error(
      "Invalid invoice due date"
    );
  }

  const dueDate =
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);

  const customerName =
    invoice.customerName || "Customer";

  const organization =
    organizationName || "Your service provider";

  const invoiceNumber =
    invoice.invoiceNumber || String(invoice._id);

  const html = emailTemplate({
    heading: "Payment reminder",

    content: `
      <p>
        Hello ${escapeHtml(customerName)},
      </p>

      <p>
        This is a friendly payment reminder from
        <strong>${escapeHtml(organization)}</strong>.
      </p>

      <p>
        Our records indicate that the
        following invoice is overdue.
      </p>

      <!-- INVOICE SUMMARY -->

      <div style="
        border:1px solid #e2e8f0;
        border-radius:12px;
        overflow:hidden;
        margin:24px 0;
      ">

        <div style="
          background-color:#fffbeb;
          padding:15px 20px;
          color:#b45309;
          font-size:13px;
          font-weight:600;
        ">

          OUTSTANDING PAYMENT

        </div>

        <div style="padding:20px;">

          <table style="
            width:100%;
            font-size:14px;
            border-collapse:collapse;
          ">

            <tr>

              <td style="
                padding:10px 0;
                color:#64748b;
              ">
                Invoice number
              </td>

              <td style="
                text-align:right;
                font-weight:600;
              ">
                ${escapeHtml(invoiceNumber)}
              </td>

            </tr>

            <tr>

              <td style="
                padding:10px 0;
                color:#64748b;
              ">
                Payment due date
              </td>

              <td style="text-align:right;">
                ${escapeHtml(dueDate)}
              </td>

            </tr>

            <tr>

              <td style="
                padding:10px 0;
                color:#64748b;
              ">
                Currency
              </td>

              <td style="text-align:right;">
                ${escapeHtml(currency)}
              </td>

            </tr>

            <tr>

              <td style="
                padding:15px 0;
                border-top:1px solid #e2e8f0;
                font-weight:600;
              ">
                Amount due
              </td>

              <td style="
                text-align:right;
                border-top:1px solid #e2e8f0;
                font-size:24px;
                font-weight:700;
                color:#4f46e5;
              ">

                ${escapeHtml(amount)}

              </td>

            </tr>

          </table>

        </div>

      </div>

      <p>
        Please arrange payment at your
        earliest convenience.
      </p>

      <p>
        Contact ${escapeHtml(organization)}
        if you have questions regarding
        this invoice.
      </p>
    `,

    footer:
      "If you have already completed this payment, " +
      "please contact your service provider " +
      "to confirm your payment status.",
  });

  return sendEmail({
    to: invoice.customerEmail,

    subject:
      `Payment reminder - ${invoiceNumber}`,

    html,

    text: `
Hello ${customerName},

This is a payment reminder from ${organization}.

Invoice number: ${invoiceNumber}
Due date: ${dueDate}
Currency: ${currency}
Amount due: ${amount}

Please arrange payment at your
earliest convenience.

If you have already paid, please
contact your service provider.

Regards,
LedgerGuard Team
    `,
  });
}

// ============================================
// 4. PASSWORD RESET EMAIL
// ============================================

export async function sendPasswordResetEmail({
  email,
  name,
  token,
}) {
  const { clientUrl } = getEmailConfig();

  if (!token) {
    throw new Error(
      "Password reset token is required"
    );
  }

  const resetUrl = new URL(
    "/reset-password",
    clientUrl
  );

  resetUrl.searchParams.set(
    "token",
    token
  );

  const html = emailTemplate({
    heading: "Reset your password",

    content: `
      <p>
        Hello ${escapeHtml(name)},
      </p>

      <p>
        We received a request to reset
        the password for your LedgerGuard account.
      </p>

      <p>
        Click the button below to create
        a new account password.
      </p>

      <div style="
        background-color:#eef2ff;
        border-radius:10px;
        padding:18px;
        margin:20px 0;
      ">

        <p style="
          margin:0;
          font-weight:600;
          color:#4338ca;
        ">
          Account security
        </p>

        <p style="
          margin:8px 0 0;
          color:#475569;
          font-size:13px;
        ">
          After resetting your password,
          your existing sessions will be
          invalidated. You will need to
          sign in again.
        </p>

      </div>

      <p>
        For your security, never share
        this password reset link with anyone.
      </p>
    `,

    buttonText: "Reset password",

    buttonUrl: resetUrl.toString(),

    footer:
      "This password reset link expires in " +
      "30 minutes and can only be used once. " +
      "If you did not request a password reset, " +
      "you can safely ignore this email.",
  });

  return sendEmail({
    to: email,

    subject:
      "Reset your password - LedgerGuard",

    html,

    text: `
Hello ${name},

We received a request to reset
your LedgerGuard account password.

Reset your password using this link:

${resetUrl.toString()}

This link expires in 30 minutes
and can only be used once.

If you did not request a password
reset, ignore this email.

Regards,
LedgerGuard Team
    `,
  });
}
