import type { Dictionary } from "./dictionaries/en";

// "a.b.c" paths to every string in the dictionary, for type-checked keys.
type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TKey = Leaves<Dictionary>;
export type TVars = Record<string, string | number>;
export type T = (key: TKey, vars?: TVars) => string;

function lookup(dict: Dictionary, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node && typeof node === "object" && part in node) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === "string" ? node : undefined;
}

/**
 * Returns a `t(key, vars)` function. `{name}` placeholders are filled from `vars`;
 * when `vars.count` is 1 and a `key_one` string exists, it's used instead.
 */
export function createT(dict: Dictionary, fallback?: Dictionary): T {
  return (key, vars) => {
    const singular = vars?.count === 1 ? lookup(dict, `${key}_one`) : undefined;
    const template = singular ?? lookup(dict, key) ?? (fallback && lookup(fallback, key)) ?? key;
    return vars ? template.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : template;
  };
}

/** Translated name for the built-in categories; falls back to the name saved in the database. */
export function categoryName(dict: Dictionary, slug: string, fallback: string) {
  return (dict.categories.names as Record<string, string>)[slug] ?? fallback;
}

export function categoryDescription(dict: Dictionary, slug: string, fallback: string | null) {
  return (dict.categories.descriptions as Record<string, string>)[slug] ?? fallback;
}
