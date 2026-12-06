"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Lightbulb, Fan, Shield, Cpu } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { GetStartedModal } from "@/components/guided/GetStartedModal";

export function HeroGetStartedButton({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-lavender)] px-6 py-3.5 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-warm-white)]"
      >
        <Sparkles className="h-4 w-4" />
        {dict.hero.getStartedCta}
      </button>
      <GetStartedModal
        open={open}
        onClose={() => setOpen(false)}
        locale={locale}
        dict={dict}
      />
    </>
  );
}

export function AssistantIdentityPlayground({
  locale,
}: {
  locale: Locale;
}) {
  const [assistantName, setAssistantName] = useState("Aria");
  const [lightOn, setLightOn] = useState(true);
  const [fanSpeed, setFanSpeed] = useState<"Off" | "Low" | "Medium" | "High">("Medium");
  const cleanName = assistantName.trim() || "VoltNest";

  return (
    <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-6 text-[var(--vn-warm-white)] sm:p-10 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <span className="font-spec text-xs uppercase tracking-[0.22em] text-[var(--vn-lavender)]">
          Interactive Concept · Custom Wake Persona
        </span>
        <h3 className="font-editorial mt-3 text-3xl sm:text-4xl font-medium">
          Choose your home assistant&apos;s name.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--vn-warm-white)]/75">
          VoltNest never locks your family into a corporate brand name. Type any
          name below to preview how local-first voice commands address your room
          lights and fans.
        </p>

        <div className="mt-6">
          <label
            htmlFor="vn-custom-ai-name"
            className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)]/70"
          >
            Your Custom Assistant Name
          </label>
          <input
            id="vn-custom-ai-name"
            type="text"
            maxLength={32}
            value={assistantName}
            onChange={(e) => setAssistantName(e.target.value)}
            placeholder="e.g., Aria, Kabir, Nova, Nest..."
            className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--vn-warm-white)] focus:border-[var(--vn-lavender)] focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {["Aria", "Kavi", "Mira", "Orion"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAssistantName(preset)}
                className="rounded-full border border-white/15 px-3 py-1 font-spec text-xs text-[var(--vn-warm-white)]/80 hover:border-[var(--vn-lavender)]"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1F1F24] p-6 lg:col-span-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-spec text-xs uppercase tracking-wider text-[var(--vn-lavender)]">
              Local Mesh Simulation
            </span>
            <span className="inline-flex items-center gap-1.5 font-spec text-[11px] text-emerald-300">
              <Shield className="h-3.5 w-3.5" /> Local-First Boundary
            </span>
          </div>

          <div className="rounded-xl bg-black/35 p-4 font-spec text-xs leading-relaxed">
            <div className="text-[var(--vn-warm-white)]/60">Voice Prompt:</div>
            <div className="mt-1 text-sm text-[var(--vn-warm-white)]">
              &ldquo;Hey <span className="text-[var(--vn-lavender)]">{cleanName}</span>,{" "}
              {lightOn ? "keep living room lights on" : "switch off living room lights"} and set fan to{" "}
              <span className="text-[var(--vn-copper)]">{fanSpeed}</span>.&rdquo;
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLightOn((v) => !v)}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                lightOn
                  ? "border-[var(--vn-lavender)] bg-[var(--vn-lavender)]/15"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <div>
                <div className="font-spec text-[11px] uppercase text-[var(--vn-warm-white)]/65">
                  Room Lights
                </div>
                <div className="mt-1 text-sm font-semibold">
                  {lightOn ? "Active" : "Standby"}
                </div>
              </div>
              <Lightbulb
                className={`h-5 w-5 ${
                  lightOn ? "text-[var(--vn-lavender)]" : "text-white/40"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                const order: Array<"Off" | "Low" | "Medium" | "High"> = [
                  "Off",
                  "Low",
                  "Medium",
                  "High",
                ];
                setFanSpeed(order[(order.indexOf(fanSpeed) + 1) % order.length]);
              }}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-[var(--vn-copper)]"
            >
              <div>
                <div className="font-spec text-[11px] uppercase text-[var(--vn-warm-white)]/65">
                  Ceiling Fan
                </div>
                <div className="mt-1 text-sm font-semibold">{fanSpeed}</div>
              </div>
              <Fan className="h-5 w-5 text-[var(--vn-copper)]" />
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="inline-flex items-center gap-1.5 font-spec text-[11px] text-[var(--vn-warm-white)]/60">
            <Cpu className="h-3.5 w-3.5 text-[var(--vn-lavender)]" />
            ESP32 / ESP8266 Target
          </span>
          <Link
            href={`/${locale}/contact?type=quotation&assistant=${encodeURIComponent(cleanName)}`}
            className="font-spec text-xs uppercase tracking-wider text-[var(--vn-lavender)] hover:underline"
          >
            Reserve &ldquo;{cleanName}&rdquo; in Quote →
          </Link>
        </div>
      </div>
    </div>
  );
}
