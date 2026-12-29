"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Armchair, ExternalLink, Inbox, Layers, LayoutDashboard, LogOut, Menu, MessagesSquare, Receipt, ReceiptIndianRupee, Users, X } from "lucide-react";
import { logout } from "@/actions/auth";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

type Props = {
  user: { name: string; email: string };
  counts: { pendingOrders: number; newEnquiries: number; unansweredComments: number };
};

export function AdminSidebar({ user, counts }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/billing", label: "Billing", icon: ReceiptIndianRupee },
    { href: "/admin/orders", label: "Orders", icon: Receipt, badge: counts.pendingOrders },
    { href: "/admin/products", label: "Products", icon: Armchair },
    { href: "/admin/categories", label: "Categories", icon: Layers },
    { href: "/admin/comments", label: "Comments", icon: MessagesSquare, badge: counts.unansweredComments },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: counts.newEnquiries },
  ];

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 p-3" aria-label="Admin">
      {links.map(({ href, label, icon: Icon, exact, badge }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
              active ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5 hover:text-ink",
            )}
          >
            <Icon className="size-[18px]" />
            {label}
            {!!badge && (
              <span
                className={cn(
                  "ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold",
                  active ? "bg-cream text-ink" : "bg-wood text-white",
                )}
              >
                {badge}
              </span>
            )}
          </Link>
        );
      })}
      <div className="my-3 h-px bg-line" />
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-soft hover:bg-ink/5">
        <ExternalLink className="size-[18px]" /> View store
      </Link>
    </nav>
  );

  const footer = (
    <div className="border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3 rounded-xl px-2 py-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wood-light/40 text-sm font-semibold text-wood-dark">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <form action={logout}>
          <button className="icon-btn size-8" aria-label="Sign out" title="Sign out">
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex print:hidden h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
        <button className="icon-btn -ml-2" onClick={() => setOpen(true)} aria-label="Open admin menu">
          <Menu className="size-5" />
        </button>
        <Logo href="/admin" />
        <span className="w-10" />
      </div>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden print:!hidden h-dvh flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-16 items-center gap-2 px-5">
          <Logo href="/admin" />
          <span className="ml-auto rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold tracking-wider text-muted uppercase">
            Admin
          </span>
        </div>
        {nav}
        {footer}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 animate-slide-in flex-col bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between px-4">
              <Logo href="/admin" />
              <button className="icon-btn -mr-2" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
