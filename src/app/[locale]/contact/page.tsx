import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getDatabase } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { ContactFormClient } from "@/components/forms/ContactFormClient";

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
    path: "/contact",
    title: dict.contact.title,
    description: dict.contact.subtitle,
  });
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    type?: string;
    product?: string;
    rooms?: string;
    assistant?: string;
    hardware?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);

  const db = await getDatabase();
  const products = await db.listProducts(false);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-12 max-w-3xl">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.contact.eyebrow}
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-6xl">
          {dict.contact.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
          {dict.contact.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ContactFormClient
            locale={loc}
            dict={dict}
            products={products}
            defaults={sp}
          />
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-7 text-[var(--vn-warm-white)]">
            <h2 className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
              {dict.contact.placeholderInfoTitle}
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-spec text-[11px] uppercase text-white/55">
                  Official Email
                </dt>
                <dd className="mt-1 font-spec text-xs text-[var(--vn-lavender)]">
                  [PLACEHOLDER: contact@voltnest.example]
                </dd>
              </div>
              <div>
                <dt className="font-spec text-[11px] uppercase text-white/55">
                  Business Phone
                </dt>
                <dd className="mt-1 font-spec text-xs">
                  [PLACEHOLDER: +91-00000-00000]
                </dd>
              </div>
              <div>
                <dt className="font-spec text-[11px] uppercase text-white/55">
                  Registered Studio / Address
                </dt>
                <dd className="mt-1 text-xs text-white/75">
                  [PLACEHOLDER: Pending official company registration address]
                </dd>
              </div>
              <div className="border-t border-white/10 pt-4">
                <dt className="font-spec text-[11px] uppercase text-white/55">
                  Equal Co-Founders
                </dt>
                <dd className="mt-1 text-xs text-white/85">
                  Shreyash Patil · Aditya Shinde · Prajwal Marthe
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
}
