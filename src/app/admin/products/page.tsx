import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Armchair, Plus, Search } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { cn, formatPrice, parseImages } from "@/lib/utils";
import { ProductRowActions } from "./row-actions";

export const metadata = { title: "Products" };

type SP = Promise<{ q?: string; category?: string; view?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SP }) {
  const { q: rawQ, category, view } = await searchParams;
  const q = rawQ?.trim();

  const where: Prisma.ProductWhereInput = {
    ...(q && { OR: [{ name: { contains: q } }, { material: { contains: q } }] }),
    ...(category && { category: { slug: category } }),
    ...(view === "hidden" && { active: false }),
    ...(view === "low" && { stock: { lte: 3 } }),
    ...(view === "featured" && { featured: true }),
  };

  const [products, categories, total] = await Promise.all([
    db.product.findMany({ where, orderBy: { createdAt: "desc" }, include: { category: { select: { name: true } } } }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, slug: true } }),
    db.product.count(),
  ]);

  const views = [
    { value: undefined, label: "All" },
    { value: "featured", label: "Featured" },
    { value: "low", label: "Low stock" },
    { value: "hidden", label: "Hidden" },
  ];
  const href = (changes: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, category, view, ...changes })) if (v) p.set(k, v);
    return `/admin/products${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Products"
        description={`${total} products in your catalogue`}
        actions={
          <Link href="/admin/products/new" className="btn btn-primary btn-sm">
            <Plus className="size-4" /> Add product
          </Link>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {views.map((v) => (
              <Link
                key={v.label}
                href={href({ view: v.value })}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-2 text-sm transition",
                  v.value === view ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
                )}
              >
                {v.label}
              </Link>
            ))}
          </nav>
          <form className="flex flex-wrap gap-2 sm:flex-nowrap">
            {view && <input type="hidden" name="view" value={view} />}
            <select name="category" defaultValue={category ?? ""} className="input h-10 min-w-0 flex-1 sm:w-40 sm:flex-none" aria-label="Category">
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="relative order-first w-full sm:order-none sm:w-auto sm:flex-1 lg:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input name="q" defaultValue={q} placeholder="Search products…" className="input h-10 pl-9" aria-label="Search products" />
            </div>
            <button className="btn btn-outline btn-sm h-10">Filter</button>
          </form>
        </div>

        {products.length === 0 ? (
          <EmptyState icon={<Armchair className="size-5" />} title="No products found" text="Try a different filter, or add a new product." />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {products.map((p) => {
                const cover = parseImages(p.images)[0];
                return (
                  <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                    <Link href={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                        {cover && <Image src={cover} alt="" fill sizes="56px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 space-y-0.5">
                        <span className="block truncate font-medium">{p.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {p.category.name} · {p.material}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                          <span className="font-medium tabular-nums">{formatPrice(p.price)}</span>
                          <StockText stock={p.stock} />
                          <ProductBadges active={p.active} featured={p.featured} />
                        </span>
                      </span>
                    </Link>
                    <ProductRowActions id={p.id} slug={p.slug} name={p.name} active={p.active} featured={p.featured} />
                  </li>
                );
              })}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="hidden lg:table-cell">Category</th>
                    <th className="text-right">Price</th>
                    <th className="text-right">Stock</th>
                    <th>Status</th>
                    <th className="w-12" />
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const cover = parseImages(p.images)[0];
                    return (
                      <tr key={p.id}>
                        <td>
                          <Link href={`/admin/products/${p.id}`} className="group flex items-center gap-3">
                            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                              {cover && <Image src={cover} alt="" fill sizes="48px" className="object-cover" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium group-hover:underline">{p.name}</span>
                              <span className="block text-xs text-muted">
                                {p.material}
                                <span className="lg:hidden"> · {p.category.name}</span>
                              </span>
                            </span>
                          </Link>
                        </td>
                        <td className="hidden text-muted lg:table-cell">{p.category.name}</td>
                        <td className="text-right whitespace-nowrap tabular-nums">
                          {formatPrice(p.price)}
                          {p.comparePrice && <span className="block text-xs text-muted line-through">{formatPrice(p.comparePrice)}</span>}
                        </td>
                        <td className="text-right tabular-nums">
                          <span className={cn(p.stock === 0 ? "font-medium text-red-700" : p.stock <= 3 && "font-medium text-amber-700")}>
                            {p.stock}
                          </span>
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1.5">
                            <ProductBadges active={p.active} featured={p.featured} />
                          </div>
                        </td>
                        <td>
                          <ProductRowActions id={p.id} slug={p.slug} name={p.name} active={p.active} featured={p.featured} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function StockText({ stock }: { stock: number }) {
  return (
    <span className={cn("text-xs", stock === 0 ? "font-medium text-red-700" : stock <= 3 ? "font-medium text-amber-700" : "text-muted")}>
      {stock === 0 ? "Out of stock" : `${stock} in stock`}
    </span>
  );
}

function ProductBadges({ active, featured }: { active: boolean; featured: boolean }) {
  return (
    <>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
          active ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-stone-100 text-stone-600 ring-stone-200",
        )}
      >
        {active ? "Live" : "Hidden"}
      </span>
      {featured && (
        <span className="rounded-full bg-wood/10 px-2 py-0.5 text-xs font-medium text-wood ring-1 ring-wood/20 ring-inset">
          Featured
        </span>
      )}
    </>
  );
}
