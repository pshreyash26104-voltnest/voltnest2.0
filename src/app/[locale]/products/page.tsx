import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getDatabase } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { ProductCatalogueClient } from "@/components/products/ProductCatalogueClient";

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
    path: "/products",
    title: dict.products.title,
    description: dict.products.subtitle,
  });
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  const db = await getDatabase();
  const products = await db.listProducts(false);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-12 max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.products.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.products.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)] sm:text-lg">
          {dict.products.subtitle}
        </p>
      </div>

      <ProductCatalogueClient products={products} locale={loc} dict={dict} />
    </section>
  );
}
