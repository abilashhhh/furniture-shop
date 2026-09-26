import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, slug: true } }),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header user={user && { name: user.name, role: user.role }} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
    </div>
  );
}
