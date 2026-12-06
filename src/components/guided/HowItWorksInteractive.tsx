"use client";

import React, { useState } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { GetStartedModal } from "./GetStartedModal";
import { Sparkles } from "lucide-react";

export function HowItWorksInteractive({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const steps = dict.howItWorks.steps;
  const current = steps[activeStep] || steps[0];

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {steps.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`w-full rounded-2xl border p-5 text-left transition ${
                activeStep === idx
                  ? "border-[var(--vn-lavender-deep)] bg-[#17171A] text-[var(--vn-warm-white)] shadow-lg"
                  : "border-[var(--vn-border)] bg-[var(--vn-cream)] hover:border-[var(--vn-charcoal)]"
              }`}
            >
              <div className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
                Stage {s.num}
              </div>
              <div className="font-editorial mt-1 text-2xl font-medium">
                {s.title}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-8 lg:col-span-7">
          <div>
            <span className="inline-block rounded-full bg-[var(--vn-lavender-pale)] px-3 py-1 font-spec text-xs uppercase tracking-widest text-[var(--vn-charcoal)]">
              Stage {current.num}
            </span>
            <h2 className="font-editorial mt-4 text-3xl sm:text-4xl font-medium">
              {current.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--vn-muted)]">
              {current.detail}
            </p>
          </div>

          <div className="mt-8 border-t border-[var(--vn-border)] pt-6 flex flex-wrap items-center justify-between gap-4">
            <span className="font-spec text-xs text-[var(--vn-muted)]">
              Ready to match a controller to your home?
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-5 py-3 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--vn-lavender)]" />
              <span>{dict.nav.getStarted}</span>
            </button>
          </div>
        </div>
      </div>

      <GetStartedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
