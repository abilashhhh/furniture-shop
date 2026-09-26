import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { OrderTimeline } from "@/components/order-timeline";
import { StatusBadge } from "@/components/ui/status-badge";
import { PAYMENT_LABEL } from "@/lib/config";
import { db } from "@/lib/db";
import { formatDate, formatPrice, orderCode } from "@/lib/utils";
import { OrderStatusControl } from "./status-control";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: `Order ${orderCode(Number((await params).id) || 0)}` };
}

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id: Number(id) || 0 },
    include: {
      items: { include: { product: { select: { id: true, stock: true } } } },
      user: { select: { id: true, name: true, email: true, createdAt: true, _count: { select: { orders: true } } } },
    },
  });
  if (!order) notFound();

  const digits = order.phone.replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;

  return (
    <>
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Orders
      </Link>

      <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{orderCode(order.id)}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Placed {formatDate(order.createdAt, true)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <section className="card p-5 sm:p-6">
            <OrderTimeline status={order.status} />
            <div className="mt-6 border-t border-line pt-5">
              <OrderStatusControl key={order.status} orderId={order.id} status={order.status} />
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="font-medium">Items</h2>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3.5">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    {i.product ? (
                      <Link href={`/admin/products/${i.product.id}`} className="font-medium hover:underline">
                        {i.name}
                      </Link>
                    ) : (
                      <p className="font-medium">
                        {i.name} <span className="text-xs font-normal text-muted">(deleted)</span>
                      </p>
                    )}
                    <p className="text-sm text-muted">
                      {i.quantity} × {formatPrice(i.price)}
                      {i.product && <> · {i.product.stock} in stock</>}
                    </p>
                  </div>
                  <p className="font-medium tabular-nums">{formatPrice(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-soft">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-ink-soft">
                <dt>Payment</dt>
                <dd>{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-4 lg:space-y-6">
          <section className="card p-5 sm:p-6">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Customer</h2>
            <p className="mt-3 font-medium">{order.user.name}</p>
            <p className="text-sm text-muted">
              {order.user._count.orders} {order.user._count.orders === 1 ? "order" : "orders"} · since{" "}
              {formatDate(order.user.createdAt)}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <a href={`tel:${order.phone.replace(/\s/g, "")}`} className="btn btn-outline btn-sm px-0" aria-label="Call customer">
                <Phone className="size-4" />
              </a>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm px-0" aria-label="WhatsApp customer">
                <MessageCircle className="size-4" />
              </a>
              <a href={`mailto:${order.user.email}`} className="btn btn-outline btn-sm px-0" aria-label="Email customer">
                <Mail className="size-4" />
              </a>
            </div>
            <p className="mt-3 truncate text-sm text-muted">{order.user.email}</p>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Deliver to</h2>
            <p className="mt-3 font-medium">{order.fullName}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {order.addressLine}
              <br />
              {order.city}, {order.state} {order.pincode}
            </p>
            <p className="mt-2 text-sm text-ink-soft">{order.phone}</p>
            {order.notes && (
              <p className="mt-4 rounded-lg bg-sand px-3 py-2 text-sm text-ink-soft">
                <span className="block text-xs font-medium text-muted">Customer note</span>
                {order.notes}
              </p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
