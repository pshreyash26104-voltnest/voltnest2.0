"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Compass, Sparkles, SlidersHorizontal, ArrowRight, CheckCircle2 } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";

interface GetStartedModalProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}

export function GetStartedModal({
  open,
  onClose,
  locale,
  dict,
}: GetStartedModalProps) {
  const [mode, setMode] = useState<"hub" | "matcher">("hub");
  const [step, setStep] = useState(0);
  const [rooms, setRooms] = useState("1-2 rooms");
  const [silicon, setSilicon] = useState("ESP32");
  const [goal, setGoal] = useState("Voice + Lights & Fans");
  const [tierPref, setTierPref] = useState("Modular expandability");

  if (!open) return null;

  const computeMatch = () => {
    if (tierPref === "Compact single-room" && silicon === "ESP8266") {
      return {
        slug: "voltnest-compact-basic",
        name: "VoltNest Compact Basic (ESP8266 / ESP32)",
        reason:
          "Ideal for streamlined room light and fan control in a compact enclosure with local-first operation.",
      };
    }
    if (rooms === "4+ rooms / Whole home") {
      return {
        slug: "voltnest-custom-upgrade",
        name: "VoltNest Custom Upgrade Suite (ESP32)",
        reason:
          "Recommended for multi-zone whole-home room lighting, fan control, and custom AI assistant configuration.",
      };
    }
    if (tierPref === "Modular expandability" || silicon === "ESP32") {
      return {
        slug: "voltnest-modular-pro",
        name: "VoltNest Modular Pro (ESP32)",
        reason:
          "Built around ESP32 compute headroom with modular expansion for lights, fans, and future custom upgrades.",
      };
    }
    return {
      slug: "voltnest-standard-package",
      name: "VoltNest Standard Home Package",
      reason:
        "Balanced turnkey starter path combining room light & fan control with custom AI assistant naming.",
    };
  };

  const match = computeMatch();

  const resetAndClose = () => {
    setMode("hub");
    setStep(0);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.guided.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-warm-white)] p-6 text-[var(--vn-charcoal)] shadow-2xl sm:p-10">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--vn-border)] pb-5">
          <div>
            <p className="font-spec text-xs uppercase tracking-[0.2em] text-[var(--vn-lavender-deep)]">
              VOLT NEST — BEYOND ORDINARY LIVING.
            </p>
            <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-semibold">
              {mode === "hub" ? dict.guided.title : dict.guided.pathCTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--vn-muted)]">
              {dict.guided.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={dict.nav.closeLabel}
            className="rounded-full border border-[var(--vn-border)] p-2 transition hover:border-[var(--vn-charcoal)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "hub" ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Path A */}
            <div className="vn-card flex flex-col justify-between rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6">
              <div>
                <div className="mb-4 inline-flex rounded-xl bg-[var(--vn-charcoal)] p-2.5 text-[var(--vn-lavender)]">
                  <Compass className="h-5 w-5" />
                </div>
                <h3 className="font-editorial text-2xl font-semibold">
                  {dict.guided.pathATitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--vn-muted)]">
                  {dict.guided.pathADesc}
                </p>
              </div>
              <Link
                href={`/${locale}/products`}
                onClick={resetAndClose}
                className="mt-6 inline-flex items-center justify-between rounded-full bg-[var(--vn-charcoal)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)]"
              >
                <span>{dict.guided.pathAAction}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Path B */}
            <div className="vn-card flex flex-col justify-between rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6">
              <div>
                <div className="mb-4 inline-flex rounded-xl bg-[var(--vn-lavender)] p-2.5 text-[var(--vn-obsidian)]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="font-editorial text-2xl font-semibold">
                  {dict.guided.pathBTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--vn-muted)]">
                  {dict.guided.pathBDesc}
                </p>
              </div>
              <Link
                href={`/${locale}/how-it-works`}
                onClick={resetAndClose}
                className="mt-6 inline-flex items-center justify-between rounded-full border border-[var(--vn-charcoal)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
              >
                <span>{dict.guided.pathBAction}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Path C */}
            <div className="vn-card flex flex-col justify-between rounded-2xl border border-[var(--vn-lavender-deep)]/40 bg-[#1C1C1F] p-6 text-[var(--vn-warm-white)]">
              <div>
                <div className="mb-4 inline-flex rounded-xl bg-[var(--vn-lavender)] p-2.5 text-[var(--vn-obsidian)]">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <h3 className="font-editorial text-2xl font-semibold">
                  {dict.guided.pathCTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--vn-warm-white)]/75">
                  {dict.guided.pathCDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("matcher");
                  setStep(0);
                }}
                className="mt-6 inline-flex items-center justify-between rounded-full bg-[var(--vn-lavender)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-warm-white)]"
              >
                <span>{dict.guided.pathCAction}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8">
            {step < 4 ? (
              <div className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6">
                <div className="mb-4 flex items-center justify-between font-spec text-xs uppercase tracking-widest text-[var(--vn-muted)]">
                  <span>Question {step + 1} of 4</span>
                  <button
                    type="button"
                    onClick={() => setMode("hub")}
                    className="underline hover:text-[var(--vn-charcoal)]"
                  >
                    {dict.guided.back}
                  </button>
                </div>

                {step === 0 && (
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {dict.guided.stepRoomLabel}
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {["1-2 rooms", "2-3 rooms", "4+ rooms / Whole home"].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setRooms(opt)}
                          className={`rounded-xl border p-4 text-left text-sm font-medium transition ${
                            rooms === opt
                              ? "border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)]"
                              : "border-[var(--vn-border)] bg-white hover:border-[var(--vn-charcoal)]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {dict.guided.stepHardwareLabel}
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {["ESP32", "ESP8266", "Recommend for me"].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSilicon(opt)}
                          className={`rounded-xl border p-4 text-left text-sm font-medium transition ${
                            silicon === opt
                              ? "border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)]"
                              : "border-[var(--vn-border)] bg-white hover:border-[var(--vn-charcoal)]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {dict.guided.stepControlLabel}
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        "Voice + Lights & Fans",
                        "Local-First Privacy Control",
                        "Custom AI Assistant Identity",
                        "Turnkey Starter Package",
                      ].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGoal(opt)}
                          className={`rounded-xl border p-4 text-left text-sm font-medium transition ${
                            goal === opt
                              ? "border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)]"
                              : "border-[var(--vn-border)] bg-white hover:border-[var(--vn-charcoal)]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {dict.guided.stepTierLabel}
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {["Compact single-room", "Modular expandability"].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setTierPref(opt)}
                          className={`rounded-xl border p-4 text-left text-sm font-medium transition ${
                            tierPref === opt
                              ? "border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)]"
                              : "border-[var(--vn-border)] bg-white hover:border-[var(--vn-charcoal)]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex justify-between">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="rounded-full border border-[var(--vn-border)] px-5 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
                  >
                    {dict.guided.back}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="rounded-full bg-[var(--vn-charcoal)] px-6 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
                  >
                    {dict.guided.next}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--vn-lavender-deep)]/40 bg-[#17171A] p-6 text-[var(--vn-warm-white)]">
                <div className="inline-flex items-center gap-2 font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
                  <CheckCircle2 className="h-4 w-4" />
                  {dict.guided.recommendationTitle}
                </div>
                <h3 className="font-editorial mt-2 text-3xl font-semibold">
                  {match.name}
                </h3>
                <p className="mt-2 text-sm text-[var(--vn-warm-white)]/80">
                  {match.reason}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 font-spec text-xs text-[var(--vn-warm-white)]/70">
                  <span className="rounded-full border border-white/15 px-3 py-1">
                    Rooms: {rooms}
                  </span>
                  <span className="rounded-full border border-white/15 px-3 py-1">
                    Silicon: {silicon}
                  </span>
                  <span className="rounded-full border border-white/15 px-3 py-1">
                    Focus: {goal}
                  </span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/${locale}/contact?type=quotation&product=${encodeURIComponent(match.slug)}&rooms=${encodeURIComponent(rooms)}&hardware=${encodeURIComponent(silicon)}`}
                    onClick={resetAndClose}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-lavender)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-warm-white)]"
                  >
                    <span>{dict.guided.finishEnquiry}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/${locale}/products/${match.slug}`}
                    onClick={resetAndClose}
                    className="rounded-full border border-white/25 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--vn-warm-white)] hover:border-[var(--vn-lavender)]"
                  >
                    {dict.products.exploreDetails}
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
