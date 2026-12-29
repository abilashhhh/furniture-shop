import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { db } from "@/lib/db";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } });
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Products
      </Link>
      <PageHeader title="Add product" />
      <ProductForm
        categories={categories}
        product={{
          name: "",
          slug: "",
          description: "",
          categoryId: "",
          material: "",
          finish: "",
          dimensions: "",
          warranty: "",
          price: "",
          comparePrice: "",
          stock: 1,
          hsnCode: "",
          gstRate: 18,
          images: [],
          modelUrl: null,
          featured: false,
          active: true,
        }}
      />
    </>
  );
}
