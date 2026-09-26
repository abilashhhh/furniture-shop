import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, CornerDownRight, LayoutDashboard, LogOut, MessagesSquare, Package } from "lucide-react";
import { logout } from "@/actions/auth";
import { StatusBadge } from "@/components/ui/status-badge";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice, orderCode, parseImages } from "@/lib/utils";
import { PasswordForm, ProfileForm } from "./profile-forms";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("common.myAccount") };
}

export default async function AccountPage() {
  const user = await requireUser("/account");
  const { t, dict, intl } = await getI18n();
  const [orders, comments] = await Promise.all([
    db.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: { select: { id: true, image: true, name: true, quantity: true } } },
    }),
    db.productComment.findMany({
      where: { userId: user.id, hidden: false },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { product: { select: { name: true, slug: true, images: true } } },
    }),
  ]);

  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t("account.eyebrow")}</p>
          <h1 className="heading mt-3 text-4xl sm:text-5xl">{t("account.hello", { name: user.name.split(" ")[0] })}</h1>
          <p className="mt-2 text-muted">{t("account.memberSince", { date: formatDate(user.createdAt, false, intl) })}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn btn-primary btn-sm">
              <LayoutDashboard className="size-4" /> {t("nav.adminDashboard")}
            </Link>
          )}
          <form action={logout}>
            <button className="btn btn-outline btn-sm">
              <LogOut className="size-4" /> {t("common.signOut")}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <section>
          <h2 className="font-serif text-2xl">{t("account.yourOrders")}</h2>
          {orders.length === 0 ? (
            <div className="card mt-5 flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-sand text-muted">
                <Package className="size-5" />
              </span>
              <p className="mt-4 font-medium">{t("account.noOrders")}</p>
              <p className="mt-1 text-sm text-muted">{t("account.noOrdersText")}</p>
              <Link href="/shop" className="btn btn-primary mt-6">
                {t("account.startShopping")}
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
                        <StatusBadge status={o.status} label={dict.status[o.status as keyof typeof dict.status]} />
                      </div>
                      <p className="mt-1 truncate text-sm text-muted">
                        {formatDate(o.createdAt, false, intl)} · {o.items.map((i) => i.name).join(", ")}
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

        <aside className="space-y-6 max-lg:order-last lg:row-span-2">
          <div className="card p-6">
            <h2 className="font-serif text-xl">{t("account.profile")}</h2>
            <p className="mt-1 text-sm text-muted">{user.email}</p>
            <div className="mt-5">
              <ProfileForm name={user.name} phone={user.phone ?? ""} />
            </div>
          </div>
          <div className="card p-6">
            <h2 className="font-serif text-xl">{t("account.changePassword")}</h2>
            <div className="mt-5">
              <PasswordForm />
            </div>
          </div>
        </aside>

        <section>
          <h2 className="flex items-center gap-2 font-serif text-2xl">
            <MessagesSquare className="size-5 text-wood" /> {t("comments.yourComments")}
          </h2>
          {comments.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t("comments.yourCommentsEmpty")}</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {comments.map((c) => {
                const cover = parseImages(c.product.images)[0];
                return (
                  <li key={c.id}>
                    <Link href={`/product/${c.product.slug}#comments`} className="card group block p-4 transition hover:border-ink/25 sm:p-5">
                      <div className="flex items-center gap-3">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-sand">
                          {cover && <Image src={cover} alt="" fill sizes="44px" className="object-cover" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{c.product.name}</p>
                          <p className="text-xs text-muted">{formatDate(c.createdAt, false, intl)}</p>
                        </div>
                        <span
                          className={
                            c.reply
                              ? "shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200 ring-inset"
                              : "shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200 ring-inset"
                          }
                        >
                          {c.reply ? t("comments.replied") : t("comments.awaitingReply")}
                        </span>
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{c.body}</p>
                      {c.reply && (
                        <p className="mt-2 flex gap-2 rounded-xl bg-sand/70 px-3 py-2 text-sm text-ink-soft">
                          <CornerDownRight className="mt-0.5 size-4 shrink-0 text-wood" />
                          <span className="line-clamp-3">{c.reply}</span>
                        </p>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
