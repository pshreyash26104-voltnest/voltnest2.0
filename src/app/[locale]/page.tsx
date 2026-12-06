import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShieldCheck, Cpu, Mic, Layers } from "lucide-react";
import { resolveLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getDatabase } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { CircuitHero3D } from "@/components/three/CircuitHero3D";
import {
  AssistantIdentityPlayground,
  HeroGetStartedButton,
} from "@/components/home/HomeClientBlocks";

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
    path: "/",
    title: "VoltNest — The Future Lives Differently",
    description: dict.hero.subheadline,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc: Locale = resolveLocale(locale);
  const dict = getDictionary(loc);

  const db = await getDatabase();
  const [allProducts, reviewsRes] = await Promise.all([
    db.listProducts(false),
    db.listReviews("public"),
  ]);
  const products = allProducts.slice(0, 4);
  const approvedReviews = reviewsRes.isPlaceholder
    ? []
    : reviewsRes.reviews.slice(0, 3);

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="vn-grid-bg-dark relative bg-[#151517] px-5 pb-16 pt-12 text-[var(--vn-warm-white)] sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-spec text-xs uppercase tracking-[0.26em] text-[var(--vn-lavender)]">
              {dict.hero.eyebrow}
            </p>
            <h1 className="font-editorial mt-5 text-5xl font-medium leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.25rem]">
              {dict.hero.headlineLine1}
              <br />
              <span className="text-[var(--vn-lavender)]">
                {dict.hero.headlineLine2}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--vn-warm-white)]/80 sm:text-lg">
              {dict.hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={`/${loc}/products`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-warm-white)] px-6 py-3.5 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-lavender)]"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${loc}/about`}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-warm-white)] transition hover:border-[var(--vn-lavender)] hover:text-[var(--vn-lavender)]"
              >
                {dict.hero.secondaryCta}
              </Link>
              <HeroGetStartedButton locale={loc} dict={dict} />
            </div>

            {/* Verified Capability Strip */}
            <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
              <div className="flex items-center gap-2 font-spec text-[11px] text-[var(--vn-warm-white)]/80">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--vn-lavender)]" />
                <span>{dict.hero.pillars.localFirst}</span>
              </div>
              <div className="flex items-center gap-2 font-spec text-[11px] text-[var(--vn-warm-white)]/80">
                <Mic className="h-4 w-4 shrink-0 text-[var(--vn-lavender)]" />
                <span>{dict.hero.pillars.voiceControl}</span>
              </div>
              <div className="flex items-center gap-2 font-spec text-[11px] text-[var(--vn-warm-white)]/80">
                <Cpu className="h-4 w-4 shrink-0 text-[var(--vn-copper)]" />
                <span>{dict.hero.pillars.hardware}</span>
              </div>
              <div className="flex items-center gap-2 font-spec text-[11px] text-[var(--vn-warm-white)]/80">
                <Layers className="h-4 w-4 shrink-0 text-[var(--vn-lavender)]" />
                <span>{dict.hero.pillars.customAi}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111114]/90 shadow-2xl">
              <CircuitHero3D />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01: ARCHITECTURAL THESIS */}
      <section
        data-vn-reveal
        className="vn-grid-bg border-b border-[var(--vn-border)] bg-[var(--vn-warm-white)] px-5 py-20 sm:px-10 lg:px-16 lg:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-spec text-xs uppercase tracking-[0.22em] text-[var(--vn-lavender-deep)]">
              {dict.home.philosophyEyebrow}
            </p>
            <p className="mt-3 font-spec text-xs uppercase tracking-widest text-[var(--vn-muted)]">
              {dict.brand.foundation}
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="font-editorial text-4xl font-medium leading-tight sm:text-5xl lg:text-6xl">
              {dict.home.philosophyTitle}
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--vn-muted)] sm:text-lg">
              {dict.home.philosophyBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={`/${loc}/technology`}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider transition hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
              >
                <span>{dict.nav.technology}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/${loc}/how-it-works`}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--vn-border)] bg-[var(--vn-cream)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider transition hover:border-[var(--vn-lavender-deep)]"
              >
                <span>{dict.nav.howItWorks}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02: HARDWARE LINEUP */}
      <section
        data-vn-reveal
        className="border-b border-[var(--vn-border)] bg-[var(--vn-cream)] px-5 py-20 sm:px-10 lg:px-16 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-spec text-xs uppercase tracking-[0.22em] text-[var(--vn-lavender-deep)]">
                {dict.home.hardwareEyebrow}
              </p>
              <h2 className="font-editorial mt-3 max-w-3xl text-4xl font-medium sm:text-5xl">
                {dict.home.hardwareTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-base text-[var(--vn-muted)]">
                {dict.home.hardwareBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/${loc}/compare`}
                className="rounded-full border border-[var(--vn-border)] bg-[var(--vn-warm-white)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider transition hover:border-[var(--vn-charcoal)]"
              >
                {dict.home.compareProducts}
              </Link>
              <Link
                href={`/${loc}/products`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)]"
              >
                <span>{dict.home.viewAllProducts}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {products.map((product) => (
              <Link
                key={product.slug}
                href={`/${loc}/products/${product.slug}`}
                className="vn-card group flex flex-col justify-between rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-warm-white)] p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[var(--vn-lavender-deep)]/35 bg-[var(--vn-lavender-pale)]/60 px-3 py-1 font-spec text-[11px] uppercase tracking-wider text-[var(--vn-charcoal)]">
                      {product.tier}
                    </span>
                    <span className="font-spec text-xs text-[var(--vn-muted)]">
                      {product.mcu_family}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-5 text-3xl font-semibold group-hover:text-[var(--vn-lavender-deep)]">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--vn-muted)]">
                    {product.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--vn-border)] pt-4 font-spec text-xs uppercase tracking-wider">
                  <span>{dict.products.exploreDetails}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03: CUSTOM AI IDENTITY */}
      <section
        data-vn-reveal
        className="border-b border-[var(--vn-border)] bg-[var(--vn-warm-white)] px-5 py-20 sm:px-10 lg:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-2xl">
            <p className="font-spec text-xs uppercase tracking-[0.22em] text-[var(--vn-lavender-deep)]">
              {dict.home.architecturalEyebrow}
            </p>
            <h2 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
              {dict.home.architecturalTitle}
            </h2>
            <p className="mt-3 text-base text-[var(--vn-muted)]">
              {dict.home.architecturalBody}
            </p>
          </div>

          <AssistantIdentityPlayground locale={loc} />
        </div>
      </section>

      {/* SECTION 04: TRUST, TRANSPARENCY & CO-FOUNDERS */}
      <section
        data-vn-reveal
        className="bg-[var(--vn-bone)]/55 px-5 py-20 sm:px-10 lg:px-16"
      >
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-spec text-xs uppercase tracking-[0.22em] text-[var(--vn-lavender-deep)]">
                {dict.home.trustEyebrow}
              </p>
              <h2 className="font-editorial mt-3 text-4xl font-medium">
                {dict.home.trustTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--vn-muted)]">
                {dict.home.trustBody}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/${loc}/team`}
                  className="rounded-full bg-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
                >
                  {dict.nav.team}
                </Link>
                <Link
                  href={`/${loc}/documentation`}
                  className="rounded-full border border-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
                >
                  {dict.nav.documentation}
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-warm-white)] p-7 lg:col-span-7">
              <h3 className="font-editorial text-2xl font-semibold">
                {dict.home.testimonialsTitle}
              </h3>
              {approvedReviews.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {approvedReviews.map((rev) => (
                    <blockquote
                      key={rev.id}
                      className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-4"
                    >
                      <p className="text-sm leading-relaxed">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                      <footer className="mt-3 font-spec text-xs text-[var(--vn-muted)]">
                        {rev.author_name} · {rev.location}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-dashed border-[var(--vn-lavender-deep)]/50 bg-[var(--vn-cream)] p-6">
                  <span className="inline-block rounded-full bg-[var(--vn-lavender-pale)] px-3 py-1 font-spec text-[10px] uppercase tracking-wider text-[var(--vn-charcoal)]">
                    Transparent Placeholder · Zero Fabricated Reviews
                  </span>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--vn-muted)]">
                    {dict.home.testimonialsPlaceholder}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
