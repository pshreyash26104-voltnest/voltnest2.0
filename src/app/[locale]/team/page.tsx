import React from "react";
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
    path: "/team",
    title: dict.team.title,
    description: dict.team.subtitle,
  });
}

const CO_FOUNDERS = [
  { name: "Shreyash Patil", index: "01" },
  { name: "Aditya Shinde", index: "02" },
  { name: "Prajwal Marathe", index: "03" },
] as const;

export default async function TeamPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.team.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.team.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
          {dict.team.subtitle}
        </p>
        <p className="mt-3 rounded-xl border border-[var(--vn-border)] bg-[var(--vn-cream)] px-4 py-3 font-spec text-xs text-[var(--vn-muted)]">
          {dict.team.equalNote}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {CO_FOUNDERS.map((founder) => (
          <article
            key={founder.name}
            className="vn-card flex flex-col justify-between rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-8"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-spec text-xs text-[var(--vn-lavender-deep)]">
                  {founder.index} / EQUAL CO-FOUNDER
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--vn-lavender)]" />
              </div>

              <div className="mt-6 flex h-44 items-center justify-center rounded-2xl border border-dashed border-[var(--vn-border)] bg-[var(--vn-warm-white)] p-4 text-center">
                <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--vn-muted)]">
                  [Portrait Placeholder]
                </span>
              </div>

              <h2 className="font-editorial mt-6 text-3xl font-semibold">
                {founder.name}
              </h2>
              <p className="mt-1 font-spec text-xs uppercase tracking-widest text-[var(--vn-muted)]">
                {dict.team.roleLabel}
              </p>
            </div>

            <p className="mt-4 border-t border-[var(--vn-border)] pt-4 text-xs text-[var(--vn-muted)]">
              Equal co-founder of VoltNest. Official biography details remain
              unfabricated until supplied directly.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
