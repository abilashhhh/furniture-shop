"use client";

import { useI18n } from "@/i18n/client";
import { FREE_SHIPPING_THRESHOLD, shippingFor } from "@/lib/config";
import { formatPrice } from "@/lib/utils";

export function Totals({ subtotal }: { subtotal: number }) {
  const { t } = useI18n();
  const shipping = shippingFor(subtotal);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="space-y-3 text-sm">
      {remaining > 0 && subtotal > 0 && (
        <div className="rounded-xl bg-sand p-3.5">
          <p className="text-[13px] text-ink-soft">{t("cart.addMoreForFree", { amount: formatPrice(remaining) })}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-wood transition-all duration-500"
              style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}
      <Row label={t("common.subtotal")} value={formatPrice(subtotal)} />
      <Row label={t("common.delivery")} value={shipping === 0 ? t("common.free") : formatPrice(shipping)} />
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="font-medium">{t("common.total")}</span>
        <span className="text-xl font-semibold">{formatPrice(subtotal + shipping)}</span>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-ink-soft">
      <span>{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
