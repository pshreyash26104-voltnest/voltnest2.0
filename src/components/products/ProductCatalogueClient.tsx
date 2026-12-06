"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import type { ProductRecord } from "@/lib/db";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";

interface ProductCatalogueClientProps {
  products: ProductRecord[];
  locale: Locale;
  dict: Dictionary;
}

export function ProductCatalogueClient({
  products,
  locale,
  dict,
}: ProductCatalogueClientProps) {
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [chipFilter, setChipFilter] = useState<string>("all");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const tierMatch = tierFilter === "all" || p.tier === tierFilter;
      const chipMatch =
        chipFilter === "all" ||
        p.mcu_family.toUpperCase().includes(chipFilter.toUpperCase());
      return tierMatch && chipMatch;
    });
  }, [products, tierFilter, chipFilter]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 4
        ? [...prev, slug]
        : prev
    );
  };

  return (
    <div>
      {/* Filter Bar */}
      <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: dict.products.filterAll },
            { id: "basic", label: dict.products.filterBasic },
            { id: "pro", label: dict.products.filterPro },
            { id: "package", label: dict.products.filterPackage },
            { id: "custom", label: dict.products.filterCustom },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setTierFilter(btn.id)}
              className={`rounded-full px-4 py-1.5 font-spec text-xs transition ${
                tierFilter === btn.id
                  ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                  : "border border-[var(--vn-border)] bg-[var(--vn-warm-white)] text-[var(--vn-charcoal)] hover:border-[var(--vn-lavender-deep)]"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["all", "ESP32", "ESP8266"].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setChipFilter(chip)}
              className={`rounded-full px-3.5 py-1.5 font-spec text-xs transition ${
                chipFilter === chip
                  ? "bg-[var(--vn-lavender)] font-semibold text-[var(--vn-obsidian)]"
                  : "border border-[var(--vn-border)] bg-white text-[var(--vn-muted)] hover:text-[var(--vn-charcoal)]"
              }`}
            >
              {chip === "all" ? dict.products.chipsetAll : chip}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        {filtered.map((product) => {
          const inCompare = compareSlugs.includes(product.slug);
          return (
            <article
              key={product.slug}
              className="vn-card flex flex-col justify-between rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--vn-lavender-pale)] px-3 py-1 font-spec text-[11px] uppercase tracking-wider text-[var(--vn-charcoal)]">
                    {product.tier}
                  </span>
                  <span className="font-spec text-xs text-[var(--vn-muted)]">
                    {product.mcu_family}
                  </span>
                </div>

                {/* Concept / Photo Preview Box */}
                <div className="mt-5 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-[var(--vn-border)] bg-[#161618] p-4 text-center">
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div>
                      <div className="font-spec text-[11px] uppercase tracking-[0.2em] text-[var(--vn-lavender)]">
                        Interactive 3D Concept Ready
                      </div>
                      <p className="mt-2 font-editorial text-2xl text-[var(--vn-warm-white)]">
                        {product.name}
                      </p>
                      <p className="mt-1 font-spec text-[10px] text-[var(--vn-warm-white)]/55">
                        Open details to rotate &amp; explode 3D hardware layers
                      </p>
                    </div>
                  )}
                </div>

                <h2 className="font-editorial mt-5 text-3xl font-semibold">
                  {product.name}
                </h2>
                <p className="mt-1 font-spec text-xs text-[var(--vn-lavender-deep)]">
                  {product.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--vn-muted)]">
                  {product.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[var(--vn-border)] pt-4 text-xs text-[var(--vn-charcoal)]">
                  {product.features.slice(0, 3).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--vn-lavender-deep)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--vn-border)] pt-5">
                <Link
                  href={`/${locale}/products/${product.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)]"
                >
                  <span>{dict.products.exploreDetails}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => toggleCompare(product.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-spec text-xs transition ${
                    inCompare
                      ? "border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)] text-[var(--vn-charcoal)]"
                      : "border-[var(--vn-border)] bg-white text-[var(--vn-charcoal)] hover:border-[var(--vn-charcoal)]"
                  }`}
                >
                  {inCompare ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {inCompare
                      ? dict.products.selectedCompare
                      : dict.products.addToCompare}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Floating Compare Bar */}
      {compareSlugs.length > 0 ? (
        <div className="sticky bottom-6 z-30 mx-auto mt-8 flex max-w-xl items-center justify-between gap-4 rounded-full border border-[var(--vn-lavender)] bg-[#161618] px-6 py-3 text-[var(--vn-warm-white)] shadow-2xl">
          <span className="font-spec text-xs">
            {compareSlugs.length} selected for comparison
          </span>
          <Link
            href={`/${locale}/compare?items=${encodeURIComponent(compareSlugs.join(","))}`}
            className="rounded-full bg-[var(--vn-lavender)] px-4 py-1.5 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] hover:bg-[var(--vn-warm-white)]"
          >
            {dict.home.compareProducts} →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
