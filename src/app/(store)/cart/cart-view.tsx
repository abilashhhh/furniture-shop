"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Lock, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getCartProducts } from "@/actions/store";
import { useCart } from "@/components/cart-provider";
import { MobileActionBar, useInView } from "@/components/mobile-action-bar";
import { QuantityStepper } from "@/components/store/add-to-cart";
import { useI18n } from "@/i18n/client";
import { Totals } from "@/components/store/order-summary";
import { shippingFor } from "@/lib/config";
import { formatPrice } from "@/lib/utils";

export function CartView() {
  const { t } = useI18n();
  const { items, ready, subtotal, count, setQuantity, remove, add } = useCart();
  const synced = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const summaryVisible = useInView(summaryRef, false);

  // Refresh prices & stock from the server once, in case the cart is stale.
  useEffect(() => {
    if (!ready || synced.current || items.length === 0) return;
    synced.current = true;
    getCartProducts(items.map((i) => i.productId)).then((fresh) => {
      for (const item of items) {
        const p = fresh.find((f) => f.id === item.productId);
        if (!p || !p.active || p.stock <= 0) {
          remove(item.productId);
          toast(t("cart.noLongerAvailable", { name: item.name }));
          continue;
        }
        if (p.price !== item.price || p.stock !== item.stock || p.name !== item.name) {
          add({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, stock: p.stock }, 0);
        }
      }
    });
  }, [ready, items, add, remove, t]);

  if (!ready) {
    return <div className="container-x min-h-[50vh] pt-12" />;
  }

  if (items.length === 0) {
    return (
      <div className="container-x flex flex-col items-center py-28 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-sand text-muted">
          <ShoppingBag className="size-7" />
        </span>
        <h1 className="heading mt-6 text-4xl">{t("cart.emptyTitle")}</h1>
        <p className="mt-3 max-w-sm text-muted">{t("cart.emptyText")}</p>
        <Link href="/shop" className="btn btn-primary btn-lg mt-8">
          {t("cart.browse")} <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x pt-8 lg:pt-12">
      <h1 className="heading text-4xl sm:text-5xl">{t("cart.title")}</h1>
      <p className="mt-2 text-muted">{t("common.items", { count })}</p>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 py-5 sm:gap-6">
              <Link href={`/product/${item.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-sand sm:w-28">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link href={`/product/${item.slug}`} className="font-medium hover:underline">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{t("common.each", { price: formatPrice(item.price) })}</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <QuantityStepper
                    size="sm"
                    value={item.quantity}
                    max={Math.min(item.stock, 20)}
                    onChange={(q) => setQuantity(item.productId, q)}
                  />
                  <button
                    onClick={() => remove(item.productId)}
                    className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-red-600"
                  >
                    <Trash2 className="size-4" /> {t("common.remove")}
                  </button>
                </div>
                {item.quantity >= item.stock && (
                  <p className="mt-2 text-xs text-amber-700">{t("cart.allInStock")}</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <aside>
          <div ref={summaryRef} className="card sticky top-28 p-5 sm:p-6">
            <h2 className="font-serif text-2xl">{t("cart.orderSummary")}</h2>
            <div className="mt-5">
              <Totals subtotal={subtotal} />
            </div>
            <Link href="/checkout" className="btn btn-primary btn-lg mt-6 w-full">
              <Lock className="size-4" /> {t("cart.checkout")}
            </Link>
            <Link href="/shop" className="btn btn-ghost mt-2 w-full">
              {t("cart.continue")}
            </Link>
            <p className="mt-4 text-center text-xs text-muted">{t("cart.payOnDelivery")}</p>
          </div>
        </aside>
      </div>

      <MobileActionBar show={!summaryVisible}>
        <div className="flex-1">
          <p className="text-xs text-muted">{t("common.total")}</p>
          <p className="text-lg font-semibold">{formatPrice(subtotal + shippingFor(subtotal))}</p>
        </div>
        <Link href="/checkout" className="btn btn-primary shrink-0 px-6" tabIndex={summaryVisible ? -1 : 0}>
          <Lock className="size-4" /> {t("cart.checkout")}
        </Link>
      </MobileActionBar>
    </div>
  );
}
