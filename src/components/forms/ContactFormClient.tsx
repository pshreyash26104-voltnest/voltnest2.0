"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import type { ProductRecord } from "@/lib/db";

interface ContactFormClientProps {
  locale: Locale;
  dict: Dictionary;
  products: ProductRecord[];
  defaults: {
    type?: string;
    product?: string;
    rooms?: string;
    assistant?: string;
    hardware?: string;
  };
}

export function ContactFormClient({
  locale,
  dict,
  products,
  defaults,
}: ContactFormClientProps) {
  const initialType =
    defaults.type === "quotation" || defaults.type === "support"
      ? defaults.type
      : "enquiry";

  const [type, setType] = useState<"enquiry" | "quotation" | "support">(
    initialType
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [productSlug, setProductSlug] = useState(
    defaults.product || products[0]?.slug || ""
  );
  const [roomCount, setRoomCount] = useState(defaults.rooms || "2-3 rooms");
  const [assistantChoice, setAssistantChoice] = useState(
    defaults.assistant || ""
  );
  const [hardwarePref, setHardwarePref] = useState(
    defaults.hardware || "ESP32"
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setReferenceCode(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name,
          email,
          phone: phone || null,
          locale,
          product_slug: productSlug || null,
          room_count: roomCount || null,
          assistant_name_choice: assistantChoice || null,
          hardware_preference: hardwarePref || null,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
      } else {
        setReferenceCode(data.referenceCode);
        setMessage("");
      }
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 sm:p-9"
    >
      <h2 className="font-editorial text-3xl font-medium">
        {dict.contact.formTitle}
      </h2>

      {/* Request Type Selector */}
      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            { id: "enquiry", label: dict.contact.typeEnquiry },
            { id: "quotation", label: dict.contact.typeQuotation },
            { id: "support", label: dict.contact.typeSupport },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setType(tab.id)}
            className={`rounded-full px-4 py-2 font-spec text-xs transition ${
              type === tab.id
                ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                : "border border-[var(--vn-border)] bg-white text-[var(--vn-charcoal)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {referenceCode ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-medium">
              {dict.contact.successMessage}{" "}
              <span className="font-spec font-semibold">{referenceCode}</span>
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-400/50 bg-red-500/10 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          <p>{error}</p>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.nameLabel} *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.emailLabel} *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.phoneLabel}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.productLabel}
          </label>
          <select
            value={productSlug}
            onChange={(e) => setProductSlug(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          >
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.roomsLabel}
          </label>
          <input
            type="text"
            value={roomCount}
            onChange={(e) => setRoomCount(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
            {dict.contact.hardwareLabel}
          </label>
          <select
            value={hardwarePref}
            onChange={(e) => setHardwarePref(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
          >
            <option value="ESP32">ESP32</option>
            <option value="ESP8266">ESP8266</option>
            <option value="Recommend for me">Recommend for me</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
          {dict.contact.assistantLabel}
        </label>
        <input
          type="text"
          value={assistantChoice}
          onChange={(e) => setAssistantChoice(e.target.value)}
          placeholder="e.g., Aria, Nova, Kavi..."
          className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
        />
      </div>

      <div className="mt-4">
        <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
          {dict.contact.messageLabel} *
        </label>
        <textarea
          required
          rows={4}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 rounded-full bg-[var(--vn-charcoal)] px-7 py-3.5 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)] disabled:opacity-50"
      >
        {submitting ? dict.contact.submittingLabel : dict.contact.submitLabel}
      </button>
    </form>
  );
}
