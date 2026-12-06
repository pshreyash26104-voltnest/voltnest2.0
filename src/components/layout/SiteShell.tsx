"use client";

import React, { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, Bot, User } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { VoltNestLogo } from "@/components/brand/VoltNestLogo";
import { FullscreenNav } from "./FullscreenNav";
import { GetStartedModal } from "@/components/guided/GetStartedModal";
import { VoltNestAssistantDrawer } from "@/components/assistant/VoltNestAssistantDrawer";
import { Footer } from "./Footer";
import { ScrollChoreographer } from "@/components/motion/ScrollChoreographer";

interface SiteShellProps {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}

export function SiteShell({ locale, dict, children }: SiteShellProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [guidedOpen, setGuidedOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const pathname = usePathname();

  const switchLocaleHref = (target: Locale) => {
    const parts = (pathname || `/${locale}`).split("/");
    parts[1] = target;
    return parts.join("/") || `/${target}`;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollChoreographer />

      {/* Minimal Sticky Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--vn-border)] bg-[var(--vn-warm-white)]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <Link href={`/${locale}`} aria-label="VoltNest Home">
            <VoltNestLogo variant="dark" size="sm" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Compact Language Pill */}
            <div className="hidden items-center rounded-full border border-[var(--vn-border)] bg-[var(--vn-cream)] p-0.5 md:flex">
              {SUPPORTED_LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={switchLocaleHref(loc)}
                  className={`rounded-full px-2.5 py-1 font-spec text-[11px] uppercase transition ${
                    loc === locale
                      ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                      : "text-[var(--vn-muted)] hover:text-[var(--vn-charcoal)]"
                  }`}
                >
                  {loc}
                </Link>
              ))}
            </div>

            <Link
              href={`/${locale}/account`}
              aria-label={dict.nav.account}
              className="hidden items-center gap-1.5 rounded-full border border-[var(--vn-border)] px-3 py-1.5 font-spec text-[11px] uppercase tracking-wider text-[var(--vn-charcoal)] transition hover:border-[var(--vn-lavender-deep)] sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{dict.nav.account}</span>
            </Link>

            <button
              type="button"
              onClick={() => setGuidedOpen(true)}
              className="hidden items-center gap-1.5 rounded-full bg-[var(--vn-lavender)] px-4 py-1.5 font-spec text-[11px] font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {dict.nav.getStarted}
            </button>

            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-expanded={navOpen}
              aria-label={dict.nav.menuLabel}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--vn-charcoal)] bg-[var(--vn-charcoal)] px-4 py-1.5 font-spec text-xs uppercase tracking-widest text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)] hover:border-[var(--vn-lavender-deep)]"
            >
              <span>{dict.nav.menuLabel}</span>
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <Footer locale={locale} dict={dict} />

      {/* Floating AI Assistant Trigger */}
      {!assistantOpen ? (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label={dict.nav.aiAssistant}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--vn-lavender)]/50 bg-[#17171A] px-4 py-3 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] shadow-xl transition hover:scale-[1.03] hover:border-[var(--vn-lavender)]"
        >
          <Bot className="h-4 w-4 text-[var(--vn-lavender)]" />
          <span>{dict.nav.aiAssistant}</span>
        </button>
      ) : null}

      {/* Fullscreen Animated Navigation Overlay */}
      <FullscreenNav
        open={navOpen}
        onClose={() => setNavOpen(false)}
        locale={locale}
        dict={dict}
        onOpenGetStarted={() => setGuidedOpen(true)}
      />

      {/* 3-Path Guided Experience Modal */}
      <GetStartedModal
        open={guidedOpen}
        onClose={() => setGuidedOpen(false)}
        locale={locale}
        dict={dict}
      />

      {/* Integrated VoltNest AI Assistant Drawer */}
      <VoltNestAssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
