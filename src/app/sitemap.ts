import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/api";
import { GENRES } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const games = await getCatalog();
  const now = new Date();
  const genres = GENRES.filter((g) => games.some((x) => x.genre === g.key));
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...games.map((g) => ({ url: `${SITE_URL}${g.href}`, lastModified: new Date(g.updatedAt), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...genres.map((g) => ({ url: `${SITE_URL}/c/${g.key}/`, lastModified: now, changeFrequency: "daily" as const, priority: 0.6 })),
    ...["developers", "about", "contact", "privacy", "terms"].map((p) => ({ url: `${SITE_URL}/${p}/`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
