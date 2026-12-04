
import { Resend } from "resend";

let resendClient = null;

const getResendClient = () => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }

  return resendClient;
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export const sendVerificationEmail = async ({
  email,
  name,
  token,
}) => {
  const from = process.env.RESEND_FROM_EMAIL;
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!from || !apiBaseUrl) {
    throw new Error(
      "RESEND_FROM_EMAIL and API_BASE_URL must be configured"
    );
  }

  const verificationUrl = new URL(
    "/api/v1/onboarding/verify-email",
    apiBaseUrl
  );

  verificationUrl.searchParams.set("token", token);
  verificationUrl.searchParams.set("email", email);

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(verificationUrl.toString());

  const { data, error } = await getResendClient().emails.send({
    from,
    to: email,
    subject: "Verify your LedgerGuard email address",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to LedgerGuard!</h2>
        <p>Hello ${safeName},</p>
        <p>Your organization has been created successfully.</p>
        <p>Please verify your email address to activate your administrator access.</p>
        <a
          href="${safeUrl}"
          style="display:inline-block;padding:12px 20px;background:#059669;color:white;text-decoration:none;border-radius:6px;"
        >
          Verify Email Address
        </a>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request this registration, you can ignore this email.</p>
        <p>Regards,<br/>LedgerGuard Team</p>
      </div>
    `,
    text: `
Welcome to LedgerGuard, ${name}.

Your organization has been created successfully.

Verify your email address using this link:
${verificationUrl.toString()}

This link expires in 30 minutes and can only be used once.
    `,
  });

  if (error) {
    throw new Error(`Resend email failed: ${error.message}`);
  }

  console.log("[Email] Verification email accepted by Resend");
  console.log("[Email] Resend Email ID:", data?.id);

  return data;
};
