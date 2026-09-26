import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cardSelect, toCard } from "@/lib/products";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id, product: { active: true } },
    orderBy: { createdAt: "desc" },
    select: { product: { select: cardSelect } },
  });

  return (
    <div className="container-x pt-8 lg:pt-12">
      <p className="eyebrow">Saved for later</p>
      <h1 className="heading mt-3 text-4xl sm:text-5xl">Your wishlist</h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-sand text-muted">
            <Heart className="size-7" />
          </span>
          <p className="mt-6 font-serif text-2xl">Nothing saved yet</p>
          <p className="mt-2 max-w-sm text-sm text-muted">Tap the heart on any piece to keep it here while you decide.</p>
          <Link href="/shop" className="btn btn-primary btn-lg mt-8">
            Explore the shop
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
