"use client";

import React from "react";
import Link from "next/link";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--vn-warm-white)] px-6 text-center text-[var(--vn-charcoal)]">
      <p className="font-spec text-xs uppercase tracking-[0.25em] text-[var(--vn-lavender-deep)]">
        VOLTNEST · RECOVERY
      </p>
      <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-5xl">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--vn-muted)]">
        {error?.message || "An unexpected application error occurred."}
      </p>
      <div className="mt-7 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider text-[var(--vn-warm-white)] hover:bg-[var(--vn-lavender-deep)]"
        >
          Try Again
        </button>
        <Link
          href="/en"
          className="rounded-full border border-[var(--vn-charcoal)] px-5 py-2.5 font-spec text-xs uppercase tracking-wider hover:bg-[var(--vn-charcoal)] hover:text-[var(--vn-warm-white)]"
        >
          Go Home
        </Link>
      </div>
    </main>
  );
}
