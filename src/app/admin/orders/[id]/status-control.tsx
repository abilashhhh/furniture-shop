"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { updateOrderStatus } from "@/actions/admin";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/config";

const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  PENDING: { status: "CONFIRMED", label: "Confirm order" },
  CONFIRMED: { status: "SHIPPED", label: "Mark out for delivery" },
  SHIPPED: { status: "DELIVERED", label: "Mark delivered" },
};

export function OrderStatusControl({ orderId, status }: { orderId: number; status: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState(status);
  const next = NEXT[status as OrderStatus];

  function apply(target: string) {
    if (target === "CANCELLED" && !confirm("Cancel this order? Items will be returned to stock. This can't be undone.")) {
      setSelected(status);
      return;
    }
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, target);
      if (res?.error) {
        toast.error(res.error);
        setSelected(status);
      } else {
        toast.success(res?.message ?? "Order updated");
        router.refresh();
      }
    });
  }

  if (status === "CANCELLED") {
    return <p className="text-sm text-muted">This order is cancelled and can no longer be changed.</p>;
  }
  if (status === "DELIVERED") {
    return <p className="text-sm text-muted">Delivered — nothing left to do.</p>;
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {next && (
        <button className="btn btn-primary" disabled={pending} onClick={() => apply(next.status)}>
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {next.label} <ArrowRight className="size-4" />
        </button>
      )}
      <div className="flex items-center gap-2">
        <label htmlFor="status" className="text-sm text-muted">
          Set status
        </label>
        <select
          id="status"
          className="input h-10 w-auto"
          value={selected}
          disabled={pending}
          onChange={(e) => {
            setSelected(e.target.value);
            apply(e.target.value);
          }}
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
