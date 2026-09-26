import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cardSelect, toCard } from "@/lib/products";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("common.wishlist") };
}

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  const { t } = await getI18n();
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id, product: { active: true } },
    orderBy: { createdAt: "desc" },
    select: { product: { select: cardSelect } },
  });

  return (
    <div className="container-x pt-8 lg:pt-12">
      <p className="eyebrow">{t("wishlist.eyebrow")}</p>
      <h1 className="heading mt-3 text-4xl sm:text-5xl">{t("wishlist.title")}</h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-sand text-muted">
            <Heart className="size-7" />
          </span>
          <p className="mt-6 font-serif text-2xl">{t("wishlist.emptyTitle")}</p>
          <p className="mt-2 max-w-sm text-sm text-muted">{t("wishlist.emptyText")}</p>
          <Link href="/shop" className="btn btn-primary btn-lg mt-8">
            {t("wishlist.explore")}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map(({ product }) => (
            <ProductCard key={product.id} product={toCard(product)} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
