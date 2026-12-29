import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { SHOP } from "@/lib/config";
import { db } from "@/lib/db";
import { CategoryHsn } from "./category-hsn";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "Billing settings" };

export default async function BillingSettingsPage() {
  const [settings, categories] = await Promise.all([
    db.businessSettings.findUnique({ where: { id: 1 } }),
    db.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, _count: { select: { products: { where: { hsnCode: null } } } } },
    }),
  ]);
  const missing = categories.filter((c) => c._count.products > 0);

  return (
    <>
      <Link href="/admin/billing" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Billing
      </Link>
      <PageHeader title="Billing settings" description="Printed on every new bill. Bills already made keep the details they were issued with." />
      <div className="max-w-3xl space-y-4 lg:space-y-6">
        {missing.length > 0 && (
          <CategoryHsn
            categories={missing.map((c) => ({
              id: c.id,
              name: c.name,
              count: c._count.products,
              suggested: c.slug === "chairs" || c.slug === "sofas" ? "9401" : "9403",
            }))}
          />
        )}
        <SettingsForm
          values={{
            legalName: settings?.legalName ?? "",
            gstin: settings?.gstin ?? "",
            address: settings?.address ?? "",
            phone: settings?.phone ?? (settings ? "" : SHOP.phone),
            email: settings?.email ?? (settings ? "" : SHOP.email),
            bankName: settings?.bankName ?? "",
            bankAccount: settings?.bankAccount ?? "",
            bankIfsc: settings?.bankIfsc ?? "",
            upiId: settings?.upiId ?? "",
            invoicePrefix: settings?.invoicePrefix ?? "MF",
            terms: settings?.terms ?? "",
          }}
        />
      </div>
    </>
  );
}
