import React from "react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { VoltNestLogo } from "@/components/brand/VoltNestLogo";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="border-t border-[var(--vn-border)] bg-[#141416] px-5 py-16 text-[var(--vn-warm-white)] sm:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <VoltNestLogo variant="light" showTagline size="lg" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--vn-warm-white)]/70">
              {dict.brand.foundation} — Voice-controlled room lights and fans,
              ESP32 &amp; ESP8266 hardware options, customer-selectable AI
              assistant names, and local-first privacy.
            </p>
            <p className="mt-4 font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
              {dict.footer.privacyCommitment}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="font-spec text-xs uppercase tracking-[0.2em] text-[var(--vn-lavender)]">
                {dict.footer.exploreHeading}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--vn-warm-white)]/75">
                <li>
                  <Link href={`/${locale}/products`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.products}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/compare`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.comparison}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/technology`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.technology}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/how-it-works`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.howItWorks}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-spec text-xs uppercase tracking-[0.2em] text-[var(--vn-lavender)]">
                {dict.footer.companyHeading}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--vn-warm-white)]/75">
                <li>
                  <Link href={`/${locale}/about`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.about}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/team`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.team}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/vision`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.vision}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/contact`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.contact}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-spec text-xs uppercase tracking-[0.2em] text-[var(--vn-lavender)]">
                {dict.footer.resourcesHeading}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--vn-warm-white)]/75">
                <li>
                  <Link href={`/${locale}/documentation`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.documentation}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/support`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.support}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/account`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.account}
                  </Link>
                </li>
                <li>
                  <Link href={`/${locale}/admin`} className="hover:text-[var(--vn-lavender)]">
                    {dict.nav.admin}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 font-spec text-xs text-[var(--vn-warm-white)]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {dict.footer.rights}</p>
          <p>Co-Founders: Shreyash Patil · Aditya Shinde · Prajwal Marthe</p>
        </div>
      </div>
    </footer>
  );
}
