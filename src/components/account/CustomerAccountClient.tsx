"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import type { SessionUser } from "@/lib/auth";

interface UserEnquiry {
  id: number;
  type: string;
  product_slug: string | null;
  room_count: string | null;
  assistant_name_choice: string | null;
  hardware_preference: string | null;
  message: string;
  status: string;
  created_at: string;
}

export function CustomerAccountClient({
  initialUser,
  initialEnquiries,
  locale,
  dict,
}: {
  initialUser: SessionUser | null;
  initialEnquiries: UserEnquiry[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [enquiries, setEnquiries] = useState<UserEnquiry[]>(initialEnquiries);
  const [tab, setTab] = useState<"login" | "register">("login");

  const [name, setName] = useState(initialUser?.name || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [assistantName, setAssistantName] = useState(
    initialUser?.preferred_assistant_name || "VoltNest"
  );
  const [prefLocale, setPrefLocale] = useState<"en" | "hi" | "mr">(
    (initialUser?.preferred_locale as "en" | "hi" | "mr") || locale
  );

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refreshProfile = async () => {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setEnquiries(data.enquiries || []);
      setName(data.user.name);
      setAssistantName(data.user.preferred_assistant_name);
      setPrefLocale(data.user.preferred_locale);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const endpoint =
        tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email, password }
          : {
              name,
              email,
              password,
              preferred_assistant_name: assistantName,
              preferred_locale: locale,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed");
      } else {
        setPassword("");
        await refreshProfile();
      }
    } catch {
      setErrorMsg("Network error during authentication.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          preferred_locale: prefLocale,
          preferred_assistant_name: assistantName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not update preferences");
      } else {
        setUser(data.user);
        setStatusMsg("Preferences saved securely.");
      }
    } catch {
      setErrorMsg("Network error saving preferences.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setEnquiries([]);
    setStatusMsg(null);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7 sm:p-9">
        <div className="flex gap-2 border-b border-[var(--vn-border)] pb-4">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 font-spec text-xs uppercase tracking-wider transition ${
              tab === "login"
                ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                : "border border-[var(--vn-border)] bg-white"
            }`}
          >
            {dict.account.loginTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 font-spec text-xs uppercase tracking-wider transition ${
              tab === "register"
                ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                : "border border-[var(--vn-border)] bg-white"
            }`}
          >
            {dict.account.registerTab}
          </button>
        </div>

        {errorMsg ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-500/10 p-3 text-xs text-red-900">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <form onSubmit={handleAuth} className="mt-6 space-y-4">
          {tab === "register" ? (
            <div>
              <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                {dict.account.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
              />
            </div>
          ) : null}

          <div>
            <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
              {dict.account.emailLabel}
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
              {dict.account.passwordLabel}
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
            />
          </div>

          {tab === "register" ? (
            <div>
              <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                {dict.account.assistantNameLabel}
              </label>
              <input
                type="text"
                value={assistantName}
                onChange={(e) => setAssistantName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--vn-charcoal)] px-6 py-3 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)] disabled:opacity-50"
          >
            {tab === "login" ? dict.account.signInBtn : dict.account.registerBtn}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-6 text-[var(--vn-warm-white)]">
        <div>
          <span className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
            {dict.account.dashboardTitle} · {user.role.toUpperCase()}
          </span>
          <h2 className="font-editorial mt-1 text-3xl font-medium">
            {user.name}
          </h2>
          <p className="font-spec text-xs text-white/65">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {user.role === "admin" ? (
            <Link
              href={`/${locale}/admin`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-lavender)] px-5 py-2.5 font-spec text-xs font-semibold uppercase tracking-wider text-[var(--vn-obsidian)]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{dict.nav.admin}</span>
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-spec text-xs uppercase tracking-wider hover:border-[var(--vn-lavender)]"
          >
            <LogOut className="h-4 w-4" />
            <span>{dict.account.signOutBtn}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Preferences */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 lg:col-span-5"
        >
          <h3 className="font-editorial text-2xl font-medium">
            {dict.account.profileTitle}
          </h3>

          {statusMsg ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          ) : null}
          {errorMsg ? (
            <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-900">
              {errorMsg}
            </div>
          ) : null}

          <div className="mt-5 space-y-4">
            <div>
              <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                {dict.account.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                {dict.account.assistantNameLabel}
              </label>
              <input
                type="text"
                required
                value={assistantName}
                onChange={(e) => setAssistantName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-spec text-xs uppercase tracking-wider text-[var(--vn-muted)]">
                {dict.nav.languageLabel}
              </label>
              <select
                value={prefLocale}
                onChange={(e) =>
                  setPrefLocale(e.target.value as "en" | "hi" | "mr")
                }
                className="mt-1 w-full rounded-xl border border-[var(--vn-border)] bg-white px-4 py-2.5 text-sm"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[var(--vn-charcoal)] px-6 py-2.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
            >
              {dict.account.saveProfileBtn}
            </button>
          </div>
        </form>

        {/* Enquiries */}
        <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-2xl font-medium">
              {dict.account.savedEnquiriesTitle}
            </h3>
            <Link
              href={`/${locale}/contact?type=quotation`}
              className="font-spec text-xs uppercase tracking-wider text-[var(--vn-lavender-deep)] hover:underline"
            >
              + New Request
            </Link>
          </div>

          {enquiries.length === 0 ? (
            <p className="mt-5 text-sm text-[var(--vn-muted)]">
              No enquiries or quotation requests associated with your email yet.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-[var(--vn-border)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-spec text-xs uppercase tracking-wider text-[var(--vn-lavender-deep)]">
                      VN-{String(enq.id).padStart(5, "0")} · {enq.type}
                    </span>
                    <span className="rounded-full bg-[var(--vn-lavender-pale)] px-2.5 py-0.5 font-spec text-[11px] uppercase">
                      {enq.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm">{enq.message}</p>
                  <div className="mt-2 font-spec text-[11px] text-[var(--vn-muted)]">
                    {enq.product_slug || "General"} ·{" "}
                    {enq.hardware_preference || "Unspecified silicon"} ·{" "}
                    {enq.created_at}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
