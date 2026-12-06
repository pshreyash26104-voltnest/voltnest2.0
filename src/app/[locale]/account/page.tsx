import React from "react";
import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentUser } from "@/lib/auth";
import { getDatabase, type EnquiryRecord } from "@/lib/db";
import { buildLocalizedMetadata } from "@/lib/seo";
import { CustomerAccountClient } from "@/components/account/CustomerAccountClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);
  return buildLocalizedMetadata({
    locale: loc,
    path: "/account",
    title: dict.account.title,
    description: dict.account.dashboardTitle,
    noIndex: true,
  });
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = resolveLocale(locale);
  const dict = getDictionary(loc);
  const user = await getCurrentUser();

  let enquiries: EnquiryRecord[] = [];

  if (user) {
    const db = await getDatabase();
    enquiries = await db.listEnquiriesForUser(user.id, user.email);
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
      <div className="mb-10">
        <p className="font-spec text-xs uppercase tracking-[0.24em] text-[var(--vn-lavender-deep)]">
          {dict.account.eyebrow}
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
          {dict.account.title}
        </h1>
      </div>

      <CustomerAccountClient
        initialUser={user}
        initialEnquiries={enquiries}
        locale={loc}
        dict={dict}
      />
    </section>
  );
}
