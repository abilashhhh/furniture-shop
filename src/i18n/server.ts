import { cache } from "react";
import { cookies, headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_META, LOCALES, isLocale, type Locale } from "./config";
import { dictionaries } from "./dictionaries";
import { createT } from "./translate";

/** The visitor's language: their saved choice, else their browser's preference, else English. */
export const getLocale = cache(async (): Promise<Locale> => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const accept = (await headers()).get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const code = part.split(";")[0].trim().toLowerCase().split("-")[0];
    if (isLocale(code)) return code;
    if (code === "en") break;
  }
  return DEFAULT_LOCALE;
});

export const getI18n = cache(async () => {
  const locale = await getLocale();
  const dict = dictionaries[locale];
  return { locale, dict, intl: LOCALE_META[locale].intl, t: createT(dict, dictionaries.en) };
});

export { LOCALES };
