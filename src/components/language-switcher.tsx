"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, Languages, LoaderCircle } from "lucide-react";
import { setLocale } from "@/actions/locale";
import { useI18n } from "@/i18n/client";
import { LOCALE_META, LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

function useSwitchLocale() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<Locale | null>(null);
  const change = (locale: Locale) => {
    setTarget(locale);
    startTransition(async () => {
      await setLocale(locale);
      router.refresh();
    });
  };
  return { change, pending, target };
}

/** Dropdown language picker. `compact` shows only the icon on phones. */
export function LanguageMenu({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { locale, t } = useI18n();
  const { change, pending } = useSwitchLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={cn("relative", className)} ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("common.chooseLanguage")}
        className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink-soft transition hover:bg-ink/5 hover:text-ink"
      >
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Languages className="size-4" />}
        <span className={cn(compact && "max-sm:sr-only")}>{LOCALE_META[locale].native}</span>
        <ChevronDown className={cn("size-3.5 transition", open && "rotate-180", compact && "max-sm:hidden")} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("common.language")}
          className="absolute right-0 z-50 mt-2 w-48 animate-fade-in rounded-2xl border border-line bg-white p-1.5 shadow-xl shadow-ink/5"
        >
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button
                lang={l}
                onClick={() => {
                  setOpen(false);
                  if (l !== locale) change(l);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-cream",
                  l === locale ? "font-medium text-ink" : "text-ink-soft",
                )}
              >
                <span>
                  {LOCALE_META[l].native}
                  {l !== "en" && <span className="ml-1.5 text-xs text-muted">{LOCALE_META[l].english}</span>}
                </span>
                {l === locale && <Check className="size-4 text-wood" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Four-button grid for the mobile menu and the footer. */
export function LanguageGrid({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const { locale, t } = useI18n();
  const { change, pending, target } = useSwitchLocale();

  return (
    <div className={className}>
      <p className={cn("mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase", tone === "dark" ? "text-cream/50" : "text-muted")}>
        <Languages className="size-3.5" /> {t("common.language")}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LOCALES.map((l) => {
          const active = l === locale;
          return (
            <button
              key={l}
              lang={l}
              onClick={() => !active && change(l)}
              aria-pressed={active}
              className={cn(
                "flex h-10 items-center justify-center gap-1.5 rounded-xl border text-sm transition",
                tone === "dark"
                  ? active
                    ? "border-cream bg-cream text-ink"
                    : "border-cream/15 text-cream/75 hover:border-cream/40 hover:text-cream"
                  : active
                    ? "border-ink bg-ink text-cream"
                    : "border-line bg-white text-ink-soft hover:border-ink/30",
              )}
            >
              {pending && target === l && <LoaderCircle className="size-3.5 animate-spin" />}
              {LOCALE_META[l].native}
            </button>
          );
        })}
      </div>
    </div>
  );
}
