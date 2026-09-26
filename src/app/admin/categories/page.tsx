import { PageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { CategoryManager } from "./category-manager";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <>
      <PageHeader title="Categories" description="Group products into rooms and collections shown across the store." />
      <CategoryManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description ?? "",
          image: c.image,
          sortOrder: c.sortOrder,
          count: c._count.products,
        }))}
      />
    </>
  );
}
