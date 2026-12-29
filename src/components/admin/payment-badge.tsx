import { cn } from "@/lib/utils";

export function PaymentBadge({ paidPaise, totalPaise }: { paidPaise: number; totalPaise: number }) {
  const [label, style] =
    paidPaise >= totalPaise
      ? ["Paid", "bg-emerald-50 text-emerald-800 ring-emerald-200"]
      : paidPaise > 0
        ? ["Part paid", "bg-sky-50 text-sky-800 ring-sky-200"]
        : ["Unpaid", "bg-amber-50 text-amber-800 ring-amber-200"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset", style)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
