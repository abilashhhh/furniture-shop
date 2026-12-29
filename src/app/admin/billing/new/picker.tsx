"use client";

import { useId, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { id: number; label: string; detail: string; disabled?: boolean };

/** A search box with a list of matches. Works with the arrow keys and Enter. */
export function Picker({ label, placeholder, options, onPick }: { label: string; placeholder: string; options: Option[]; onPick: (id: number) => void }) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = options.filter((o) => terms.every((t) => `${o.label} ${o.detail}`.toLowerCase().includes(t))).slice(0, 8);

  function pick(option?: Option) {
    if (!option || option.disabled) return;
    onPick(option.id);
    setQuery("");
    setActive(0);
    setOpen(false);
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        className="input pl-9"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && matches[active] ? `${listId}-${matches[active].id}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.max(0, Math.min(matches.length - 1, a + (e.key === "ArrowDown" ? 1 : -1))));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (open) pick(matches[active]);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl shadow-ink/10">
          {matches.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">No matches</li>}
          {matches.map((o, i) => (
            <li
              key={o.id}
              id={`${listId}-${o.id}`}
              role="option"
              aria-selected={i === active}
              aria-disabled={o.disabled}
              // Keep focus in the search box so the list doesn't close before the click lands
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              className={cn("rounded-lg px-3 py-2 text-sm", i === active && "bg-cream", o.disabled ? "opacity-50" : "cursor-pointer hover:bg-cream")}
            >
              <span className="block font-medium">{o.label}</span>
              <span className="block text-xs text-muted">{o.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
