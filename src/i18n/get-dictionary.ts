import { DEFAULT_LOCALE, type Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { hi } from "./dictionaries/hi";
import { mr } from "./dictionaries/mr";

const dictionaries: Record<Locale, Dictionary> = {
  en,
  hi,
  mr,
};

export function getDictionary(locale: Locale | string): Dictionary {
  if (locale in dictionaries) {
    return dictionaries[locale as Locale];
  }
  return dictionaries[DEFAULT_LOCALE];
}

export type { Dictionary };
