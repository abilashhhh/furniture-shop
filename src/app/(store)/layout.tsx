import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { getI18n } from "@/i18n/server";
import { categoryName } from "@/i18n/translate";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, rows, { dict }] = await Promise.all([
    getCurrentUser(),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, slug: true } }),
    getI18n(),
  ]);
  const categories = rows.map((c) => ({ slug: c.slug, name: categoryName(dict, c.slug, c.name) }));

  return (
    <div className="flex min-h-dvh flex-col">
      <Header user={user && { name: user.name, role: user.role }} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
    </div>
  );
}
