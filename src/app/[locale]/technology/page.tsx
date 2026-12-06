import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Shield, Cpu, Wifi, Mic, ArrowRight } from "lucide-react";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalizedMetadata } from "@/lib/seo";
import { Static3DFallback } from "@/components/three/Static3DFallback";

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
    path: "/technology",
    title: dict.technology.title,
    description: dict.technology.subtitle,
  });
}

export default async function TechnologyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  const pillars = [
    {
      icon: Wifi,
      title: dict.technology.localFirstTitle,
      body: dict.technology.localFirstBody,
      tag: "01 / LOCAL BOUNDARY",
    },
    {
      icon: Shield,
      title: dict.technology.privacyTitle,
      body: dict.technology.privacyBody,
      tag: "02 / PRIVACY DESIGN",
    },
    {
      icon: Cpu,
      title: dict.technology.siliconTitle,
      body: dict.technology.siliconBody,
      tag: "03 / ESP32 & ESP8266",
    },
    {
      icon: Mic,
      title: dict.technology.voiceTitle,
      body: dict.technology.voiceBody,
      tag: "04 / VOICE & NAMING",
    },
  ];

  return (
    <div>
      <section className="vn-grid-bg-dark bg-[#151517] px-5 py-20 text-[var(--vn-warm-white)] sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender)]">
              {dict.technology.eyebrow}
            </p>
            <h1 className="font-editorial mt-4 text-4xl font-medium sm:text-6xl">
              {dict.technology.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--vn-warm-white)]/80">
              {dict.technology.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${loc}/products`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-lavender)] px-6 py-3 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] hover:bg-[var(--vn-warm-white)]"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${loc}/documentation`}
                className="rounded-full border border-white/25 px-5 py-3 font-spec text-xs uppercase tracking-wider hover:border-[var(--vn-lavender)]"
              >
                {dict.nav.documentation}
              </Link>
            </div>
          </div>
          <div className="h-[320px] lg:col-span-6">
            <Static3DFallback
              title="VoltNest Local-First Architecture"
              tier="pro"
              mcu="ESP32 / ESP8266"
              notice="Conceptual signal-flow diagram — exact certified PCB schematics are published as placeholders until final hardware release."
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.tag}
                data-vn-reveal
                className="vn-card rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender-deep)]">
                    {p.tag}
                  </span>
                  <div className="rounded-xl bg-[var(--vn-charcoal)] p-2.5 text-[var(--vn-lavender)]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h2 className="font-editorial mt-5 text-3xl font-medium">
                  {p.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--vn-muted)]">
                  {p.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
