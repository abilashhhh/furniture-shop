"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Heart, LayoutDashboard, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { logout } from "@/actions/auth";
import { useCart } from "@/components/cart-provider";
import { LanguageGrid, LanguageMenu } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { useI18n } from "@/i18n/client";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/config";
import { cn, formatPrice } from "@/lib/utils";

type HeaderProps = {
  user: { name: string; role: string } | null;
  categories: { name: string; slug: string }[];
};

export function Header({ user, categories }: HeaderProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close overlays on navigation
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navCategories = categories.slice(0, 4);

  return (
    <>
      <div className="bg-ink text-cream">
        <p className="container-x py-2 text-center text-[12px] tracking-wide text-cream/80">
          {t("announcement.freeDelivery", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}
          <span className="hidden sm:inline"> · {t("announcement.customSizes")}</span>
        </p>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
          scrolled ? "border-b border-line bg-cream/85 backdrop-blur-xl" : "border-b border-transparent bg-cream",
        )}
      >
        <div className="container-x flex h-16 items-center gap-2 lg:h-[72px]">
          <button className="icon-btn -ml-2 lg:hidden" aria-label={t("nav.openMenu")} onClick={() => setMenuOpen(true)}>
            <Menu className="size-5" />
          </button>

          <Logo className="mr-1 shrink-0 sm:mr-6" />

          <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
            <NavLink href="/shop" active={pathname === "/shop"}>
              {t("common.shop")}
            </NavLink>
            {navCategories.map((c) => (
              <NavLink key={c.slug} href={`/shop?category=${c.slug}`}>
                {c.name}
              </NavLink>
            ))}
            <NavLink href="/contact" active={pathname === "/contact"}>
              {t("nav.customOrders")}
            </NavLink>
            <NavLink href="/about" active={pathname === "/about"} className="hidden xl:inline-flex">
              {t("nav.ourStory")}
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-0.5">
            <LanguageMenu className="mr-1 hidden md:block" />
            <button className="icon-btn" aria-label={t("common.search")} onClick={() => setSearchOpen((v) => !v)}>
              {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
            </button>
            <Link href="/wishlist" className="icon-btn hidden sm:inline-flex" aria-label={t("common.wishlist")}>
              <Heart className="size-5" />
            </Link>
            <AccountMenu user={user} />
            <Link href="/cart" className="icon-btn relative" aria-label={t("nav.cartLabel", { count })}>
              <ShoppingBag className="size-5" />
              {ready && count > 0 && (
                <span
                  key={count}
                  className="absolute top-0.5 right-0.5 grid h-[18px] min-w-[18px] animate-fade-in place-items-center rounded-full bg-wood px-1 text-[10px] font-semibold text-white"
                >
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>

        {searchOpen && <SearchBar onClose={() => setSearchOpen(false)} />}
      </header>

      {menuOpen && (
        <MobileMenu user={user} categories={categories} pathname={pathname} onClose={() => setMenuOpen(false)} />
      )}
    </>
  );
}

function NavLink({
  href,
  active,
  className,
  children,
}: {
  href: string;
  active?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full px-3 py-2 text-[14px] whitespace-nowrap transition-colors xl:px-3.5",
        active ? "bg-ink/[0.06] text-ink" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function SearchBar({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="animate-fade-in border-t border-line bg-cream">
      <form
        className="container-x flex items-center gap-3 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          const q = inputRef.current?.value.trim();
          router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
        }}
      >
        <Search className="size-5 shrink-0 text-muted" />
        <input
          ref={inputRef}
          type="search"
          placeholder={t("nav.searchPlaceholder")}
          className="h-11 w-full bg-transparent font-serif text-xl outline-none placeholder:text-muted/60 sm:text-2xl"
        />
        <button type="submit" className="btn btn-primary btn-sm shrink-0">
          {t("common.search")}
        </button>
      </form>
    </div>
  );
}

function AccountMenu({ user }: { user: HeaderProps["user"] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  if (!user) {
    return (
      <Link href="/login" className="icon-btn" aria-label={t("common.signIn")}>
        <User className="size-5" />
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        className="icon-btn"
        aria-label={t("nav.accountMenu")}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="grid size-7 place-items-center rounded-full bg-wood-light/40 text-[12px] font-semibold text-wood-dark">
          {user.name.charAt(0).toUpperCase()}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 origin-top-right animate-fade-in overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-xl shadow-ink/5">
          <p className="truncate px-3 pt-2 pb-2.5 text-[13px] text-muted">
            {t("nav.signedInAs")} <span className="font-medium text-ink">{user.name}</span>
          </p>
          {user.role === "ADMIN" && (
            <MenuItem href="/admin" icon={<LayoutDashboard className="size-4" />}>
              {t("nav.adminDashboard")}
            </MenuItem>
          )}
          <MenuItem href="/account" icon={<User className="size-4" />}>
            {t("nav.accountAndOrders")}
          </MenuItem>
          <MenuItem href="/wishlist" icon={<Heart className="size-4" />}>
            {t("common.wishlist")}
          </MenuItem>
          <form action={logout}>
            <button className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-ink-soft hover:bg-cream">
              <LogOut className="size-4" /> {t("common.signOut")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function MenuItem({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-cream hover:text-ink">
      {icon}
      {children}
    </Link>
  );
}

function MobileMenu({
  user,
  categories,
  pathname,
  onClose,
}: HeaderProps & { pathname: string; onClose: () => void }) {
  const { t } = useI18n();
  const mainLinks = [
    { href: "/shop", label: t("common.shopAll") },
    { href: "/contact", label: t("nav.customOrders") },
    { href: "/about", label: t("nav.ourStory") },
  ];
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("nav.menu")}>
      <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-slide-in flex-col bg-cream shadow-2xl">
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <Logo />
          <button className="icon-btn -mr-2" aria-label={t("nav.closeMenu")} onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="eyebrow mb-3">{t("nav.shopByRoom")}</p>
          <ul className="space-y-0.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/shop?category=${c.slug}`}
                  className="flex items-center justify-between rounded-xl px-2 py-2.5 font-serif text-2xl text-ink hover:bg-sand"
                >
                  {c.name}
                  <ArrowRight className="size-4 text-muted" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="my-6 h-px bg-line" />
          <ul className="space-y-0.5">
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "block rounded-xl px-2 py-2.5 text-[15px]",
                    pathname === l.href ? "bg-sand text-ink" : "text-ink-soft hover:bg-sand",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/wishlist" className="block rounded-xl px-2 py-2.5 text-[15px] text-ink-soft hover:bg-sand">
                {t("common.wishlist")}
              </Link>
            </li>
          </ul>

          <LanguageGrid className="mt-6" />
        </nav>

        <div className="border-t border-line px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {user ? (
            <div className="flex flex-col gap-2">
              {user.role === "ADMIN" && (
                <Link href="/admin" className="btn btn-primary w-full">
                  <LayoutDashboard className="size-4" /> {t("nav.adminDashboard")}
                </Link>
              )}
              <Link href="/account" className="btn btn-outline w-full">
                {t("common.myAccount")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/login" className="btn btn-outline">
                {t("common.signIn")}
              </Link>
              <Link href="/register" className="btn btn-primary">
                {t("common.createAccount")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
