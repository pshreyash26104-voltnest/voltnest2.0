import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getDatabase } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { ProductExplorer3D } from "@/components/three/ProductExplorer3D";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = resolveLocale(locale);
  const db = await getDatabase();
  const prod = await db.getProductBySlug(slug, false);
  if (!prod) {
    return buildLocalizedMetadata({
      locale: loc,
      path: `/products/${slug}`,
      title: "Product",
      description: "VoltNest Smart-Home Hardware",
    });
  }
  return buildLocalizedMetadata({
    locale: loc,
    path: `/products/${slug}`,
    title: prod.name,
    description: prod.summary,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  const db = await getDatabase();
  const product = await db.getProductBySlug(slug, false);
  if (!product) {
    notFound();
  }

  const relatedDocs = await db.listDocsForProduct(slug);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-10 lg:px-16 lg:py-16">
      <Link
        href={`/${loc}/products`}
        className="inline-flex items-center gap-2 font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)] hover:text-[var(--vn-charcoal)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{dict.nav.products}</span>
      </Link>

      {/* Top Split: Header + Interactive 3D Explorer */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--vn-lavender-pale)] px-3 py-1 font-spec text-xs uppercase tracking-wider text-[var(--vn-charcoal)]">
              {product.tier}
            </span>
            <span className="font-spec text-xs text-[var(--vn-muted)]">
              {product.mcu_family}
            </span>
          </div>

          <h1 className="font-editorial mt-4 text-4xl font-medium sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-2 font-spec text-xs text-[var(--vn-lavender-deep)]">
            {product.tagline}
          </p>
          <p className="mt-5 text-base leading-relaxed text-[var(--vn-muted)]">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${loc}/contact?type=quotation&product=${encodeURIComponent(product.slug)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-6 py-3.5 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)]"
            >
              <span>{dict.products.requestQuote}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/${loc}/compare?items=${encodeURIComponent(product.slug)}`}
              className="rounded-full border border-[var(--vn-charcoal)] px-5 py-3.5 font-spec text-xs uppercase tracking-wider transition hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
            >
              {dict.home.compareProducts}
            </Link>
          </div>

          {/* Core Features */}
          <div className="mt-10 rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6">
            <h2 className="font-spec text-xs uppercase tracking-[0.2em] text-[var(--vn-lavender-deep)]">
              {dict.products.featuresTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vn-lavender-deep)]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ProductExplorer3D
            productName={product.name}
            tier={product.tier}
            mcuFamily={product.mcu_family}
            highlights={product.highlights}
            imageUrl={product.image_url}
            modelUrl={product.model_url}
            labels={{
              conceptNotice: dict.products.conceptVisualNotice,
              rotateHint: dict.products.rotateHint,
              explodeLabel: dict.products.explodeLabel,
              assembleLabel: dict.products.assembleLabel,
              resetViewLabel: dict.products.resetViewLabel,
              staticFallbackLabel: dict.products.staticFallbackLabel,
            }}
          />
        </div>
      </div>

      {/* Specs, Compatibility & Documentation */}
      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7 lg:col-span-7">
          <h2 className="font-editorial text-3xl font-medium">
            {dict.products.specsTitle}
          </h2>
          <div className="mt-6 divide-y divide-[var(--vn-border)]">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
              >
                <span className="font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                  {spec.label}
                </span>
                <span className="flex items-center gap-2 text-sm font-medium">
                  {spec.status === "placeholder" ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : null}
                  <span>{spec.value}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7">
            <h2 className="font-editorial text-2xl font-medium">
              {dict.products.compatibilityTitle}
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--vn-muted)]">
              {product.compatibility.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--vn-charcoal)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7">
            <h2 className="font-editorial text-2xl font-medium">
              {dict.products.docsTitle}
            </h2>
            <div className="mt-4 space-y-3">
              {relatedDocs.map((doc) => (
                <div
                  key={doc.slug}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--vn-border)] bg-[var(--vn-warm-white)] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{doc.title}</div>
                    <div className="font-spec text-[11px] text-[var(--vn-muted)]">
                      {doc.category} · {doc.version}
                    </div>
                  </div>
                  <a
                    href={`/api/docs/${doc.slug}?download=1`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--vn-charcoal)] px-3 py-1.5 font-spec text-[11px] hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>.TXT</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
