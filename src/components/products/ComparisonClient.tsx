"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { ProductRecord } from "@/lib/db";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";

interface ComparisonClientProps {
  products: ProductRecord[];
  initialSelected: string[];
  locale: Locale;
  dict: Dictionary;
}

export function ComparisonClient({
  products,
  initialSelected,
  locale,
  dict,
}: ComparisonClientProps) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const valid = initialSelected.filter((s) =>
      products.some((p) => p.slug === s)
    );
    return valid.length >= 2 ? valid : products.slice(0, 3).map((p) => p.slug);
  });

  const compared = useMemo(
    () => products.filter((p) => selectedSlugs.includes(p.slug)),
    [products, selectedSlugs]
  );

  const toggle = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length <= 1 ? prev : prev.filter((s) => s !== slug);
      }
      return [...prev, slug];
    });
  };

  const rows: Array<{ label: string; getValue: (p: ProductRecord) => string }> = [
    { label: dict.compare.tierLabel, getValue: (p) => p.tier.toUpperCase() },
    { label: dict.compare.mcuLabel, getValue: (p) => p.mcu_family },
    {
      label: dict.compare.formFactorLabel,
      getValue: (p) =>
        p.tier === "basic"
          ? "Compact Basic Enclosure"
          : p.tier === "pro"
          ? "Modular Pro Expandable"
          : p.tier === "package"
          ? "Standard Package Bundle"
          : "Custom Modular Expansion",
    },
    {
      label: dict.compare.roomLoadsLabel,
      getValue: () => "Room Lights & Ceiling/Room Fans",
    },
    {
      label: dict.compare.voiceSupportLabel,
      getValue: () => "Voice-Controlled Home Automation",
    },
    {
      label: dict.compare.architectureLabel,
      getValue: () => "Local-First · Privacy-First",
    },
    {
      label: dict.compare.assistantNameLabel,
      getValue: () => "Customer-Selectable AI Name",
    },
    {
      label: dict.compare.upgradesLabel,
      getValue: (p) =>
        p.tier === "basic"
          ? "Expandable via Standard / Custom Upgrades"
          : "Modular Pro & Custom Upgrade Pathway",
    },
  ];

  return (
    <div>
      {/* Selector Pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        {products.map((p) => {
          const active = selectedSlugs.includes(p.slug);
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => toggle(p.slug)}
              className={`rounded-full px-4 py-2 font-spec text-xs transition ${
                active
                  ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                  : "border border-[var(--vn-border)] bg-[var(--vn-cream)] text-[var(--vn-muted)] hover:border-[var(--vn-charcoal)]"
              }`}
            >
              {active ? "✓ " : "+ "}
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Responsive Comparison Matrix */}
      <div className="overflow-x-auto rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)]">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr className="border-b border-[var(--vn-border)] bg-[#17171A] text-[var(--vn-warm-white)]">
              <th className="p-5 font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
                {dict.compare.attributeCol}
              </th>
              {compared.map((p) => (
                <th key={p.slug} className="p-5">
                  <div className="font-editorial text-2xl font-medium">
                    {p.name}
                  </div>
                  <Link
                    href={`/${locale}/products/${p.slug}`}
                    className="mt-1 inline-block font-spec text-[11px] uppercase tracking-wider text-[var(--vn-lavender)] hover:underline"
                  >
                    {dict.products.exploreDetails} →
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--vn-border)] text-sm">
            {rows.map((r) => (
              <tr key={r.label} className="hover:bg-[var(--vn-warm-white)]/70">
                <td className="p-5 font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                  {r.label}
                </td>
                {compared.map((p) => (
                  <td key={p.slug} className="p-5 font-medium">
                    {r.getValue(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="p-5" />
              {compared.map((p) => (
                <td key={p.slug} className="p-5">
                  <Link
                    href={`/${locale}/contact?type=quotation&product=${encodeURIComponent(p.slug)}`}
                    className="inline-block rounded-full bg-[var(--vn-charcoal)] px-4 py-2 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
                  >
                    {dict.products.requestQuote}
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
