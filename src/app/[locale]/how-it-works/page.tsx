import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalizedMetadata } from "@/lib/seo";
import { HowItWorksInteractive } from "@/components/guided/HowItWorksInteractive";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);
  return buildLocalizedMetadata({
    locale: loc,
    path: "/how-it-works",
    title: dict.howItWorks.title,
    description: dict.howItWorks.subtitle,
  });
}

export default async function HowItWorksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-12 max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.howItWorks.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.howItWorks.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
          {dict.howItWorks.subtitle}
        </p>
      </div>

      <HowItWorksInteractive locale={loc} dict={dict} />
    </section>
  );
}
