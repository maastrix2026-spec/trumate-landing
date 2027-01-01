import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";

export interface ReceiptPdfInput {
  orderNumber: string;
  createdAt: Date | string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  currency?: string;
  gstin?: string;
  notes?: string;
  customerEmail?: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
  };
  tracking?: {
    carrier?: string;
    trackingCode?: string;
  };
  items: {
    sku?: string;
    name: string;
    variantLabel?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
}

let cachedLogoBytes: Buffer | null = null;

async function getLogoBytes(): Promise<Buffer | null> {
  if (cachedLogoBytes) return cachedLogoBytes;
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    cachedLogoBytes = await fs.readFile(logoPath);
    return cachedLogoBytes;
  } catch {
    return null;
  }
}

// StandardFonts cannot render the ₹ glyph reliably in all viewers; use INR prefix or Rs.
function formatMoney(amount: number): string {
  return `INR ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export async function buildOrderReceiptPdf(
  data: ReceiptPdfInput,
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait
  const { width, height } = page.getSize();

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const brandGreen = rgb(0.11, 0.208, 0.086); // #1C3516
  const ink = rgb(0.11, 0.11, 0.11);
  const muted = rgb(0.42, 0.42, 0.45);
  const rule = rgb(0.86, 0.86, 0.84);

  // Watermark from /logo.png (straight, low opacity)
  const logoBytes = await getLogoBytes();
  if (logoBytes) {
    try {
      const logoImg = await pdfDoc.embedPng(logoBytes);
      const dims = logoImg.scaleToFit(280, 280);
      page.drawImage(logoImg, {
        x: (width - dims.width) / 2,
        y: (height - dims.height) / 2,
        width: dims.width,
        height: dims.height,
        opacity: 0.07,
      });

      // Header thumbnail
      const thumb = logoImg.scaleToFit(36, 36);
      page.drawImage(logoImg, {
        x: 40,
        y: height - 82,
        width: thumb.width,
        height: thumb.height,
      });
    } catch {
      // Fallback text watermark if PNG variant isn't supported by pdf-lib
      page.drawText("TRUMATE GROUP", {
        x: 130,
        y: height / 2,
        size: 42,
        font: bold,
        color: rgb(0.11, 0.208, 0.086),
        opacity: 0.06,
        rotate: degrees(0),
      });
    }
  }

  // Top accent bar
  page.drawRectangle({
    x: 40,
    y: height - 42,
    width: width - 80,
    height: 4,
    color: brandGreen,
  });

  // Brand + meta
  page.drawText("TRUMATE GROUP", {
    x: 86,
    y: height - 68,
    size: 16,
    font: bold,
    color: brandGreen,
  });
  page.drawText("Official Order & Fulfillment Receipt · trumategroup.com", {
    x: 86,
    y: height - 83,
    size: 9,
    font: regular,
    color: muted,
  });

  const issued = new Date(data.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  page.drawText(`Order #: ${data.orderNumber}`, {
    x: width - 210,
    y: height - 66,
    size: 10,
    font: bold,
    color: ink,
  });
  page.drawText(`Status: ${data.status}`, {
    x: width - 210,
    y: height - 80,
    size: 9,
    font: bold,
    color: brandGreen,
  });
  page.drawText(`Issued: ${issued}`, {
    x: width - 210,
    y: height - 93,
    size: 9,
    font: regular,
    color: muted,
  });
  if (data.gstin) {
    page.drawText(`GSTIN: ${data.gstin}`, {
      x: width - 210,
      y: height - 106,
      size: 9,
      font: regular,
      color: ink,
    });
  }

  // Divider
  page.drawLine({
    start: { x: 40, y: height - 122 },
    end: { x: width - 40, y: height - 122 },
    thickness: 1,
    color: rule,
  });

  // Bill & Ship To
  let y = height - 144;
  page.drawText("BILL & SHIP TO", { x: 40, y, size: 8, font: bold, color: muted });
  page.drawText("PAYMENT & DISPATCH", {
    x: 340,
    y,
    size: 8,
    font: bold,
    color: muted,
  });

  y -= 15;
  page.drawText(data.shippingAddress.fullName, {
    x: 40,
    y,
    size: 10,
    font: bold,
    color: ink,
  });
  page.drawText(`${data.paymentMethod} (${data.paymentStatus})`, {
    x: 340,
    y,
    size: 9.5,
    font: bold,
    color: ink,
  });

  const addrLines = [
    data.shippingAddress.line1,
    data.shippingAddress.line2,
    `${data.shippingAddress.city}, ${data.shippingAddress.state} - ${data.shippingAddress.postalCode}`,
    data.shippingAddress.country || "India",
    `Phone: ${data.shippingAddress.phone}`,
  ].filter(Boolean) as string[];

  let addrY = y - 14;
  for (const line of addrLines) {
    page.drawText(line, { x: 40, y: addrY, size: 9, font: regular, color: ink });
    addrY -= 12;
  }

  let shipY = y - 14;
  if (data.tracking?.carrier) {
    page.drawText(`Carrier: ${data.tracking.carrier}`, {
      x: 340,
      y: shipY,
      size: 9,
      font: regular,
      color: ink,
    });
    shipY -= 12;
  }
  if (data.tracking?.trackingCode) {
    page.drawText(`AWB: ${data.tracking.trackingCode}`, {
      x: 340,
      y: shipY,
      size: 9,
      font: regular,
      color: ink,
    });
  }

  // Table header
  y = Math.min(addrY, shipY) - 18;
  page.drawLine({
    start: { x: 40, y: y + 10 },
    end: { x: width - 40, y: y + 10 },
    thickness: 1,
    color: brandGreen,
  });
  page.drawText("Item", { x: 40, y, size: 8.5, font: bold, color: ink });
  page.drawText("SKU", { x: 290, y, size: 8.5, font: bold, color: ink });
  page.drawText("Qty", { x: 375, y, size: 8.5, font: bold, color: ink });
  page.drawText("Unit", { x: 420, y, size: 8.5, font: bold, color: ink });
  page.drawText("Total", { x: 495, y, size: 8.5, font: bold, color: ink });

  y -= 18;
  for (const item of data.items) {
    if (y < 140) break; // guard single-page overflow; extend with addPage if needed
    const label = item.variantLabel
      ? `${item.name} (${item.variantLabel})`
      : item.name;
    page.drawText(label.slice(0, 44), {
      x: 40,
      y,
      size: 9,
      font: regular,
      color: ink,
    });
    page.drawText((item.sku || "-").slice(0, 14), {
      x: 290,
      y,
      size: 8.5,
      font: regular,
      color: muted,
    });
    page.drawText(String(item.quantity), {
      x: 375,
      y,
      size: 9,
      font: regular,
      color: ink,
    });
    page.drawText(formatMoney(item.unitPrice), {
      x: 420,
      y,
      size: 9,
      font: regular,
      color: ink,
    });
    page.drawText(formatMoney(item.lineTotal), {
      x: 495,
      y,
      size: 9,
      font: bold,
      color: ink,
    });
    y -= 18;
  }

  // Totals
  y -= 10;
  page.drawLine({
    start: { x: 340, y: y + 8 },
    end: { x: width - 40, y: y + 8 },
    thickness: 0.8,
    color: rule,
  });

  const rows: [string, string, boolean][] = [
    ["Subtotal", formatMoney(data.subtotal), false],
    [
      "Shipping",
      data.shippingFee === 0 ? "Free" : formatMoney(data.shippingFee),
      false,
    ],
    ["Tax (GST)", formatMoney(data.taxAmount), false],
    ["Total", formatMoney(data.totalAmount), true],
  ];

  for (const [label, val, isTotal] of rows) {
    page.drawText(label, {
      x: 345,
      y,
      size: isTotal ? 11 : 9.5,
      font: isTotal ? bold : regular,
      color: ink,
    });
    page.drawText(val, {
      x: 455,
      y,
      size: isTotal ? 11 : 9.5,
      font: isTotal ? bold : regular,
      color: isTotal ? brandGreen : ink,
    });
    y -= isTotal ? 20 : 15;
  }

  if (data.notes) {
    page.drawText(`Notes: ${data.notes.slice(0, 120)}`, {
      x: 40,
      y: 88,
      size: 8.5,
      font: regular,
      color: muted,
    });
  }

  page.drawText(
    "System-generated receipt for Trumate Group order records.",
    { x: 40, y: 48, size: 8, font: regular, color: muted },
  );

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}