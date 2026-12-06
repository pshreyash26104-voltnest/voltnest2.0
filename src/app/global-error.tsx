"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#f5f1e8] px-6 text-center text-[#242424] font-sans">
        <p className="text-xs uppercase tracking-[0.25em] text-[#7f68eb]">
          VOLTNEST · SYSTEM RECOVERY
        </p>
        <h1 className="mt-3 text-4xl font-semibold">Application Error</h1>
        <p className="mt-3 max-w-md text-sm text-[#5c5852]">
          {error?.message || "A critical error occurred while rendering this page."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-full bg-[#242424] px-6 py-2.5 text-xs uppercase tracking-wider text-[#f5f1e8]"
        >
          Reload View
        </button>
      </body>
    </html>
  );
}
