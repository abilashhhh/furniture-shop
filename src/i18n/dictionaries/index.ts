import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { hi } from "./hi";
import { ml } from "./ml";
import { ta } from "./ta";

export const dictionaries: Record<Locale, Dictionary> = { en, ml, ta, hi };
export type { Dictionary };
