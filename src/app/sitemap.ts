import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { getDatabase } from "@/lib/db";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticPaths = [
    "",
    "/products",
    "/compare",
    "/technology",
    "/how-it-works",
    "/about",
    "/team",
    "/vision",
    "/documentation",
    "/support",
    "/contact",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of SUPPORTED_LOCALES) {
    for (const p of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${p}`,
        lastModified: new Date(),
        changeFrequency: p === "" ? "weekly" : "monthly",
        priority: p === "" ? 1.0 : 0.8,
      });
    }
  }

  try {
    const db = await getDatabase();
    const products = await db.listProducts(false);

    for (const prod of products) {
      for (const locale of SUPPORTED_LOCALES) {
        entries.push({
          url: `${baseUrl}/${locale}/products/${prod.slug}`,
          lastModified: new Date(prod.updated_at || Date.now()),
          changeFrequency: "weekly",
          priority: 0.9,
        });
      }
    }
  } catch {
    // Fallback gracefully if DB unavailable during static analysis
  }

  return entries;
}
