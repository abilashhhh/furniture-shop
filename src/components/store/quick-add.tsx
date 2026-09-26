"use client";

import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "@/components/cart-provider";

export function QuickAdd({ item }: { item: Omit<CartItem, "quantity"> }) {
  const { add } = useCart();
  const router = useRouter();

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add(item);
        toast.success(`${item.name} added to cart`, {
          action: { label: "View cart", onClick: () => router.push("/cart") },
        });
      }}
      className="btn btn-sm w-full bg-white/95 text-ink shadow-sm backdrop-blur hover:bg-white"
    >
      <Plus className="size-4" /> Add to cart
    </button>
  );
}
