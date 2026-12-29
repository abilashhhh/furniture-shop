import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PaymentBadge } from "@/components/admin/payment-badge";
import { EWAY_BILL_ABOVE_PAISE, PAYMENT_MODE_LABEL, formatBillDate, formatPaise } from "@/lib/billing/gst";
import type { Seller } from "@/lib/billing/invoices";
import { SHOP } from "@/lib/config";
import { db } from "@/lib/db";
import { EwayBill, PaymentForm, VoidPayment } from "./bill-actions";
import { InvoiceSheet } from "./invoice-sheet";
import { PrintableBill } from "./printable-bill";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const invoice = await db.invoice.findUnique({ where: { id: Number((await params).id) || 0 }, select: { number: true } });
  // Browsers suggest the page title as the PDF's file name, and "/" isn't allowed in one
  return { title: { absolute: `Bill ${invoice?.number.replaceAll("/", "-") ?? ""}`.trim() } };
}

export default async function BillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await db.invoice.findUnique({
    where: { id: Number(id) || 0 },
    include: { lines: { orderBy: { id: "asc" } }, payments: { orderBy: { id: "asc" } } },
  });
  if (!invoice) notFound();

  const balance = invoice.totalPaise - invoice.paidPaise;
  const digits = invoice.buyerPhone?.replace(/\D/g, "") ?? "";
  const message = [
    `Hello${invoice.buyerName ? ` ${invoice.buyerName}` : ""}, thank you for shopping at ${SHOP.name}.`,
    `Bill ${invoice.number}: ${formatPaise(invoice.totalPaise)}`,
    balance > 0 ? `Balance due: ${formatPaise(balance)}` : "Paid in full.",
  ].join("\n");
  const whatsapp = digits.length >= 10 ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(message)}` : null;

  return (
    <>
      <div className="print:hidden">
        <Link href="/admin/billing" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Billing
        </Link>
        <div className="mt-4 mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{invoice.number}</h1>
          <PaymentBadge {...invoice} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 print:block">
        <PrintableBill whatsapp={whatsapp}>
          <InvoiceSheet invoice={invoice} seller={JSON.parse(invoice.seller) as Seller} />
        </PrintableBill>

        <aside className="space-y-4 lg:space-y-6 print:hidden">
          <section className="card p-5">
            <h2 className="font-medium">Payments</h2>
            {invoice.payments.length > 0 && (
              <ul className="mt-3 divide-y divide-line text-sm">
                {invoice.payments.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-3">
                    <div className={p.voidedAt ? "text-muted line-through" : undefined}>
                      <p className="font-medium tabular-nums">
                        {formatPaise(p.amountPaise)} · {PAYMENT_MODE_LABEL[p.mode] ?? p.mode}
                      </p>
                      <p className="text-xs text-muted">
                        {formatBillDate(p.receivedAt, true)} · {p.createdByName}
                        {p.reference && <> · Ref {p.reference}</>}
                      </p>
                    </div>
                    {p.voidedAt ? <span className="text-xs text-muted">Voided by {p.voidedByName}</span> : <VoidPayment id={p.id} amount={formatPaise(p.amountPaise)} />}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm font-semibold">
              Balance due <span className="tabular-nums">{formatPaise(balance)}</span>
            </p>
            {/* The key resets the form to the new balance after each payment */}
            {balance > 0 && <PaymentForm key={balance} invoiceId={invoice.id} balancePaise={balance} />}
          </section>

          <section className="card p-5">
            <h2 className="font-medium">E-way bill</h2>
            <p className="mt-1 mb-3 text-sm text-muted">
              {invoice.totalPaise > EWAY_BILL_ABOVE_PAISE
                ? "This bill is above ₹50,000, so moving the goods generally needs an e-way bill. Make it on the government portal and enter its number here."
                : "Usually not needed for goods worth ₹50,000 or less within Kerala."}
            </p>
            <EwayBill invoiceId={invoice.id} value={invoice.ewayBillNo ?? ""} />
          </section>

          <p className="px-1 text-xs text-muted">
            Made by {invoice.createdByName} on {formatBillDate(invoice.issuedAt, true)}.
          </p>
        </aside>
      </div>
    </>
  );
}
