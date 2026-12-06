import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert, Lock, ArrowRight } from "lucide-react";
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
    path: "/support",
    title: dict.support.title,
    description: dict.support.subtitle,
  });
}

const FAQS = [
  {
    q: "What devices do VoltNest controllers automate?",
    a: "VoltNest is engineered around smart, voice-controlled operation of room lights and fans, supporting both Compact Basic and Modular Pro setups.",
  },
  {
    q: "What is the difference between ESP8266 and ESP32 options?",
    a: "ESP8266 provides an efficient option for streamlined Compact Basic room nodes, while ESP32 provides higher compute headroom for Modular Pro multi-zone automation and Custom Upgrades.",
  },
  {
    q: "Can I choose the name of my AI assistant?",
    a: "Yes. Customer-selectable AI assistant naming is a core VoltNest capability. You can specify your preferred name during quotation or update it in your Customer Account.",
  },
  {
    q: "How does local-first control protect privacy?",
    a: "Commands for your room lights and fans are architected to operate within your local home network boundary rather than relying solely on external cloud servers.",
  },
  {
    q: "Can I purchase directly online?",
    a: "No online payment checkout is enabled. All Standard Packages and Custom Upgrades are scoped cleanly through Quotation Requests and Enquiries.",
  },
];

export default async function SupportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.support.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.support.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
          {dict.support.subtitle}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* FAQs */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-editorial text-3xl font-medium">
            {dict.support.faqTitle}
          </h2>
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
            >
              <summary className="cursor-pointer list-none font-medium text-[var(--vn-charcoal)]">
                {item.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[var(--vn-muted)]">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        {/* Transparency & Warranty Placeholders */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-7 text-[var(--vn-warm-white)]">
            <div className="flex items-center gap-2 font-spec text-xs uppercase tracking-wider text-[var(--vn-lavender)]">
              <Lock className="h-4 w-4" />
              <span>{dict.support.trustTitle}</span>
            </div>

            <div className="mt-5 space-y-4 text-sm text-[var(--vn-warm-white)]/80">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="font-spec text-xs uppercase text-[var(--vn-lavender)]">
                  Privacy Commitment
                </div>
                <p className="mt-1">
                  Local-first architecture keeps everyday room automation inside
                  your household boundary. Enquiry data is protected and never
                  sold.
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-amber-400/40 bg-amber-500/10 p-4">
                <div className="flex items-center gap-1.5 font-spec text-xs uppercase text-amber-300">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Warranty &amp; Certifications [Placeholder]</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--vn-warm-white)]/75">
                  Official hardware warranty durations, safety compliance marks,
                  and certified electrical ratings are intentionally withheld
                  until finalized hardware testing is completed.
                </p>
              </div>
            </div>

            <Link
              href={`/${loc}/contact?type=support`}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--vn-lavender)] px-5 py-3 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] hover:bg-[var(--vn-warm-white)]"
            >
              <span>{dict.support.contactSupportCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
