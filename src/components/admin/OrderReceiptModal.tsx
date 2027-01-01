"use client";

import React, { useEffect } from "react";
import { Printer, X, FileText, Truck, CreditCard } from "lucide-react";

export interface ReceiptOrder {
  id: string;
  orderNumber: string;
  user?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  items: {
    sku?: string;
    name: string;
    variantLabel?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  shippingAddress: {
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
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  currency?: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  notes?: string;
  gstin?: string;
  tracking?: {
    carrier?: string;
    trackingCode?: string;
    updatedAt?: string | null;
  };
  createdAt: string;
}

interface OrderReceiptModalProps {
  order: ReceiptOrder | null;
  open: boolean;
  onClose: () => void;
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function OrderReceiptModal({
  order,
  open,
  onClose,
}: OrderReceiptModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !order) return null;

  const issuedDate = new Date(order.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handlePrint = () => {
    const prevTitle = document.title;
    document.title = `Receipt-${order.orderNumber}`;
    
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restore);
    };

    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px] print:static print:block print:bg-white print:p-0 print:backdrop-blur-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <style jsx global>{`
        .receipt-scroll::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .receipt-scroll::-webkit-scrollbar-track {
          background: #f5f5f4;
        }
        .receipt-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 9999px;
          border: 2px solid #f5f5f4;
        }
        .receipt-scroll::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .receipt-scroll {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f5f5f4;
        }

        @media print {
          body * {
            visibility: hidden;
          }
          .receipt-print-root,
          .receipt-print-root * {
            visibility: visible;
          }
          .receipt-print-root {
            position: fixed;
            inset: 0;
            width: 100%;
            max-width: none;
            max-height: none;
            overflow: visible;
            border: 0;
            border-radius: 0;
            box-shadow: none;
            background: #ffffff;
          }
          .receipt-watermark-layer {
            position: fixed;
            inset: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
        }
      `}</style>

      {/* Modal Shell */}
      <div
        className="receipt-print-root relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-2xl print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-[#FAF9F5] px-6 py-3.5 print:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#1C3516]/20 bg-[#1C3516]/5 text-[#1C3516]">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <div>
              <span
                id="receipt-modal-title"
                className="block text-sm font-semibold tracking-tight text-stone-900"
              >
                Tax &amp; Fulfillment Receipt
              </span>
              <span className="block font-mono text-[11px] text-stone-500">
                {order.orderNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1C3516] px-3.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#152810]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              aria-label="Close receipt"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="receipt-scroll relative flex-1 overflow-y-auto bg-white px-8 py-8 text-stone-900 print:overflow-visible print:px-4 print:py-2">
          {/* Watermark Layer */}
          <div
            aria-hidden="true"
            className="receipt-watermark-layer pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
          >
            <img
              src="/logo.png"
              alt=""
              className="w-72 max-w-[60%] object-contain opacity-[0.06] select-none print:w-96 print:opacity-[0.08]"
            />
          </div>

          {/* Foreground Content */}
          <div className="relative z-10">
            {/* Accent Top Rule */}
            <div className="mb-6 h-1 w-full rounded-full bg-[#1C3516] print:bg-[#1C3516]" />

            {/* Header: Brand + Invoice Meta */}
            <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-6 sm:flex-row sm:items-start">
              <div className="flex items-start gap-3.5">
                <img
                  src="/logo.png"
                  alt="Trumate Group"
                  className="h-11 w-11 shrink-0 rounded-lg border border-stone-200 bg-white object-contain p-1"
                />
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[#1C3516]">
                    TRUMATE GROUP
                  </h2>
                  <p className="text-xs font-medium text-stone-500">
                    Official Order &amp; Fulfillment Receipt
                  </p>
                  <p className="mt-1.5 text-[11px] text-stone-500">
                    trumategroup.com · India
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="inline-flex items-center rounded-md border border-[#1C3516]/25 bg-[#1C3516]/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1C3516]">
                  {order.status}
                </div>
                <dl className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-stone-500">Order #</dt>
                    <dd className="font-mono font-semibold text-stone-900">
                      {order.orderNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-stone-500">Issued</dt>
                    <dd className="font-medium text-stone-800">{issuedDate}</dd>
                  </div>
                  {order.gstin && (
                    <div className="flex justify-between gap-6 sm:justify-end">
                      <dt className="text-stone-500">GSTIN</dt>
                      <dd className="font-mono font-medium text-stone-900">
                        {order.gstin}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            {/* Parties & Fulfillment Details */}
            <div className="grid gap-6 border-b border-stone-200 py-6 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                  Bill &amp; Ship To
                </p>
                <p className="mt-2 text-sm font-semibold text-stone-900">
                  {order.shippingAddress.fullName}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2
                    ? `, ${order.shippingAddress.line2}`
                    : ""}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} –{" "}
                  {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.country || "India"}
                </p>
                <p className="mt-2 text-xs text-stone-600">
                  Phone:{" "}
                  <span className="font-medium text-stone-900">
                    {order.shippingAddress.phone}
                  </span>
                  {order.user?.email ? (
                    <>
                      <span className="mx-1.5 text-stone-300">|</span>
                      <span>{order.user.email}</span>
                    </>
                  ) : null}
                </p>
              </div>

              <div className="space-y-4 rounded-lg border border-stone-200/80 bg-stone-50/70 p-4 print:bg-white">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                    <CreditCard className="h-3 w-3 text-[#1C3516]" />
                    Payment
                  </p>
                  <p className="mt-1 text-xs font-semibold text-stone-900">
                    {order.paymentMethod}
                  </p>
                  <p className="text-xs text-stone-600">
                    Status:{" "}
                    <span className="font-semibold text-stone-900">
                      {order.paymentStatus}
                    </span>
                  </p>
                </div>

                {(order.tracking?.carrier || order.tracking?.trackingCode) && (
                  <div className="border-t border-stone-200 pt-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      <Truck className="h-3 w-3 text-[#1C3516]" />
                      Dispatch
                    </p>
                    {order.tracking.carrier && (
                      <p className="mt-1 text-xs font-semibold text-stone-900">
                        {order.tracking.carrier}
                      </p>
                    )}
                    {order.tracking.trackingCode && (
                      <p className="font-mono text-[11px] text-stone-600">
                        AWB: {order.tracking.trackingCode}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="py-6">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-stone-300 bg-stone-50/90 text-[10px] font-semibold uppercase tracking-[0.08em] text-stone-600">
                    <th className="py-2.5 pl-3 pr-2">#</th>
                    <th className="px-2 py-2.5">Item Description</th>
                    <th className="px-2 py-2.5">SKU</th>
                    <th className="px-2 py-2.5 text-right">Qty</th>
                    <th className="px-2 py-2.5 text-right">Unit Price</th>
                    <th className="py-2.5 pl-2 pr-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {order.items.map((item, idx) => (
                    <tr key={`${item.sku ?? item.name}-${idx}`}>
                      <td className="py-3 pl-3 pr-2 align-top tabular-nums text-stone-500">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-3 align-top">
                        <p className="font-medium text-stone-900">
                          {item.name}
                        </p>
                        {item.variantLabel && (
                          <p className="mt-0.5 text-[11px] text-stone-500">
                            Variant: {item.variantLabel}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-3 align-top font-mono text-[11px] text-stone-600">
                        {item.sku || "—"}
                      </td>
                      <td className="px-2 py-3 text-right align-top font-medium tabular-nums text-stone-800">
                        {item.quantity}
                      </td>
                      <td className="px-2 py-3 text-right align-top tabular-nums text-stone-700">
                        {inr.format(item.unitPrice)}
                      </td>
                      <td className="py-3 pl-2 pr-3 text-right align-top font-semibold tabular-nums text-stone-900">
                        {inr.format(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Notes + Financial Summary */}
            <div className="flex flex-col justify-between gap-6 border-t border-stone-200 pt-6 sm:flex-row">
              <div className="max-w-sm">
                {order.notes ? (
                  <>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      Order Notes
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {order.notes}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-stone-400">
                    No special delivery instructions recorded.
                  </p>
                )}
              </div>

              <dl className="w-full max-w-xs space-y-2 rounded-lg border border-stone-200/80 bg-stone-50/50 p-4 text-xs print:bg-white">
                <div className="flex justify-between text-stone-600">
                  <dt>Subtotal</dt>
                  <dd className="font-medium tabular-nums text-stone-900">
                    {inr.format(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Shipping &amp; Handling</dt>
                  <dd className="font-medium tabular-nums text-stone-900">
                    {order.shippingFee === 0
                      ? "Free"
                      : inr.format(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Tax (GST)</dt>
                  <dd className="font-medium tabular-nums text-stone-900">
                    {inr.format(order.taxAmount)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-stone-900 pt-2.5 text-sm font-bold text-stone-900">
                  <dt>Total ({order.currency || "INR"})</dt>
                  <dd className="tabular-nums">
                    {inr.format(order.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Footer */}
            <div className="mt-8 border-t border-stone-200 pt-4 text-center text-[11px] text-stone-400">
              System-generated receipt for Trumate Group order records. No
              physical signature required.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
