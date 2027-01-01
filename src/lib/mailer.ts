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

export type EmailAttachment = {
  filename: string;
  content: Buffer;
  contentType?: string;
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



function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export type OrderEmailItem = {
  name: string;
  variantLabel?: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderEmailAddress = {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
};

export type SendOrderCreatedEmailParams = {
  to: string;
  customerName?: string;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  gstin?: string;
  notes?: string;
  items: OrderEmailItem[];
  shippingAddress: OrderEmailAddress;
  attachments?: EmailAttachment[];
};

export async function sendOrderCreatedEmail({
  to,
  customerName,
  orderNumber,
  paymentMethod,
  paymentStatus,
  status,
  subtotal,
  shippingFee,
  taxAmount,
  totalAmount,
  gstin,
  notes,
  items,
  shippingAddress,
  attachments,
}: SendOrderCreatedEmailParams) {
  if (!to) return;

  const from =
    process.env.EMAIL_FROM || `Trumate <${process.env.SMTP_USER}>`;

  const greetingName = escapeHtml(
    customerName?.trim() || shippingAddress.fullName || "there"
  );
  const safeOrderNumber = escapeHtml(orderNumber);

  const itemRowsHtml = items
    .map((item) => {
      const variantText = item.variantLabel
        ? ` <span style="color:#78716c;">(${escapeHtml(item.variantLabel)})</span>`
        : "";
      const skuText = item.sku
        ? `<div style="font-size:11px;color:#78716c;margin-top:2px;">SKU: ${escapeHtml(item.sku)}</div>`
        : "";

      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#1c1917;">
            <strong>${escapeHtml(item.name)}</strong>${variantText}${skuText}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#44403c;text-align:center;">
            ${item.quantity}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#1c1917;text-align:right;white-space:nowrap;">
            ${formatInr(item.lineTotal)}
          </td>
        </tr>
      `;
    })
    .join("");

  const addressLines = [
    shippingAddress.fullName,
    shippingAddress.line1,
    shippingAddress.line2,
    `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postalCode}`,
    shippingAddress.country || "India",
    `Phone: ${shippingAddress.phone}`,
  ]
    .filter(Boolean)
    .map((line) => escapeHtml(String(line)))
    .join("<br />");

  const textItems = items
    .map(
      (item) =>
        `- ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""} x${item.quantity}: ${formatInr(item.lineTotal)}`
    )
    .join("\n");

  const text = [
    `Hi ${customerName?.trim() || shippingAddress.fullName || "there"},`,
    "",
    `Your Trumate order ${orderNumber} has been placed and is ${status}.`,
    `Payment: ${paymentMethod} (${paymentStatus})`,
    "",
    "Items:",
    textItems,
    "",
    `Subtotal: ${formatInr(subtotal)}`,
    `Shipping: ${shippingFee === 0 ? "FREE" : formatInr(shippingFee)}`,
    ...(taxAmount > 0 ? [`Tax: ${formatInr(taxAmount)}`] : []),
    `Total: ${formatInr(totalAmount)}`,
    ...(gstin ? [`GSTIN: ${gstin}`] : []),
    "",
    "Delivery Address:",
    shippingAddress.fullName,
    shippingAddress.line1,
    ...(shippingAddress.line2 ? [shippingAddress.line2] : []),
    `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postalCode}`,
    shippingAddress.country || "India",
    `Phone: ${shippingAddress.phone}`,
    ...(notes ? ["", `Notes: ${notes}`] : []),
  ].join("\n");

  await mailTransporter.sendMail({
    from,
    to,
    subject: `Order confirmed — ${orderNumber} | Trumate`,
    text,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#FAF9F6;padding:24px;color:#1c1917;">
        <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:28px;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1C3516;">
            Order Confirmation
          </p>
          <h2 style="margin:0 0 10px;color:#1C3516;font-size:22px;">
            Thank you for your order
          </h2>
          <p style="margin:0 0 20px;font-size:14px;color:#44403c;line-height:1.5;">
            Hi ${greetingName}, your order <strong>${safeOrderNumber}</strong> has been placed and its current status is <strong>${escapeHtml(status)}</strong>.
          </p>

          <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
            <thead>
              <tr>
                <th style="text-align:left;padding:8px;border-bottom:2px solid #1C3516;font-size:12px;color:#1C3516;">Item</th>
                <th style="text-align:center;padding:8px;border-bottom:2px solid #1C3516;font-size:12px;color:#1C3516;">Qty</th>
                <th style="text-align:right;padding:8px;border-bottom:2px solid #1C3516;font-size:12px;color:#1C3516;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemRowsHtml}
            </tbody>
          </table>

          <table style="width:100%;border-collapse:collapse;margin-bottom:22px;font-size:13px;">
            <tr>
              <td style="padding:4px 0;color:#57534e;">Subtotal</td>
              <td style="padding:4px 0;text-align:right;color:#1c1917;">${formatInr(subtotal)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#57534e;">Shipping</td>
              <td style="padding:4px 0;text-align:right;color:#1c1917;">${shippingFee === 0 ? "FREE" : formatInr(shippingFee)}</td>
            </tr>
            ${
              taxAmount > 0
                ? `<tr><td style="padding:4px 0;color:#57534e;">Tax</td><td style="padding:4px 0;text-align:right;color:#1c1917;">${formatInr(taxAmount)}</td></tr>`
                : ""
            }
            <tr>
              <td style="padding:10px 0 0;border-top:1px solid #e7e5e4;font-weight:700;color:#1C3516;font-size:15px;">Total</td>
              <td style="padding:10px 0 0;border-top:1px solid #e7e5e4;text-align:right;font-weight:700;color:#1C3516;font-size:15px;">${formatInr(totalAmount)}</td>
            </tr>
          </table>

          <div style="background:#FAF9F6;border:1px solid #e7e5e4;border-radius:12px;padding:14px 16px;font-size:13px;color:#44403c;line-height:1.55;">
            <div style="font-weight:700;color:#1C3516;margin-bottom:4px;">Delivery Address</div>
            <div>${addressLines}</div>
            <div style="margin-top:10px;font-size:12px;color:#57534e;">
              Payment: <strong>${escapeHtml(paymentMethod)}</strong> (${escapeHtml(paymentStatus)})
              ${gstin ? ` · GSTIN: <strong>${escapeHtml(gstin)}</strong>` : ""}
            </div>
            ${
              notes
                ? `<div style="margin-top:6px;font-size:12px;color:#57534e;">Notes: ${escapeHtml(notes)}</div>`
                : ""
            }
          </div>
        </div>
      </div>
    `,
    ...(attachments?.length ? { attachments } : {}),
  });
}



