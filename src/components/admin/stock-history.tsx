import Link from "next/link";
import { formatBillDate } from "@/lib/billing/gst";
import { STOCK_REASON_LABEL } from "@/lib/stock";
import { cn, orderCode } from "@/lib/utils";

type Movement = {
  id: number;
  change: number;
  reason: string;
  orderId: number | null;
  invoice: { id: number; number: string } | null;
  createdByName: string;
  createdAt: Date;
};

export function StockHistory({ movements }: { movements: Movement[] }) {
  return (
    <section className="card mt-4 p-5 sm:p-6 lg:mt-6">
      <h2 className="font-medium">Stock history</h2>
      {movements.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No stock changes recorded yet. Sales and corrections will appear here.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line text-sm">
          {movements.map((m) => (
            <li key={m.id} className="flex items-center gap-4 py-3">
              <span className={cn("w-10 shrink-0 font-semibold tabular-nums", m.change > 0 ? "text-emerald-700" : "text-ink")}>
                {m.change > 0 ? `+${m.change}` : `−${-m.change}`}
              </span>
              <span className="min-w-0 flex-1">
                {STOCK_REASON_LABEL[m.reason] ?? m.reason}
                {m.invoice && (
                  <>
                    {" · "}
                    <Link href={`/admin/billing/${m.invoice.id}`} className="hover:underline">
                      {m.invoice.number}
                    </Link>
                  </>
                )}
                {m.orderId && (
                  <>
                    {" · "}
                    <Link href={`/admin/orders/${m.orderId}`} className="hover:underline">
                      {orderCode(m.orderId)}
                    </Link>
                  </>
                )}
                <span className="block text-xs text-muted">
                  {m.createdByName} · {formatBillDate(m.createdAt, true)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
