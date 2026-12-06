import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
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
    path: "/about",
    title: dict.about.title,
    description: dict.about.subtitle,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="max-w-4xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.about.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.about.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--vn-muted)]">
          {dict.about.subtitle}
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-8">
          <span className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender-deep)]">
            01 / MISSION
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-medium">
            {dict.about.missionTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--vn-muted)]">
            {dict.about.missionBody}
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-8 text-[var(--vn-warm-white)]">
          <span className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
            02 / VISION
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-medium">
            {dict.about.visionTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--vn-warm-white)]/80">
            {dict.about.visionBody}
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-bone)]/60 p-8">
        <div>
          <p className="font-spec text-xs uppercase tracking-widest text-[var(--vn-muted)]">
            {dict.brand.foundation}
          </p>
          <p className="mt-1 font-editorial text-2xl font-medium">
            Equal co-founding leadership by Shreyash Patil, Aditya Shinde, and Prajwal Marathe.
          </p>
        </div>
        <Link
          href={`/${loc}/team`}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-6 py-3 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
        >
          <span>{dict.about.teamLink}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
