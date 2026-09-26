"use client";

import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "@/components/cart-provider";
import { useI18n } from "@/i18n/client";

export function QuickAdd({ item }: { item: Omit<CartItem, "quantity"> }) {
  const { t } = useI18n();
  const { add } = useCart();
  const router = useRouter();

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add(item);
        toast.success(t("product.addedToCart", { name: item.name }), {
          action: { label: t("product.viewCart"), onClick: () => router.push("/cart") },
        });
      }}
      className="btn btn-sm w-full bg-white/95 text-ink shadow-sm backdrop-blur hover:bg-white"
    >
      <Plus className="size-4" /> {t("product.addToCart")}
    </button>
  );
}
