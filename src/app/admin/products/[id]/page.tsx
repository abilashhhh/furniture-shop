import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MessagesSquare } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { StockHistory } from "@/components/admin/stock-history";
import { ProductForm } from "@/components/admin/product-form";
import { db } from "@/lib/db";
import { parseImages } from "@/lib/utils";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, sold, commentCount, movements] = await Promise.all([
    db.product.findUnique({ where: { id: Number(id) || 0 } }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    db.orderItem.aggregate({ where: { productId: Number(id) || 0, order: { status: { not: "CANCELLED" } } }, _sum: { quantity: true } }),
    db.productComment.count({ where: { productId: Number(id) || 0 } }),
    db.stockMovement.findMany({
      where: { productId: Number(id) || 0 },
      orderBy: { id: "desc" },
      take: 20,
      include: { invoice: { select: { id: true, number: true } } },
    }),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Products
      </Link>
      <PageHeader
        title={product.name}
        description={`${sold._sum.quantity ?? 0} sold online all-time`}
        actions={
          <>
            <Link href={`/admin/comments?view=all&product=${product.id}`} className="btn btn-outline btn-sm">
              <MessagesSquare className="size-4" /> {commentCount} {commentCount === 1 ? "comment" : "comments"}
            </Link>
            <Link href={`/product/${product.slug}`} target="_blank" className="btn btn-outline btn-sm">
              <ExternalLink className="size-4" /> View in store
            </Link>
          </>
        }
      />
      <ProductForm
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          material: product.material,
          finish: product.finish ?? "",
          dimensions: product.dimensions ?? "",
          warranty: product.warranty ?? "",
          price: product.price,
          comparePrice: product.comparePrice ?? "",
          stock: product.stock,
          hsnCode: product.hsnCode ?? "",
          gstRate: product.gstRate,
          images: parseImages(product.images),
          modelUrl: product.modelUrl,
          featured: product.featured,
          active: product.active,
        }}
      />
      <StockHistory movements={movements} />
    </>
  );
}
