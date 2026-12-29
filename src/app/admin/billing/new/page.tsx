import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { NewBill } from "./new-bill";

export const metadata = { title: "New bill" };

export default async function NewBillPage() {
  const [settings, products, customers] = await Promise.all([
    db.businessSettings.findUnique({ where: { id: 1 }, select: { stateCode: true } }),
    db.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, price: true, stock: true, material: true, hsnCode: true, gstRate: true },
    }),
    db.billingCustomer.findMany({
      orderBy: { updatedAt: "desc" },
      take: 1000,
      select: { id: true, name: true, phone: true, gstin: true, address: true, stateCode: true },
    }),
  ]);
  if (!settings) redirect("/admin/billing/settings");

  return (
    <>
      <Link href="/admin/billing" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Billing
      </Link>
      <PageHeader title="New bill" description="Prices include GST. The bill number is given when you issue it." />
      <NewBill shopState={settings.stateCode} products={products} customers={customers} />
    </>
  );
}
