"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart, type CartItem } from "@/components/cart-provider";
import { MobileActionBar, useInView } from "@/components/mobile-action-bar";
import { useI18n } from "@/i18n/client";
import { formatPrice } from "@/lib/utils";

export function AddToCart({ item, children }: { item: Omit<CartItem, "quantity">; children?: React.ReactNode }) {
  const { t } = useI18n();
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const buttonsVisible = useInView(buttonsRef);
  const soldOut = item.stock <= 0;
  const maxQty = Math.min(item.stock, 20);

  function addToCart() {
    add(item, qty);
    toast.success(t("product.addedToCart", { name: item.name }), {
      action: { label: t("product.viewCart"), onClick: () => router.push("/cart") },
    });
  }

  if (soldOut) {
    return (
      <div className="space-y-3">
        <button className="btn btn-primary btn-lg w-full" disabled>
          {t("product.soldOut")}
        </button>
        <p className="text-sm text-muted">
          {t("product.soldOutNote")}{" "}
          <a href="/contact" className="text-ink underline underline-offset-4">
            {t("product.askAvailability")}
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3" ref={buttonsRef}>
      <div className="flex gap-3">
        <QuantityStepper value={qty} max={maxQty} onChange={setQty} />
        <button className="btn btn-primary btn-lg flex-1" onClick={addToCart}>
          <ShoppingBag className="size-[18px]" /> {t("product.addToCart")}
        </button>
      </div>
      <div className="flex gap-3">
        <button
          className="btn btn-wood btn-lg flex-1"
          onClick={() => {
            add(item, qty);
            router.push("/checkout");
          }}
        >
          {t("product.buyNow")}
        </button>
        {children}
      </div>

      {/* Keeps "Add to cart" in reach on phones once the buttons above scroll away */}
      <MobileActionBar show={!buttonsVisible}>
        {item.image && (
          <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-sand">
            <Image src={item.image} alt="" fill sizes="44px" className="object-cover" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{item.name}</p>
          <p className="text-sm text-muted">{formatPrice(item.price)}</p>
        </div>
        <button className="btn btn-primary shrink-0" onClick={addToCart} tabIndex={buttonsVisible ? -1 : 0}>
          <ShoppingBag className="size-4" /> {t("product.add")}
        </button>
      </MobileActionBar>
    </div>
  );
}

export function QuantityStepper({
  value,
  max,
  onChange,
  size = "lg",
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
  size?: "sm" | "lg";
}) {
  const { t } = useI18n();
  const h = size === "lg" ? "h-12" : "h-9";
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-line bg-white`}>
      <button
        className={`grid ${h} w-10 place-items-center rounded-l-full text-ink-soft hover:text-ink disabled:opacity-30`}
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={t("product.decrease")}
      >
        <Minus className="size-4" />
      </button>
      <span className="w-7 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        className={`grid ${h} w-10 place-items-center rounded-r-full text-ink-soft hover:text-ink disabled:opacity-30`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={t("product.increase")}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
