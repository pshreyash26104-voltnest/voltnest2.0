"use client";

import React, { useMemo, useState } from "react";
import { Download, Search, FileText } from "lucide-react";
import type { DocumentationRecord } from "@/lib/db";
import type { Dictionary } from "@/i18n/get-dictionary";

export function DocsClient({
  docs,
  dict,
}: {
  docs: DocumentationRecord[];
  dict: Dictionary;
}) {
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string>(docs[0]?.slug || "");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q)
    );
  }, [docs, query]);

  const activeDoc =
    filtered.find((d) => d.slug === selectedSlug) || filtered[0] || null;

  return (
    <div className="space-y-8">
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vn-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.docs.searchPlaceholder}
          className="w-full rounded-full border border-[var(--vn-border)] bg-[var(--vn-cream)] py-3 pl-11 pr-5 text-sm focus:border-[var(--vn-lavender-deep)] focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-8 text-sm text-[var(--vn-muted)]">
          {dict.docs.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {filtered.map((doc) => (
              <button
                key={doc.slug}
                type="button"
                onClick={() => setSelectedSlug(doc.slug)}
                className={`w-full rounded-2xl border p-5 text-left transition ${
                  activeDoc?.slug === doc.slug
                    ? "border-[var(--vn-lavender-deep)] bg-[#17171A] text-[var(--vn-warm-white)]"
                    : "border-[var(--vn-border)] bg-[var(--vn-cream)] hover:border-[var(--vn-charcoal)]"
                }`}
              >
                <div className="flex items-center justify-between font-spec text-[11px] uppercase tracking-wider">
                  <span className="text-[var(--vn-lavender-deep)]">
                    {doc.category}
                  </span>
                  <span className="opacity-70">{doc.version}</span>
                </div>
                <div className="font-editorial mt-1.5 text-2xl font-medium">
                  {doc.title}
                </div>
                <p className="mt-1.5 text-xs opacity-75">{doc.summary}</p>
              </button>
            ))}
          </div>

          {activeDoc ? (
            <article className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-7 sm:p-9 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vn-border)] pb-5">
                <div>
                  <span className="font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender-deep)]">
                    {activeDoc.category} · {dict.docs.versionLabel}{" "}
                    {activeDoc.version}
                  </span>
                  <h2 className="font-editorial mt-1 text-3xl font-medium">
                    {activeDoc.title}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/api/docs/${activeDoc.slug}?download=1`}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--vn-charcoal)] px-4 py-2 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{dict.docs.downloadSpec}</span>
                  </a>
                  {activeDoc.file_url ? (
                    <a
                      href={activeDoc.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--vn-charcoal)] px-4 py-2 font-spec text-xs uppercase tracking-wider hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Attachment</span>
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--vn-charcoal)]">
                {activeDoc.content_markdown}
              </div>
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}
