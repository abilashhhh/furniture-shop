import { FREE_SHIPPING_THRESHOLD, shippingFor } from "@/lib/config";
import { formatPrice } from "@/lib/utils";

export function Totals({ subtotal }: { subtotal: number }) {
  const shipping = shippingFor(subtotal);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="space-y-3 text-sm">
      {remaining > 0 && subtotal > 0 && (
        <div className="rounded-xl bg-sand p-3.5">
          <p className="text-[13px] text-ink-soft">
            Add <span className="font-semibold text-ink">{formatPrice(remaining)}</span> more for free delivery
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-wood transition-all duration-500"
              style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}
      <Row label="Subtotal" value={formatPrice(subtotal)} />
      <Row label="Delivery & assembly" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="font-medium">Total</span>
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
