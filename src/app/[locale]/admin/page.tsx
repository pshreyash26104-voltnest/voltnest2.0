import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth";
import { buildLocalizedMetadata } from "@/lib/seo";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  return buildLocalizedMetadata({
    locale: loc,
    path: "/admin",
    title: "Admin Portal",
    description: "Protected VoltNest Administration",
    noIndex: true,
  });
}

export default async function AdminPage() {
  const user = await getCurrentUser();
  const isAdmin = Boolean(user && user.role === "admin");

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-10">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          PROTECTED OPERATIONS
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
          VoltNest Admin Dashboard
        </h1>
      </div>

      <AdminConsoleClient isAdmin={isAdmin} adminEmail={user?.email} />
    </section>
  );
}
