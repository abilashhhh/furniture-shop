"use client";

import { createContext, useContext, useMemo } from "react";
import { LOCALE_META, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";
import { createT } from "./translate";

const I18nContext = createContext<{ locale: Locale; dict: Dictionary } | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dictionary; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  const { locale, dict } = ctx;
  return useMemo(() => ({ locale, dict, intl: LOCALE_META[locale].intl, t: createT(dict) }), [locale, dict]);
}
