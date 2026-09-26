"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleWishlist } from "@/actions/store";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  initial,
  variant = "icon",
  className,
}: {
  productId: number;
  initial: boolean;
  variant?: "icon" | "button";
  className?: string;
}) {
  const { t } = useI18n();
  const [wishlisted, setWishlisted] = useState(initial);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const previous = wishlisted;
    setWishlisted(!previous);
    startTransition(async () => {
      const res = await toggleWishlist(productId);
      if (res.error === "auth") {
        setWishlisted(previous);
        toast(t("product.signInToSave"), {
          action: { label: t("common.signIn"), onClick: () => router.push(`/login?next=${encodeURIComponent(pathname)}`) },
        });
        return;
      }
      if (res.error) {
        setWishlisted(previous);
        toast.error(t("common.somethingWrong"));
        return;
      }
      setWishlisted(!!res.wishlisted);
      toast.success(res.wishlisted ? t("product.savedToWishlist") : t("product.removedFromWishlist"));
    });
  }

  if (variant === "button") {
    return (
      <button
        onClick={onClick}
        disabled={pending}
        aria-pressed={wishlisted}
        className={cn("btn btn-outline btn-lg", className)}
      >
        <Heart className={cn("size-[18px] transition", wishlisted && "fill-wood text-wood")} />
        {wishlisted ? t("common.saved") : t("common.save")}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      aria-label={wishlisted ? t("product.removeFromWishlist") : t("product.saveToWishlist")}
      aria-pressed={wishlisted}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white",
        className,
      )}
    >
      <Heart className={cn("size-[17px] transition", wishlisted && "scale-110 fill-wood text-wood")} />
    </button>
  );
}
