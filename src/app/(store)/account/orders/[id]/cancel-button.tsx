"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { cancelOrder } from "@/actions/store";

export function CancelOrderButton({ orderId }: { orderId: number }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirm("Cancel this order? This can't be undone.")) return;
        startTransition(async () => {
          const res = await cancelOrder(orderId);
          if (res?.error) toast.error(res.error);
          else {
            toast.success(res?.message ?? "Order cancelled");
            router.refresh();
          }
        });
      }}
      className="btn btn-danger btn-sm mt-2 w-full"
    >
      {pending ? "Cancelling…" : "Cancel order"}
    </button>
  );
}
