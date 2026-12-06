import type { Metadata } from "next";
import { LOCALE_META, SUPPORTED_LOCALES, type Locale } from "@/i18n/config";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export function buildLocalizedMetadata(params: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = params.path.startsWith("/")
    ? params.path
    : `/${params.path}`;
  const cleanSuffix = normalizedPath === "/" ? "" : normalizedPath;
  const canonicalUrl = `${siteUrl}/${params.locale}${cleanSuffix}`;

  const languages: Record<string, string> = {};
  for (const loc of SUPPORTED_LOCALES) {
    languages[loc] = `${siteUrl}/${loc}${cleanSuffix}`;
  }
  languages["x-default"] = `${siteUrl}/en${cleanSuffix}`;

  return {
    title: `${params.title} | VoltNest — Beyond Ordinary Living.`,
    description: params.description,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title: `${params.title} | VoltNest`,
      description: params.description,
      url: canonicalUrl,
      siteName: "VoltNest",
      locale: LOCALE_META[params.locale].ogLocale,
      type: "website",
    },
    robots: params.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
