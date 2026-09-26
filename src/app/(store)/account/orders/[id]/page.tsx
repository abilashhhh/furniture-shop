import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, Phone } from "lucide-react";
import { OrderTimeline } from "@/components/order-timeline";
import { StatusBadge } from "@/components/ui/status-badge";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth";
import { SHOP } from "@/lib/config";
import { db } from "@/lib/db";
import { formatDate, formatPrice, orderCode } from "@/lib/utils";
import { CancelOrderButton } from "./cancel-button";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("order.metaTitle", { code: orderCode(Number((await params).id) || 0) }) };
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { placed } = await searchParams;
  const user = await requireUser(`/account/orders/${id}`);
  const { t, dict, intl } = await getI18n();

  const order = await db.order.findFirst({
    where: { id: Number(id) || 0, userId: user.id },
    include: { items: { include: { product: { select: { slug: true } } } } },
  });
  if (!order) notFound();

  return (
    <div className="container-x max-w-5xl pt-8 lg:pt-12">
      <Link href="/account" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {t("order.allOrders")}
      </Link>

      {placed && (
        <div className="mt-6 flex animate-fade-up items-start gap-4 rounded-2xl bg-moss px-5 py-5 text-white sm:px-6">
          <CircleCheck className="mt-0.5 size-6 shrink-0" />
          <div>
            <p className="font-serif text-xl">{t("order.thankYou")}</p>
            <p className="mt-1 text-sm text-white/80">{t("order.willCall", { phone: order.phone })}</p>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading text-4xl">{orderCode(order.id)}</h1>
          <p className="mt-2 text-muted">{t("order.placedOn", { date: formatDate(order.createdAt, true, intl) })}</p>
        </div>
        <StatusBadge status={order.status} label={dict.status[order.status as keyof typeof dict.status]} className="text-sm" />
      </div>

      <div className="card mt-8 p-5 sm:p-8">
        <OrderTimeline
          status={order.status}
          text={{ labels: dict.status, hints: dict.statusHint, cancelled: t("order.cancelledNote") }}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card p-5 sm:p-6">
          <h2 className="font-serif text-xl">{t("order.items")}</h2>
          <ul className="mt-4 divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  {i.product ? (
                    <Link href={`/product/${i.product.slug}`} className="font-medium hover:underline">
                      {i.name}
                    </Link>
                  ) : (
                    <p className="font-medium">{i.name}</p>
                  )}
                  <p className="text-sm text-muted">
                    {i.quantity} × {formatPrice(i.price)}
                  </p>
                </div>
                <p className="font-medium">{formatPrice(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-ink-soft">
              <dt>{t("common.subtotal")}</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>{t("common.delivery")}</dt>
              <dd>{order.shippingFee === 0 ? t("common.free") : formatPrice(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-base font-semibold">
              <dt>{t("common.total")}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4">
          <div className="card p-5 sm:p-6">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{t("order.deliveringTo")}</h2>
            <p className="mt-3 font-medium">{order.fullName}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {order.addressLine}
              <br />
              {order.city}, {order.state} {order.pincode}
            </p>
            <p className="mt-2 text-sm text-ink-soft">{order.phone}</p>
            {order.notes && <p className="mt-3 rounded-lg bg-sand px-3 py-2 text-sm text-ink-soft">“{order.notes}”</p>}
          </div>
          <div className="card p-5 sm:p-6">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{t("order.payment")}</h2>
            <p className="mt-3 text-sm font-medium">
              {dict.checkout.methods[order.paymentMethod as keyof typeof dict.checkout.methods]?.label ?? order.paymentMethod}
            </p>
          </div>
          <div className="card p-5 sm:p-6">
            <p className="text-sm text-ink-soft">{t("order.questions")}</p>
            <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="btn btn-outline btn-sm mt-3 w-full">
              <Phone className="size-4" /> {t("order.call", { phone: SHOP.phone })}
            </a>
            {order.status === "PENDING" && <CancelOrderButton orderId={order.id} />}
          </div>
        </aside>
      </div>
    </div>
  );
}
