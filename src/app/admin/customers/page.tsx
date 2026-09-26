import type { Prisma } from "@prisma/client";
import { Search, Users } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";
import { RoleButton } from "./role-button";

export const metadata = { title: "Customers" };

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin();
  const q = (await searchParams).q?.trim();
  const where: Prisma.UserWhereInput = q
    ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] }
    : {};

  const [users, spend] = await Promise.all([
    db.user.findMany({ where, orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } } } }),
    db.order.groupBy({ by: ["userId"], where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
  ]);
  const spendBy = new Map(spend.map((s) => [s.userId, s._sum.total ?? 0]));

  return (
    <>
      <PageHeader title="Customers" description={`${users.length} ${q ? "matching" : "registered"} accounts`} />
      <div className="card overflow-hidden">
        <form className="border-b border-line p-3">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input name="q" defaultValue={q} placeholder="Name, email or phone…" className="input h-10 pl-9" aria-label="Search customers" />
          </div>
        </form>
        {users.length === 0 ? (
          <EmptyState icon={<Users className="size-5" />} title="No customers found" />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {users.map((u) => (
                <li key={u.id} className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{u.name}</p>
                      <p className="truncate text-xs text-muted">{u.email}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-medium tabular-nums">{formatPrice(spendBy.get(u.id) ?? 0)}</p>
                      <p className="text-xs text-muted">
                        {u._count.orders} {u._count.orders === 1 ? "order" : "orders"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-12">
                    <p className="text-xs text-muted">
                      {u.phone ? `${u.phone} · ` : ""}Joined {formatDate(u.createdAt)}
                    </p>
                    <RoleButton userId={u.id} role={u.role} isSelf={u.id === me.id} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th className="hidden lg:table-cell">Phone</th>
                    <th className="hidden xl:table-cell">Joined</th>
                    <th className="text-right">Orders</th>
                    <th className="text-right">Spent</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{u.name}</p>
                            <p className="truncate text-xs text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden whitespace-nowrap text-muted lg:table-cell">{u.phone ?? "—"}</td>
                      <td className="hidden whitespace-nowrap text-muted xl:table-cell">{formatDate(u.createdAt)}</td>
                      <td className="text-right tabular-nums">{u._count.orders}</td>
                      <td className="text-right font-medium whitespace-nowrap tabular-nums">{formatPrice(spendBy.get(u.id) ?? 0)}</td>
                      <td>
                        <RoleButton userId={u.id} role={u.role} isSelf={u.id === me.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-sm font-semibold text-wood-dark">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
