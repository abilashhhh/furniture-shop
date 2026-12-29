import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Meachery" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [pendingOrders, newEnquiries, unansweredComments] = await Promise.all([
    db.order.count({ where: { status: "PENDING" } }),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.productComment.count({ where: { reply: null, hidden: false } }),
  ]);

  // The admin panel is English-only, whatever language the store is shown in
  return (
    <div lang="en" className="min-h-dvh bg-[#f5f3ef] lg:grid print:block print:bg-white lg:grid-cols-[252px_minmax(0,1fr)]">
      <AdminSidebar user={{ name: user.name, email: user.email }} counts={{ pendingOrders, newEnquiries, unansweredComments }} />
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10 print:p-0">
        <div className="mx-auto max-w-[1320px]">{children}</div>
      </main>
    </div>
  );
}
