import Image from "next/image";
import Link from "next/link";
import type { CardProduct } from "@/lib/products";
import { cn, discountPercent, formatPrice } from "@/lib/utils";
import { QuickAdd } from "./quick-add";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  wishlisted = false,
  priority = false,
}: {
  product: CardProduct;
  wishlisted?: boolean;
  priority?: boolean;
}) {
  const [cover, hover] = product.images;
  const off = discountPercent(product.price, product.comparePrice);
  const soldOut = product.stock <= 0;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
        {cover ? (
          <Image
            src={cover}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
            className={cn(
              "object-cover transition duration-700 ease-out group-hover:scale-[1.04]",
              hover && "group-hover:opacity-0",
              soldOut && "opacity-70 grayscale-[35%]",
            )}
          />
        ) : (
          <div className="grid h-full place-items-center font-serif text-muted">No image</div>
        )}
        {hover && (
          <Image
            src={hover}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
            className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
          />
        )}

        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <Badge className="bg-ink text-cream">Sold out</Badge>
          ) : off > 0 ? (
            <Badge className="bg-wood text-white">−{off}%</Badge>
          ) : null}
          {!soldOut && product.stock <= 3 && <Badge className="bg-white/90 text-ink">Only {product.stock} left</Badge>}
        </div>

        <WishlistButton productId={product.id} initial={wishlisted} className="absolute top-3 right-3" />

        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
            <QuickAdd
              item={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: cover ?? null,
                stock: product.stock,
              }}
            />
          </div>
        )}
      </div>

      <div className="mt-3.5 px-0.5">
        <p className="text-[12px] tracking-wide text-muted">
          {product.category.name} · {product.material}
        </p>
        <h3 className="mt-1 text-[15px] leading-snug font-medium text-ink decoration-wood-light underline-offset-4 group-hover:underline">
          {product.name}
        </h3>
        <p className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[15px] font-semibold text-ink">{formatPrice(product.price)}</span>
          {off > 0 && <span className="text-[13px] text-muted line-through">{formatPrice(product.comparePrice!)}</span>}
        </p>
      </div>
    </Link>
  );
}

function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-sm", className)}>
      {children}
    </span>
  );
}
