"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Ellipsis, Eye, EyeOff, Pencil, Star, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, toggleProductFlag } from "@/actions/admin";

export function ProductRowActions({
  id,
  slug,
  name,
  active,
  featured,
}: {
  id: number;
  slug: string;
  name: string;
  active: boolean;
  featured: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<React.CSSProperties>({});
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const dismiss = () => setOpen(false);
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [open]);

  // The table scrolls horizontally, so place the menu with fixed positioning to avoid clipping.
  function toggle() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const openUp = window.innerHeight - rect.bottom < 260;
      setPosition({
        right: window.innerWidth - rect.right,
        ...(openUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
      });
    }
    setOpen((v) => !v);
  }

  const run = (fn: () => Promise<{ error?: string; message?: string } | null>) =>
    startTransition(async () => {
      setOpen(false);
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else if (res?.message) toast.success(res.message);
    });

  return (
    <div className="relative" ref={ref}>
      <button ref={buttonRef} className="icon-btn size-8" aria-label={`Actions for ${name}`} aria-expanded={open} onClick={toggle} disabled={pending}>
        <Ellipsis className="size-4" />
      </button>
      {open && (
        <div style={position} className="fixed z-50 w-48 animate-fade-in rounded-xl border border-line bg-white p-1 shadow-xl shadow-ink/10">
          <MenuLink href={`/admin/products/${id}`} icon={<Pencil className="size-4" />}>
            Edit
          </MenuLink>
          <MenuLink href={`/product/${slug}`} icon={<ExternalLink className="size-4" />} external>
            View in store
          </MenuLink>
          <MenuButton icon={active ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => run(() => toggleProductFlag(id, "active"))}>
            {active ? "Hide from store" : "Show in store"}
          </MenuButton>
          <MenuButton icon={<Star className="size-4" />} onClick={() => run(() => toggleProductFlag(id, "featured"))}>
            {featured ? "Unfeature" : "Feature on home"}
          </MenuButton>
          <div className="my-1 h-px bg-line" />
          <MenuButton
            icon={<Trash2 className="size-4" />}
            danger
            onClick={() => {
              if (confirm(`Delete "${name}"? Past orders keep their details, but this can't be undone.`)) run(() => deleteProduct(id));
            }}
          >
            Delete
          </MenuButton>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon, external, children }: { href: string; icon: React.ReactNode; external?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-cream hover:text-ink"
    >
      {icon}
      {children}
    </Link>
  );
}

function MenuButton({ icon, danger, onClick, children }: { icon: React.ReactNode; danger?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm ${danger ? "text-red-700 hover:bg-red-50" : "text-ink-soft hover:bg-cream hover:text-ink"}`}
    >
      {icon}
      {children}
    </button>
  );
}
