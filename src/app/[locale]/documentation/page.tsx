import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getDatabase } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { DocsClient } from "@/components/docs/DocsClient";

export const dynamic = "force-dynamic";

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
    path: "/documentation",
    title: dict.docs.title,
    description: dict.docs.subtitle,
  });
}

export default async function DocumentationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  const db = await getDatabase();
  const docs = await db.listDocs(false);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-12 max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.docs.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.docs.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
          {dict.docs.subtitle}
        </p>
      </div>

      <DocsClient docs={docs} dict={dict} />
    </section>
  );
}
