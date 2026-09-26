"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { SORT_OPTIONS } from "@/lib/config";
import { cn } from "@/lib/utils";

export type ShopParams = {
  q?: string;
  category?: string;
  material?: string;
  min?: string;
  max?: string;
  stock?: string;
  sort?: string;
};

type FilterData = {
  params: ShopParams;
  categories: { name: string; slug: string; count: number }[];
  materials: { name: string; count: number }[];
};

function useShopNavigation(params: ShopParams) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function update(changes: Partial<ShopParams>) {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...changes })) if (v) next.set(k, v);
    const qs = next.toString();
    startTransition(() => router.push(qs ? `/shop?${qs}` : "/shop", { scroll: false }));
  }

  return { update, pending };
}

export function FilterPanel({ params, categories, materials, onDone }: FilterData & { onDone?: () => void }) {
  const { update } = useShopNavigation(params);
  const [min, setMin] = useState(params.min ?? "");
  const [max, setMax] = useState(params.max ?? "");

  useEffect(() => {
    setMin(params.min ?? "");
    setMax(params.max ?? "");
  }, [params.min, params.max]);

  const apply = (changes: Partial<ShopParams>) => {
    update(changes);
    onDone?.();
  };

  return (
    <div className="space-y-8">
      <FilterGroup title="Category">
        <ul className="space-y-0.5">
          <li>
            <OptionButton active={!params.category} onClick={() => apply({ category: undefined })}>
              All furniture
            </OptionButton>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <OptionButton active={params.category === c.slug} count={c.count} onClick={() => apply({ category: c.slug })}>
                {c.name}
              </OptionButton>
            </li>
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Wood">
        <div className="flex flex-wrap gap-2">
          {materials.map((m) => {
            const active = params.material === m.name;
            return (
              <button
                key={m.name}
                onClick={() => apply({ material: active ? undefined : m.name })}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[13px] transition",
                  active ? "border-ink bg-ink text-cream" : "border-line bg-white text-ink-soft hover:border-ink/30",
                )}
              >
                {m.name}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Price (₹)">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            apply({ min: min || undefined, max: max || undefined });
          }}
        >
          <input
            className="input h-10"
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum price"
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
          />
          <span className="text-muted">–</span>
          <input
            className="input h-10"
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
          />
          <button className="btn btn-outline btn-sm h-10 shrink-0 px-3" aria-label="Apply price filter">
            Go
          </button>
        </form>
      </FilterGroup>

      <FilterGroup title="Availability">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-soft">
          <span
            className={cn(
              "grid size-5 place-items-center rounded-md border transition",
              params.stock ? "border-ink bg-ink text-cream" : "border-line bg-white",
            )}
          >
            {params.stock && <Check className="size-3.5" />}
          </span>
          <input
            type="checkbox"
            className="sr-only"
            checked={!!params.stock}
            onChange={(e) => apply({ stock: e.target.checked ? "1" : undefined })}
          />
          In stock only
        </label>
      </FilterGroup>
    </div>
  );
}

export function MobileFilters(props: FilterData & { activeCount: number }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button className="btn btn-outline btn-sm lg:hidden" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="size-4" /> Filters
        {props.activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-cream">{props.activeCount}</span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] animate-fade-up flex-col rounded-t-3xl bg-cream">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-serif text-xl">Filters</h2>
              <button className="icon-btn -mr-2" aria-label="Close filters" onClick={() => setOpen(false)}>
                <X className="size-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <FilterPanel {...props} onDone={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SortSelect({ params }: { params: ShopParams }) {
  const { update, pending } = useShopNavigation(params);
  return (
    <label className="flex min-w-0 items-center justify-end gap-2 text-sm text-muted">
      <span className="hidden sm:inline">Sort</span>
      <select
        className={cn("input h-10 w-full max-w-48 rounded-full py-0 pr-9 pl-4 sm:h-9 sm:w-auto sm:text-[13px]", pending && "opacity-60")}
        value={params.sort ?? "featured"}
        onChange={(e) => update({ sort: e.target.value === "featured" ? undefined : e.target.value })}
        aria-label="Sort products"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ActiveFilterChips({ params, categories }: { params: ShopParams; categories: FilterData["categories"] }) {
  const { update } = useShopNavigation(params);
  const chips: { label: string; clear: Partial<ShopParams> }[] = [];
  if (params.q) chips.push({ label: `“${params.q}”`, clear: { q: undefined } });
  if (params.category)
    chips.push({
      label: categories.find((c) => c.slug === params.category)?.name ?? params.category,
      clear: { category: undefined },
    });
  if (params.material) chips.push({ label: params.material, clear: { material: undefined } });
  if (params.min || params.max)
    chips.push({ label: `₹${params.min || "0"} – ${params.max ? `₹${params.max}` : "any"}`, clear: { min: undefined, max: undefined } });
  if (params.stock) chips.push({ label: "In stock", clear: { stock: undefined } });
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.label}
          onClick={() => update(c.clear)}
          className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[13px] text-ink-soft transition hover:bg-linen"
        >
          {c.label} <X className="size-3.5" />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          onClick={() => update({ q: undefined, category: undefined, material: undefined, min: undefined, max: undefined, stock: undefined })}
          className="text-[13px] text-muted underline underline-offset-4 hover:text-ink"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">{title}</h3>
      {children}
    </div>
  );
}

function OptionButton({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean;
  count?: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition",
        active ? "bg-ink/[0.06] font-medium text-ink" : "text-ink-soft hover:bg-ink/[0.03]",
      )}
    >
      {children}
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </button>
  );
}
