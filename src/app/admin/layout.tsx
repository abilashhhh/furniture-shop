import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Meachery" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [pendingOrders, newEnquiries] = await Promise.all([
    db.order.count({ where: { status: "PENDING" } }),
    db.enquiry.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="min-h-dvh bg-[#f5f3ef] lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
      <AdminSidebar user={{ name: user.name, email: user.email }} counts={{ pendingOrders, newEnquiries }} />
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1320px]">{children}</div>
      </main>
    </div>
  );
}
