import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, LayoutDashboard, LogOut, Package } from "lucide-react";
import { logout } from "@/actions/auth";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice, orderCode } from "@/lib/utils";
import { PasswordForm, ProfileForm } from "./profile-forms";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true, image: true, name: true, quantity: true } } },
  });

  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="heading mt-3 text-4xl sm:text-5xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-muted">Member since {formatDate(user.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn btn-primary btn-sm">
              <LayoutDashboard className="size-4" /> Admin dashboard
            </Link>
          )}
          <form action={logout}>
            <button className="btn btn-outline btn-sm">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <section>
          <h2 className="font-serif text-2xl">Your orders</h2>
          {orders.length === 0 ? (
            <div className="card mt-5 flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-sand text-muted">
                <Package className="size-5" />
              </span>
              <p className="mt-4 font-medium">No orders yet</p>
              <p className="mt-1 text-sm text-muted">When you place an order, you can track it here.</p>
              <Link href="/shop" className="btn btn-primary mt-6">
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/account/orders/${o.id}`}
                    className="card group flex flex-col gap-4 p-4 transition hover:border-ink/25 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex -space-x-3">
                      {o.items.slice(0, 3).map((i) => (
                        <span key={i.id} className="relative size-14 overflow-hidden rounded-xl bg-sand ring-2 ring-white">
                          {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}
                        </span>
                      ))}
                      {o.items.length > 3 && (
                        <span className="grid size-14 place-items-center rounded-xl bg-sand text-xs font-medium text-muted ring-2 ring-white">
                          +{o.items.length - 3}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{orderCode(o.id)}</span>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="mt-1 truncate text-sm text-muted">
                        {formatDate(o.createdAt)} · {o.items.map((i) => i.name).join(", ")}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="font-semibold">{formatPrice(o.total)}</span>
                      <ChevronRight className="size-4 text-muted transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="font-serif text-xl">Profile</h2>
            <p className="mt-1 text-sm text-muted">{user.email}</p>
            <div className="mt-5">
              <ProfileForm name={user.name} phone={user.phone ?? ""} />
            </div>
          </div>
          <div className="card p-6">
            <h2 className="font-serif text-xl">Change password</h2>
            <div className="mt-5">
              <PasswordForm />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
