"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ArrowUpRight, Globe, User, ShieldCheck } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import { LOCALE_META, SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { VoltNestLogo } from "@/components/brand/VoltNestLogo";

interface FullscreenNavProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
  onOpenGetStarted: () => void;
}

export function FullscreenNav({
  open,
  onClose,
  locale,
  dict,
  onOpenGetStarted,
}: FullscreenNavProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const navItems = [
    { num: "01", label: dict.nav.home, href: `/${locale}` },
    { num: "02", label: dict.nav.products, href: `/${locale}/products` },
    { num: "03", label: dict.nav.comparison, href: `/${locale}/compare` },
    { num: "04", label: dict.nav.technology, href: `/${locale}/technology` },
    { num: "05", label: dict.nav.howItWorks, href: `/${locale}/how-it-works` },
    { num: "06", label: dict.nav.about, href: `/${locale}/about` },
    { num: "07", label: dict.nav.vision, href: `/${locale}/vision` },
    { num: "08", label: dict.nav.documentation, href: `/${locale}/documentation` },
    { num: "09", label: dict.nav.support, href: `/${locale}/support` },
    { num: "10", label: dict.nav.contact, href: `/${locale}/contact` },
  ];

  const switchLocaleHref = (targetLocale: Locale) => {
    const parts = (pathname || `/${locale}`).split("/");
    parts[1] = targetLocale;
    return parts.join("/") || `/${targetLocale}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VoltNest Navigation"
      className={`fixed inset-0 z-50 transition-all duration-500 ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <div className="vn-grid-bg-dark flex h-full w-full flex-col justify-between overflow-y-auto bg-[#141414]/98 px-5 py-6 text-[var(--vn-warm-white)] backdrop-blur-xl sm:px-10 lg:px-16">
        {/* Top Row */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <Link href={`/${locale}`} onClick={onClose}>
            <VoltNestLogo variant="light" showTagline />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-spec text-xs uppercase tracking-widest text-[var(--vn-warm-white)] transition hover:border-[var(--vn-lavender)] hover:text-[var(--vn-lavender)]"
          >
            <span>{dict.nav.closeLabel}</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Center Editorial Links Grid */}
        <nav className="my-8 grid grid-cols-1 gap-x-10 gap-y-3 md:grid-cols-2">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== `/${locale}` && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-baseline justify-between border-b border-white/10 py-3 transition ${
                  isActive
                    ? "border-[var(--vn-lavender)] text-[var(--vn-lavender)]"
                    : "hover:border-[var(--vn-lavender)]/60"
                }`}
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-spec text-xs text-[var(--vn-lavender)]/75">
                    {item.num}
                  </span>
                  <span className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2">
                    {item.label}
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 opacity-40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--vn-lavender)] group-hover:opacity-100" />
              </Link>
            );
          })}
        </nav>

        {/* Bottom Utility Row */}
        <div className="flex flex-col gap-5 border-t border-white/10 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/team`}
              onClick={onClose}
              className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-wider text-[var(--vn-warm-white)]/85 transition hover:border-[var(--vn-lavender)] hover:text-[var(--vn-lavender)]"
            >
              {dict.nav.team}
            </Link>
            <Link
              href={`/${locale}/account`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-wider text-[var(--vn-warm-white)]/85 transition hover:border-[var(--vn-lavender)] hover:text-[var(--vn-lavender)]"
            >
              <User className="h-3.5 w-3.5" />
              {dict.nav.account}
            </Link>
            <Link
              href={`/${locale}/admin`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-wider text-[var(--vn-warm-white)]/70 transition hover:border-[var(--vn-lavender)] hover:text-[var(--vn-lavender)]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {dict.nav.admin}
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGetStarted();
              }}
              className="rounded-full bg-[var(--vn-lavender)] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-warm-white)]"
            >
              {dict.nav.getStarted}
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)]/60">
              <Globe className="h-3.5 w-3.5" />
              {dict.nav.languageLabel}:
            </span>
            {SUPPORTED_LOCALES.map((loc) => (
              <Link
                key={loc}
                href={switchLocaleHref(loc)}
                onClick={onClose}
                className={`rounded-full px-3 py-1 font-spec text-xs transition ${
                  loc === locale
                    ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-semibold"
                    : "border border-white/15 text-[var(--vn-warm-white)]/75 hover:border-white/40"
                }`}
              >
                {LOCALE_META[loc].nativeName}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
