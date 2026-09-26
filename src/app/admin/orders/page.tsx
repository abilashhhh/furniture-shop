import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Receipt, Search } from "lucide-react";
import { OrderCards } from "@/components/admin/order-cards";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_LABEL } from "@/lib/config";
import { db } from "@/lib/db";
import { cn, formatDate, formatPrice, orderCode } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status: rawStatus, q: rawQ } = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === rawStatus);
  const q = rawQ?.trim();

  const idMatch = q && /^(?:mf-?)?0*(\d+)$/i.exec(q);
  const where: Prisma.OrderWhereInput = {
    ...(status && { status }),
    ...(q &&
      (idMatch
        ? { id: Number(idMatch[1]) }
        : {
            OR: [
              { fullName: { contains: q } },
              { phone: { contains: q } },
              { city: { contains: q } },
              { user: { email: { contains: q } } },
            ],
          })),
  };

  const [orders, groups] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { email: true } }, _count: { select: { items: true } } },
    }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const counts = Object.fromEntries(groups.map((g) => [g.status, g._count]));
  const total = groups.reduce((s, g) => s + g._count, 0);

  const tabs = [{ value: undefined, label: "All", count: total }, ...ORDER_STATUSES.map((s) => ({ value: s, label: ORDER_STATUS_LABEL[s], count: counts[s] ?? 0 }))];

  return (
    <>
      <PageHeader title="Orders" description="Confirm, dispatch and track every order." />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" aria-label="Filter by status">
            {tabs.map((t) => {
              const active = t.value === status;
              const params = new URLSearchParams();
              if (t.value) params.set("status", t.value);
              if (q) params.set("q", q);
              return (
                <Link
                  key={t.label}
                  href={`/admin/orders${params.size ? `?${params}` : ""}`}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                    active ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
                  )}
                >
                  {t.label}
                  <span className={cn("text-xs tabular-nums", active ? "text-cream/70" : "text-muted")}>{t.count}</span>
                </Link>
              );
            })}
          </nav>
          <form className="relative w-full lg:w-72">
            {status && <input type="hidden" name="status" value={status} />}
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Order no., name, phone…"
              className="input h-10 pl-9"
              aria-label="Search orders"
            />
          </form>
        </div>

        {orders.length === 0 ? (
          <EmptyState icon={<Receipt className="size-5" />} title="No orders found" text={q ? "Try a different search." : undefined} />
        ) : (
          <>
            <OrderCards className="md:hidden" orders={orders.map((o) => ({ ...o, itemCount: o._count.items }))} />
            <div className="hidden overflow-x-auto md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th className="hidden lg:table-cell">Date</th>
                    <th className="hidden xl:table-cell">Payment</th>
                    <th>Status</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="relative">
                      <td>
                        <Link href={`/admin/orders/${o.id}`} className="font-medium after:absolute after:inset-0 hover:underline">
                          {orderCode(o.id)}
                        </Link>
                        <p className="text-xs text-muted">
                          {o._count.items} {o._count.items === 1 ? "item" : "items"}
                          <span className="lg:hidden"> · {formatDate(o.createdAt)}</span>
                        </p>
                      </td>
                      <td>
                        <p className="font-medium">{o.fullName}</p>
                        <p className="text-xs text-muted">
                          {o.phone} · {o.city}
                        </p>
                      </td>
                      <td className="hidden whitespace-nowrap text-muted lg:table-cell">{formatDate(o.createdAt, true)}</td>
                      <td className="hidden whitespace-nowrap text-muted xl:table-cell">{PAYMENT_LABEL[o.paymentMethod] ?? o.paymentMethod}</td>
                      <td>
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="text-right font-semibold whitespace-nowrap tabular-nums">{formatPrice(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
