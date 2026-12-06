import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalizedMetadata } from "@/lib/seo";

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
    path: "/vision",
    title: dict.vision.title,
    description: dict.vision.subtitle,
  });
}

export default async function VisionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  return (
    <section className="vn-grid-bg-dark bg-[#141416] px-5 py-20 text-[var(--vn-warm-white)] sm:px-10 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <p className="font-spec text-xs uppercase tracking-[0.26em] text-[var(--vn-lavender)]">
          {dict.vision.eyebrow}
        </p>
        <h1 className="font-editorial mt-4 text-5xl font-medium sm:text-7xl">
          {dict.vision.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[var(--vn-warm-white)]/75">
          {dict.vision.subtitle}
        </p>

        <div className="mt-14 space-y-6">
          {dict.vision.manifesto.map((line, i) => (
            <div
              key={i}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-9"
            >
              <span className="font-spec text-xs text-[var(--vn-lavender)]">
                0{i + 1}
              </span>
              <p className="font-editorial mt-2 text-2xl leading-snug sm:text-4xl">
                {line}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href={`/${loc}/products`}
            className="rounded-full bg-[var(--vn-lavender)] px-6 py-3 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] hover:bg-[var(--vn-warm-white)]"
          >
            {dict.hero.primaryCta}
          </Link>
          <Link
            href={`/${loc}/contact`}
            className="rounded-full border border-white/25 px-6 py-3 font-spec text-xs uppercase tracking-wider hover:border-[var(--vn-lavender)]"
          >
            {dict.nav.contact}
          </Link>
        </div>
      </div>
    </section>
  );
}
