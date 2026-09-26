import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/config";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-800 ring-sky-200",
  SHIPPED: "bg-violet-50 text-violet-800 ring-violet-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CANCELLED: "bg-stone-100 text-stone-600 ring-stone-200",
  NEW: "bg-amber-50 text-amber-800 ring-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
};

/** `label` overrides the English default (the store passes a translated one). */
export function StatusBadge({ status, label: override, className }: { status: string; label?: string; className?: string }) {
  const label = override ?? ORDER_STATUS_LABEL[status as OrderStatus] ?? status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        styles[status] ?? "bg-stone-100 text-stone-700 ring-stone-200",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
