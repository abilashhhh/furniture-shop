import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus, TriangleAlert } from "lucide-react";
import { OrderCards } from "@/components/admin/order-cards";
import { PageHeader } from "@/components/admin/page-header";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusBadge } from "@/components/ui/status-badge";
import { ORDER_STATUSES } from "@/lib/config";
import { db } from "@/lib/db";
import { cn, formatDate, formatPrice, orderCode, parseImages } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default async function AdminDashboard() {
  const today = startOfDay(new Date());
  const chartStart = new Date(today.getTime() - 13 * DAY);
  const periodStart = new Date(today.getTime() - 29 * DAY);
  const prevStart = new Date(periodStart.getTime() - 30 * DAY);
  const notCancelled = { status: { not: "CANCELLED" } };

  const [period, previous, recentOrders, statusGroups, customers, newCustomers, products, lowStock, enquiries, comments] =
    await Promise.all([
      db.order.findMany({
        where: { ...notCancelled, createdAt: { gte: periodStart } },
        select: { total: true, createdAt: true },
      }),
      db.order.aggregate({
        where: { ...notCancelled, createdAt: { gte: prevStart, lt: periodStart } },
        _sum: { total: true },
        _count: true,
      }),
      db.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { user: { select: { name: true } }, _count: { select: { items: true } } },
      }),
      db.order.groupBy({ by: ["status"], _count: true }),
      db.user.count({ where: { role: "CUSTOMER" } }),
      db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: periodStart } } }),
      db.product.count({ where: { active: true } }),
      db.product.findMany({
        where: { stock: { lte: 3 } },
        orderBy: { stock: "asc" },
        take: 5,
        select: { id: true, name: true, stock: true, images: true },
      }),
      db.enquiry.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "desc" }, take: 3 }),
      db.productComment.findMany({
        where: { reply: null, hidden: false },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { user: { select: { name: true } }, product: { select: { name: true } } },
      }),
    ]);

  const revenue = period.reduce((s, o) => s + o.total, 0);
  const prevRevenue = previous._sum.total ?? 0;
  const delta = prevRevenue > 0 ? Math.round(((revenue - prevRevenue) / prevRevenue) * 100) : null;
  const statusCount = Object.fromEntries(statusGroups.map((g) => [g.status, g._count]));
  const avgOrder = period.length ? Math.round(revenue / period.length) : 0;

  const buckets = new Map<string, { revenue: number; orders: number }>();
  for (const o of period) {
    if (o.createdAt < chartStart) continue;
    const key = dayKey(o.createdAt);
    const b = buckets.get(key) ?? { revenue: 0, orders: 0 };
    b.revenue += o.total;
    b.orders += 1;
    buckets.set(key, b);
  }
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(chartStart.getTime() + i * DAY);
    const b = buckets.get(dayKey(d)) ?? { revenue: 0, orders: 0 };
    return {
      date: d.toISOString(),
      label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(d),
      ...b,
    };
  });
  const chartTotal = days.reduce((s, d) => s + d.revenue, 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Here's how ${new Intl.DateTimeFormat("en-IN", { month: "long" }).format(new Date())} is going.`}
        actions={
          <Link href="/admin/products/new" className="btn btn-primary btn-sm">
            <Plus className="size-4" /> Add product
          </Link>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat
          label="Revenue · 30 days"
          value={formatPrice(revenue)}
          foot={
            delta === null ? (
              "No sales in the previous 30 days"
            ) : (
              <span className={delta >= 0 ? "text-emerald-700" : "text-red-700"}>
                {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs previous 30 days
              </span>
            )
          }
        />
        <Stat
          label="Orders · 30 days"
          value={period.length.toLocaleString("en-IN")}
          foot={`Avg. order ${formatPrice(avgOrder)}`}
        />
        <Stat label="Customers" value={customers.toLocaleString("en-IN")} foot={`+${newCustomers} in the last 30 days`} />
        <Stat
          label="Active products"
          value={products.toLocaleString("en-IN")}
          foot={
            lowStock.length > 0 ? (
              <span className="text-amber-700">{lowStock.length} running low</span>
            ) : (
              "Stock levels healthy"
            )
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
        {/* Revenue chart */}
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-medium">Daily revenue</h2>
              <p className="text-sm text-muted">Last 14 days, excluding cancelled orders</p>
            </div>
            <p className="text-sm text-muted">
              Total <span className="font-semibold text-ink">{formatPrice(chartTotal)}</span>
            </p>
          </div>
          <div className="mt-8">
            <RevenueChart days={days} />
          </div>
        </section>

        {/* Order pipeline */}
        <section className="card p-5 sm:p-6">
          <h2 className="font-medium">Order pipeline</h2>
          <p className="text-sm text-muted">All-time orders by status</p>
          <ul className="mt-5 space-y-1">
            {ORDER_STATUSES.map((s) => (
              <li key={s}>
                <Link
                  href={`/admin/orders?status=${s}`}
                  className="group flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-cream"
                >
                  <StatusBadge status={s} />
                  <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
                    {statusCount[s] ?? 0}
                    <ArrowRight className="size-3.5 text-muted opacity-0 transition group-hover:opacity-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {(statusCount.PENDING ?? 0) > 0 && (
            <Link href="/admin/orders?status=PENDING" className="btn btn-wood btn-sm mt-4 w-full">
              Review {statusCount.PENDING} pending {statusCount.PENDING === 1 ? "order" : "orders"}
            </Link>
          )}
        </section>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
        {/* Recent orders */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
            <h2 className="font-medium">Recent orders</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
              View all <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <OrderCards className="mt-2 md:hidden" orders={recentOrders.map((o) => ({ ...o, itemCount: o._count.items }))} />
          <div className="mt-3 hidden overflow-x-auto md:block">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th className="hidden md:table-cell">Date</th>
                  <th>Status</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">
                        {orderCode(o.id)}
                      </Link>
                    </td>
                    <td className="max-w-40 truncate">{o.user.name}</td>
                    <td className="hidden whitespace-nowrap text-muted md:table-cell">{formatDate(o.createdAt)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="text-right font-medium whitespace-nowrap tabular-nums">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-4 lg:space-y-6">
          {/* Low stock */}
          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-medium">
              <TriangleAlert className="size-4 text-amber-600" /> Low stock
            </h2>
            {lowStock.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Everything is well stocked.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {lowStock.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="group flex items-center gap-3">
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-sand">
                        {parseImages(p.images)[0] && (
                          <Image src={parseImages(p.images)[0]} alt="" fill sizes="40px" className="object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm group-hover:underline">{p.name}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium",
                          p.stock === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800",
                        )}
                      >
                        {p.stock === 0 ? "Out" : `${p.stock} left`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Comments awaiting a reply */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">Unanswered comments</h2>
              <Link href="/admin/comments" className="text-sm text-muted hover:text-ink">
                Reply
              </Link>
            </div>
            {comments.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No questions waiting.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {comments.map((c) => (
                  <li key={c.id} className="text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate font-medium">{c.user.name}</p>
                      <p className="shrink-0 text-xs text-muted">{formatDate(c.createdAt)}</p>
                    </div>
                    <p className="truncate text-xs text-wood">{c.product.name}</p>
                    <p className="mt-1 line-clamp-2 text-muted">{c.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Enquiries */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">New enquiries</h2>
              <Link href="/admin/enquiries" className="text-sm text-muted hover:text-ink">
                View all
              </Link>
            </div>
            {enquiries.length === 0 ? (
              <p className="mt-3 text-sm text-muted">You&apos;re all caught up.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {enquiries.map((e) => (
                  <li key={e.id} className="text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-medium">{e.name}</p>
                      <p className="shrink-0 text-xs text-muted">{formatDate(e.createdAt)}</p>
                    </div>
                    <p className="text-xs text-wood">{e.topic}</p>
                    <p className="mt-1 line-clamp-2 text-muted">{e.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

    </>
  );
}

function Stat({ label, value, foot }: { label: string; value: string; foot: React.ReactNode }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight sm:text-[26px]">{value}</p>
      <p className="mt-1.5 text-xs text-muted">{foot}</p>
    </div>
  );
}
