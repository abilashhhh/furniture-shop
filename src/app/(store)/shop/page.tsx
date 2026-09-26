import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowLeft, ArrowRight, SearchX } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { ActiveFilterChips, FilterPanel, MobileFilters, SortSelect, type ShopParams } from "@/components/store/shop-filters";
import { getI18n } from "@/i18n/server";
import { categoryDescription, categoryName } from "@/i18n/translate";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cardSelect, getWishlistIds, toCard } from "@/lib/products";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(sp: Record<string, string | string[] | undefined>, key: string) {
  const v = sp[key];
  const s = Array.isArray(v) ? v[0] : v;
  return s?.trim() || undefined;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const sp = await searchParams;
  const slug = pick(sp, "category");
  const { t, dict } = await getI18n();
  const category = slug ? await db.category.findUnique({ where: { slug }, select: { name: true } }) : null;
  return { title: category && slug ? categoryName(dict, slug, category.name) : t("shop.metaTitle") };
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const params: ShopParams = {
    q: pick(sp, "q"),
    category: pick(sp, "category"),
    material: pick(sp, "material"),
    min: pick(sp, "min")?.replace(/\D/g, "") || undefined,
    max: pick(sp, "max")?.replace(/\D/g, "") || undefined,
    stock: pick(sp, "stock") === "1" ? "1" : undefined,
    sort: pick(sp, "sort"),
  };
  const page = Math.max(1, Number(pick(sp, "page")) || 1);

  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(params.category && { category: { slug: params.category } }),
    ...(params.material && { material: params.material }),
    ...(params.stock && { stock: { gt: 0 } }),
    ...((params.min || params.max) && {
      price: { ...(params.min && { gte: Number(params.min) }), ...(params.max && { lte: Number(params.max) }) },
    }),
    ...(params.q && {
      OR: [
        { name: { contains: params.q } },
        { material: { contains: params.q } },
        { description: { contains: params.q } },
        { category: { name: { contains: params.q } } },
      ],
    }),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    params.sort === "price-asc"
      ? [{ price: "asc" }]
      : params.sort === "price-desc"
        ? [{ price: "desc" }]
        : params.sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ featured: "desc" }, { createdAt: "desc" }];

  const [user, { t, dict }] = await Promise.all([getCurrentUser(), getI18n()]);
  const [products, total, categories, materialGroups, wishlist] = await Promise.all([
    db.product.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: cardSelect }),
    db.product.count({ where }),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true, slug: true, description: true, _count: { select: { products: { where: { active: true } } } } },
    }),
    db.product.groupBy({ by: ["material"], where: { active: true }, _count: true, orderBy: { material: "asc" } }),
    getWishlistIds(user?.id),
  ]);

  const categoryList = categories.map((c) => ({ name: categoryName(dict, c.slug, c.name), slug: c.slug, count: c._count.products }));
  const materials = materialGroups.map((m) => ({ name: m.material, count: m._count }));
  const current = categories.find((c) => c.slug === params.category);
  const pages = Math.ceil(total / PAGE_SIZE);
  const activeCount = [params.category, params.material, params.min || params.max, params.stock].filter(Boolean).length;

  const pageHref = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
    if (n > 1) qs.set("page", String(n));
    const s = qs.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="max-w-2xl">
        <p className="eyebrow">{current ? t("shop.eyebrowCollection") : t("shop.eyebrowShop")}</p>
        <h1 className="heading mt-3 text-4xl sm:text-5xl lg:text-6xl">
          {params.q
            ? t("shop.resultsFor", { query: params.q })
            : current
              ? categoryName(dict, current.slug, current.name)
              : t("shop.allFurniture")}
        </h1>
        <p className="mt-3 text-muted">
          {(current && categoryDescription(dict, current.slug, current.description)) ?? t("shop.intro")}
        </p>
      </div>

      {/* Category pills */}
      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:hidden">
        <CategoryPill href="/shop" active={!params.category}>
          {t("shop.all")}
        </CategoryPill>
        {categoryList.map((c) => (
          <CategoryPill key={c.slug} href={`/shop?category=${c.slug}`} active={params.category === c.slug}>
            {c.name}
          </CategoryPill>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <FilterPanel params={params} categories={categoryList} materials={materials} />
          </div>
        </aside>

        <div>
          <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex shrink-0 items-center gap-3">
              <MobileFilters params={params} categories={categoryList} materials={materials} activeCount={activeCount} />
              <p className="hidden text-sm text-muted sm:block">{t("common.pieces", { count: total })}</p>
            </div>
            <SortSelect params={params} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="text-sm text-muted sm:hidden">{t("common.pieces", { count: total })}</p>
            <ActiveFilterChips params={params} categories={categoryList} />
          </div>

          {products.length === 0 ? (
            <div className="flex flex-col items-center py-24 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-sand text-muted">
                <SearchX className="size-6" />
              </span>
              <h2 className="heading mt-5 text-2xl">{t("shop.emptyTitle")}</h2>
              <p className="mt-2 max-w-sm text-sm text-muted">{t("shop.emptyText")}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/shop" className="btn btn-outline">
                  {t("shop.clearFilters")}
                </Link>
                <Link href="/contact" className="btn btn-primary">
                  {t("shop.requestCustom")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3">
              {products.map((p, i) => (
                <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlist.has(p.id)} priority={i < 3} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-14 flex items-center justify-center gap-2" aria-label={t("shop.pagination")}>
              <PageLink href={pageHref(page - 1)} disabled={page <= 1} label={t("shop.prevPage")}>
                <ArrowLeft className="size-4" />
              </PageLink>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={pageHref(n)}
                  aria-current={n === page ? "page" : undefined}
                  className={cn(
                    "grid size-10 place-items-center rounded-full text-sm transition",
                    n === page ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
                  )}
                >
                  {n}
                </Link>
              ))}
              <PageLink href={pageHref(page + 1)} disabled={page >= pages} label={t("shop.nextPage")}>
                <ArrowRight className="size-4" />
              </PageLink>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryPill({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm transition",
        active ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink-soft",
      )}
    >
      {children}
    </Link>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  if (disabled) {
    return (
      <span className="grid size-10 place-items-center rounded-full text-muted/40" aria-hidden>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className="grid size-10 place-items-center rounded-full border border-line bg-white hover:border-ink/30">
      {children}
    </Link>
  );
}
