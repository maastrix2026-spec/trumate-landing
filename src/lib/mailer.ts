import nodemailer from "nodemailer";

const port = Number(process.env.SMTP_PORT || 587);

export const mailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port,
  secure: port === 465, // false for 587 (STARTTLS), true for 465 (SSL)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

type SendResetEmailParams = {
  to: string;
  name?: string;
  resetUrl: string;
};

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendResetEmailParams) {
  const from =
    process.env.EMAIL_FROM || `Trumate <${process.env.SMTP_USER}>`;

  await mailTransporter.sendMail({
    from,
    to,
    subject: "Reset your Trumate account password",
    text: `Hi ${name || "there"},\n\nReset your Trumate password using the link below (expires in 15 minutes):\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #1c1917;">
        <h2 style="color: #1C3516;">Reset your password</h2>
        <p>Hi ${name || "there"},</p>
        <p>We received a request to reset the password for your Trumate account. This link expires in 15 minutes.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background:#1C3516;color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;display:inline-block;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; color: #57534e;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}