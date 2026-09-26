import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Hammer, PackageCheck, Ruler, ShieldCheck, TreePine, Truck } from "lucide-react";
import { AddToCart } from "@/components/store/add-to-cart";
import { ProductCard } from "@/components/store/product-card";
import { ProductComments } from "@/components/store/product-comments";
import { ProductGallery } from "@/components/store/product-gallery";
import { WishlistButton } from "@/components/store/wishlist-button";
import { getI18n } from "@/i18n/server";
import { categoryName, type T } from "@/i18n/translate";
import { getCurrentUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/config";
import { db } from "@/lib/db";
import { cardSelect, getWishlistIds, toCard } from "@/lib/products";
import { discountPercent, formatPrice, parseImages } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

async function getProduct(slug: string) {
  return db.product.findFirst({ where: { slug, active: true }, include: { category: true } });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: (await getI18n()).t("product.notFound") };
  const [image] = parseImages(product.images);
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const [user, { t, dict }] = await Promise.all([getCurrentUser(), getI18n()]);
  const category = categoryName(dict, product.category.slug, product.category.name);
  const [related, wishlist] = await Promise.all([
    db.product.findMany({
      where: { active: true, categoryId: product.categoryId, id: { not: product.id } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
      select: cardSelect,
    }),
    getWishlistIds(user?.id),
  ]);

  const images = parseImages(product.images);
  const off = discountPercent(product.price, product.comparePrice);
  const specs = [
    { icon: <TreePine className="size-4" />, label: t("product.specWood"), value: product.material },
    product.finish && { icon: <Hammer className="size-4" />, label: t("product.specFinish"), value: product.finish },
    product.dimensions && { icon: <Ruler className="size-4" />, label: t("product.specDimensions"), value: product.dimensions },
    product.warranty && { icon: <ShieldCheck className="size-4" />, label: t("product.specWarranty"), value: product.warranty },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string }[];

  return (
    <div className="container-x pt-6 lg:pt-10">
      <nav className="flex items-center gap-1.5 text-[13px] text-muted" aria-label={t("product.breadcrumb")}>
        <Link href="/shop" className="hover:text-ink">
          {t("common.shop")}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
          {category}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <span className="truncate text-ink-soft">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={images} name={product.name} modelUrl={product.modelUrl} />

        <div className="lg:py-4">
          <p className="eyebrow">
            {category} · {product.material}
          </p>
          <h1 className="heading mt-3 text-4xl leading-[1.08] sm:text-5xl">{product.name}</h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted line-through">{formatPrice(product.comparePrice!)}</span>
                <span className="rounded-full bg-wood/10 px-2.5 py-1 text-xs font-semibold text-wood">
                  {t("product.saveOff", { percent: off })}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">{t("common.inclTaxes")}</p>

          <StockNote stock={product.stock} t={t} />

          <p className="mt-6 leading-relaxed text-ink-soft">{product.description}</p>

          <div className="mt-8">
            <AddToCart
              item={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: images[0] ?? null,
                stock: product.stock,
              }}
            >
              <WishlistButton productId={product.id} initial={wishlist.has(product.id)} variant="button" />
            </AddToCart>
          </div>

          <dl className="mt-10 divide-y divide-line rounded-2xl border border-line bg-white">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center gap-4 px-5 py-3.5">
                <dt className="flex w-32 shrink-0 items-center gap-2.5 text-sm text-muted">
                  <span className="text-wood">{s.icon}</span>
                  {s.label}
                </dt>
                <dd className="text-sm font-medium">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 divide-y divide-line border-y border-line">
            <Disclosure title={t("product.deliveryTitle")} icon={<Truck className="size-4" />} defaultOpen>
              {t("product.deliveryText", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}
            </Disclosure>
            <Disclosure title={t("product.careTitle")} icon={<TreePine className="size-4" />}>
              {t("product.careText")}
            </Disclosure>
            <Disclosure title={t("product.paymentTitle")} icon={<PackageCheck className="size-4" />}>
              {t("product.paymentText")}
            </Disclosure>
          </div>
        </div>
      </div>

      <ProductComments productId={product.id} />

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="heading text-3xl sm:text-4xl">{t("product.youMayLike")}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlist.has(p.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StockNote({ stock, t }: { stock: number; t: T }) {
  if (stock <= 0) {
    return (
      <p className="mt-5 inline-flex items-center gap-2 text-sm text-red-700">
        <Dot className="bg-red-500" /> {t("product.soldOut")}
      </p>
    );
  }
  if (stock <= 3) {
    return (
      <p className="mt-5 inline-flex items-center gap-2 text-sm text-amber-700">
        <Dot className="bg-amber-500" /> {t("product.stockLow", { count: stock })}
      </p>
    );
  }
  return (
    <p className="mt-5 inline-flex items-center gap-2 text-sm text-moss">
      <Dot className="bg-moss" /> {t("product.stockIn")}
    </p>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={`size-2 rounded-full ${className}`} />;
}

function Disclosure({
  title,
  icon,
  defaultOpen,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group py-4" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span className="text-wood">{icon}</span>
        {title}
        <ChevronRight className="ml-auto size-4 text-muted transition group-open:rotate-90" />
      </summary>
      <p className="mt-3 pl-7 text-sm leading-relaxed text-muted">{children}</p>
    </details>
  );
}