export type SendOrderStatusUpdatedEmailParams = {
  to: string;
  customerName?: string;
  orderNumber: string;
  previousStatus?: string;
  status: string;
  previousPaymentStatus?: string;
  paymentStatus: string;
  totalAmount?: number;
  tracking?: {
    carrier?: string;
    trackingCode?: string;
    updatedAt?: Date | string;
  };
  attachments?: EmailAttachment[];
};

export async function sendOrderStatusUpdatedEmail({
  to,
  customerName,
  orderNumber,
  previousStatus,
  status,
  previousPaymentStatus,
  paymentStatus,
  totalAmount,
  tracking,
  attachments,
}: SendOrderStatusUpdatedEmailParams) {
  if (!to) return;

  const from =
    process.env.EMAIL_FROM || `Trumate <${process.env.SMTP_USER}>`;

  const greetingName = escapeHtml(customerName?.trim() || "there");
  const safeOrderNumber = escapeHtml(orderNumber);
  const statusChanged =
    Boolean(previousStatus) && previousStatus !== status;
  const paymentChanged =
    Boolean(previousPaymentStatus) && previousPaymentStatus !== paymentStatus;

  const carrier = tracking?.carrier?.trim() || "";
  const trackingCode = tracking?.trackingCode?.trim() || "";

  const subject = statusChanged
    ? `Order ${orderNumber} is now ${status} | Trumate`
    : paymentChanged
      ? `Payment ${paymentStatus} for order ${orderNumber} | Trumate`
      : `Order ${orderNumber} update | Trumate`;

  const trackingTextLines = [
    ...(carrier ? [`Carrier: ${carrier}`] : []),
    ...(trackingCode ? [`Tracking ID: ${trackingCode}`] : []),
  ];

  const text = [
    `Hi ${customerName?.trim() || "there"},`,
    "",
    statusChanged
      ? `Your Trumate order ${orderNumber} status changed from ${previousStatus} to ${status}.`
      : `Your Trumate order ${orderNumber} status is ${status}.`,
    paymentChanged
      ? `Payment status changed from ${previousPaymentStatus} to ${paymentStatus}.`
      : `Payment status: ${paymentStatus}.`,
    ...(typeof totalAmount === "number"
      ? [`Order total: ${formatInr(totalAmount)}`]
      : []),
    ...trackingTextLines,
  ].join("\n");

  const trackingHtml =
    carrier || trackingCode
      ? `
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid #e7e5e4;font-size:13px;color:#44403c;">
            <div style="font-weight:700;color:#1C3516;margin-bottom:4px;">Shipment Tracking</div>
            ${carrier ? `<div>Carrier: <strong>${escapeHtml(carrier)}</strong></div>` : ""}
            ${trackingCode ? `<div>Tracking ID: <strong>${escapeHtml(trackingCode)}</strong></div>` : ""}
          </div>
        `
      : "";

  await mailTransporter.sendMail({
    from,
    to,
    subject,
    text,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#FAF9F6;padding:24px;color:#1c1917;">
        <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:28px;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1C3516;">
            Order Update
          </p>
          <h2 style="margin:0 0 10px;color:#1C3516;font-size:22px;">
            ${escapeHtml(status)}
          </h2>
          <p style="margin:0 0 20px;font-size:14px;color:#44403c;line-height:1.5;">
            Hi ${greetingName}, there is an update on your Trumate order <strong>${safeOrderNumber}</strong>.
          </p>

          <div style="background:#FAF9F6;border:1px solid #e7e5e4;border-radius:12px;padding:14px 16px;font-size:13px;color:#44403c;line-height:1.6;">
            <div>
              Order Status:
              ${
                statusChanged
                  ? `<span style="color:#78716c;text-decoration:line-through;">${escapeHtml(previousStatus!)}</span> → `
                  : ""
              }
              <strong style="color:#1C3516;">${escapeHtml(status)}</strong>
            </div>
            <div>
              Payment Status:
              ${
                paymentChanged
                  ? `<span style="color:#78716c;text-decoration:line-through;">${escapeHtml(previousPaymentStatus!)}</span> → `
                  : ""
              }
              <strong style="color:#1c1917;">${escapeHtml(paymentStatus)}</strong>
            </div>
            ${
              typeof totalAmount === "number"
                ? `<div>Order Total: <strong>${formatInr(totalAmount)}</strong></div>`
                : ""
            }
            ${trackingHtml}
          </div>
        </div>
      </div>
    `,
    ...(attachments?.length ? { attachments } : {}),
  });
}