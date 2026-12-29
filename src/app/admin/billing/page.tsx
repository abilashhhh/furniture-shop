import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus, ReceiptIndianRupee, Search, Settings } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { PaymentBadge } from "@/components/admin/payment-badge";
import { formatBillDate, formatPaise } from "@/lib/billing/gst";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export const metadata = { title: "Billing" };

const TABS = [
  { value: undefined, label: "All" },
  { value: "due", label: "Balance due" },
  { value: "paid", label: "Paid" },
];

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ view?: string; q?: string }> }) {
  const { view, q: rawQ } = await searchParams;
  const q = rawQ?.trim();

  const due = { paidPaise: { lt: db.invoice.fields.totalPaise } };
  const where: Prisma.InvoiceWhereInput = {
    ...(view === "due" && due),
    ...(view === "paid" && { paidPaise: { gte: db.invoice.fields.totalPaise } }),
    ...(q && { OR: [{ number: { contains: q } }, { buyerName: { contains: q } }, { buyerPhone: { contains: q } }] }),
  };

  const [invoices, dueTotals, dueCount, ready] = await Promise.all([
    db.invoice.findMany({ where, orderBy: { id: "desc" }, take: 100, include: { _count: { select: { lines: true } } } }),
    db.invoice.aggregate({ where: due, _sum: { totalPaise: true, paidPaise: true } }),
    db.invoice.count({ where: due }),
    db.businessSettings.count(),
  ]);
  const outstanding = (dueTotals._sum.totalPaise ?? 0) - (dueTotals._sum.paidPaise ?? 0);

  return (
    <>
      <PageHeader
        title="Billing"
        description={dueCount > 0 ? `${formatPaise(outstanding)} due on ${dueCount} ${dueCount === 1 ? "bill" : "bills"}` : "GST bills for showroom sales."}
        actions={
          <>
            <Link href="/admin/billing/settings" className="btn btn-outline btn-sm">
              <Settings className="size-4" /> Settings
            </Link>
            <Link href="/admin/billing/new" className="btn btn-primary btn-sm">
              <Plus className="size-4" /> New bill
            </Link>
          </>
        }
      />

      {!ready && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Add the shop&apos;s GSTIN and address in{" "}
          <Link href="/admin/billing/settings" className="font-medium underline">
            billing settings
          </Link>{" "}
          before making the first bill.
        </p>
      )}

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex gap-1" aria-label="Filter by payment">
            {TABS.map((t) => {
              const params = new URLSearchParams();
              if (t.value) params.set("view", t.value);
              if (q) params.set("q", q);
              return (
                <Link
                  key={t.label}
                  href={`/admin/billing${params.size ? `?${params}` : ""}`}
                  className={cn("rounded-lg px-3 py-2 text-sm transition", t.value === view ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5")}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
          <form className="relative w-full lg:w-72">
            {view && <input type="hidden" name="view" value={view} />}
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input name="q" defaultValue={q} placeholder="Bill no., name, phone…" className="input h-10 pl-9" aria-label="Search bills" />
          </form>
        </div>

        {invoices.length === 0 ? (
          <EmptyState icon={<ReceiptIndianRupee className="size-5" />} title="No bills found" text={q || view ? "Try a different search or tab." : "Bills you make will appear here."} />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Bill</th>
                <th className="hidden sm:table-cell">Customer</th>
                <th className="hidden md:table-cell">Status</th>
                <th className="hidden text-right lg:table-cell">Balance</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id} className="relative">
                  <td>
                    <Link href={`/admin/billing/${i.id}`} className="font-medium whitespace-nowrap after:absolute after:inset-0 hover:underline">
                      {i.number}
                    </Link>
                    <p className="text-xs text-muted">{formatBillDate(i.issuedAt, true)}</p>
                    <p className="text-xs text-muted sm:hidden">{i.buyerName ?? "Walk-in customer"}</p>
                  </td>
                  <td className="hidden sm:table-cell">
                    <p className="font-medium">{i.buyerName ?? "Walk-in customer"}</p>
                    <p className="text-xs text-muted">{i.buyerPhone}</p>
                  </td>
                  <td className="hidden md:table-cell">
                    <PaymentBadge {...i} />
                  </td>
                  <td className="hidden text-right whitespace-nowrap text-muted tabular-nums lg:table-cell">
                    {i.paidPaise < i.totalPaise ? formatPaise(i.totalPaise - i.paidPaise) : "–"}
                  </td>
                  <td className="text-right font-semibold whitespace-nowrap tabular-nums">
                    {formatPaise(i.totalPaise)}
                    <span className="mt-1 block md:hidden">
                      <PaymentBadge {...i} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
