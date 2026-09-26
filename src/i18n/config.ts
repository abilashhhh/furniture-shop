export const LOCALES = ["en", "ml", "ta", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "mf_lang";

export const LOCALE_META: Record<Locale, { english: string; native: string; intl: string }> = {
  en: { english: "English", native: "English", intl: "en-IN" },
  ml: { english: "Malayalam", native: "മലയാളം", intl: "ml-IN" },
  ta: { english: "Tamil", native: "தமிழ்", intl: "ta-IN" },
  hi: { english: "Hindi", native: "हिन्दी", intl: "hi-IN" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
