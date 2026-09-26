import { Check, X } from "lucide-react";
import { ORDER_STATUS_LABEL } from "@/lib/config";
import { cn } from "@/lib/utils";

const STEPS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const;
type Step = (typeof STEPS)[number];

const ENGLISH = {
  labels: ORDER_STATUS_LABEL as Record<Step, string>,
  hints: {
    PENDING: "Order received",
    CONFIRMED: "Being prepared",
    SHIPPED: "On its way to you",
    DELIVERED: "Enjoy your furniture",
  } as Record<Step, string>,
  cancelled: "This order was cancelled. Any items have been returned to stock.",
};

/** Pass `text` to show translated labels; the admin panel uses the English defaults. */
export function OrderTimeline({ status, text = ENGLISH }: { status: string; text?: typeof ENGLISH }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 text-sm text-ink-soft">
        <span className="grid size-8 place-items-center rounded-full bg-stone-200 text-stone-600">
          <X className="size-4" />
        </span>
        {text.cancelled}
      </div>
    );
  }

  const current = STEPS.indexOf(status as (typeof STEPS)[number]);

  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                className={cn("absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2", i <= current ? "bg-moss" : "bg-line")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative grid size-8 place-items-center rounded-full border-2 text-xs font-semibold transition",
                done ? "border-moss bg-moss text-white" : "border-line bg-white text-muted",
                i === current && "ring-4 ring-moss/15",
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn("mt-3 text-xs font-medium sm:text-sm", done ? "text-ink" : "text-muted")}>
              {text.labels[step]}
            </span>
            <span className="mt-0.5 hidden text-xs text-muted sm:block">{text.hints[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
