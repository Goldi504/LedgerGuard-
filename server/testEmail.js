import "dotenv/config";

const response = await fetch(
  "https://api.brevo.com/v3/smtp/email",
  {
    method: "POST",

    headers: {
      accept: "application/json",

      "content-type": "application/json",

      "api-key": process.env.BREVO_API_KEY,
    },

    body: JSON.stringify({
      sender: {
        name: "LedgerGuard",

        email: process.env.BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: "your-other-email@gmail.com",
        },
      ],

      subject: "LedgerGuard Email Test",

      htmlContent: `
        <h1>LedgerGuard</h1>

        <p>Congratulations!</p>

        <p>Brevo email integration test.</p>
      `,
    }),

    signal: AbortSignal.timeout(15000),
  }
);

const data = await response.json();

console.log("Status:", response.status);

console.log("Response:", data);

if (!response.ok) {
  process.exitCode = 1;
}