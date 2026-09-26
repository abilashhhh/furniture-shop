import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { PAYMENT_LABEL } from "@/lib/config";
import { formatDate, formatPrice, orderCode } from "@/lib/utils";

type OrderRow = {
  id: number;
  status: string;
  fullName: string;
  city: string;
  total: number;
  createdAt: Date;
  paymentMethod: string;
  itemCount: number;
};

/** Stacked order list for phones; pages show a table from `md` up. */
export function OrderCards({ orders, className }: { orders: OrderRow[]; className?: string }) {
  return (
    <ul className={`divide-y divide-line ${className ?? ""}`}>
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-4 py-3.5 transition active:bg-cream">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{orderCode(o.id)}</span>
                <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-ink-soft">
                  {o.fullName} · {o.city}
                </span>
                <StatusBadge status={o.status} />
              </div>
              <p className="text-xs text-muted">
                {formatDate(o.createdAt, true)} · {o.itemCount} {o.itemCount === 1 ? "item" : "items"} ·{" "}
                {PAYMENT_LABEL[o.paymentMethod] ?? o.paymentMethod}
              </p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
