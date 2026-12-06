export const SUPPORTED_LOCALES = ["en", "hi", "mr"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const FUTURE_LOCALES = [
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "es", name: "Spanish", nativeName: "Español" },
] as const;

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<
  Locale,
  { code: Locale; name: string; nativeName: string; htmlLang: string; ogLocale: string }
> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    htmlLang: "en",
    ogLocale: "en_IN",
  },
  hi: {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    htmlLang: "hi",
    ogLocale: "hi_IN",
  },
  mr: {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    htmlLang: "mr",
    ogLocale: "mr_IN",
  },
};

export function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value: string | undefined | null): Locale {
  if (value && isSupportedLocale(value)) {
    return value;
  }
  return DEFAULT_LOCALE;
}
