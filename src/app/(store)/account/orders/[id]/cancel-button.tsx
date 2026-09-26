"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { cancelOrder } from "@/actions/store";
import { useI18n } from "@/i18n/client";

export function CancelOrderButton({ orderId }: { orderId: number }) {
  const { t } = useI18n();
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirm(t("order.cancelConfirm"))) return;
        startTransition(async () => {
          const res = await cancelOrder(orderId);
          if (res?.error) toast.error(res.error);
          else {
            toast.success(res?.message ?? t("validation.orderCancelled"));
            router.refresh();
          }
        });
      }}
      className="btn btn-danger btn-sm mt-2 w-full"
    >
      {pending ? t("order.cancelling") : t("order.cancelOrder")}
    </button>
  );
}
