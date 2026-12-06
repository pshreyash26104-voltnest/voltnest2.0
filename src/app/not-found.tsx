import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--vn-warm-white)] px-6 text-center text-[var(--vn-charcoal)]">
      <p className="font-spec text-xs uppercase tracking-[0.25em] text-[var(--vn-lavender-deep)]">
        VOLTNEST · 404
      </p>
      <h1 className="font-editorial mt-3 text-5xl font-medium sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm text-[var(--vn-muted)]">
        The requested VoltNest route could not be located. Return to the main
        experience below.
      </p>
      <Link
        href="/en"
        className="mt-8 rounded-full bg-[var(--vn-charcoal)] px-6 py-3 font-spec text-xs uppercase tracking-widest text-[var(--vn-warm-white)] transition hover:bg-[var(--vn-lavender-deep)]"
      >
        Return to VoltNest
      </Link>
    </main>
  );
}
