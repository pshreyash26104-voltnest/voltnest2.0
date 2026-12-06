import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isSupportedLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { SiteShell } from "@/components/layout/SiteShell";
import { getSiteUrl } from "@/lib/seo";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VoltNest",
    slogan: "Beyond Ordinary Living.",
    url: `${siteUrl}/${typedLocale}`,
    founders: [
      { "@type": "Person", name: "Shreyash Patil" },
      { "@type": "Person", name: "Aditya Shinde" },
      { "@type": "Person", name: "Prajwal Marthe" },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteShell locale={typedLocale} dict={dict}>
        {children}
      </SiteShell>
    </>
  );
}
