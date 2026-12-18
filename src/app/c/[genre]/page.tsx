import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GENRES, type Genre } from "@/lib/catalog";
import { getCatalog } from "@/lib/api";
import { CategoryView } from "@/views/CategoryView";

export const revalidate = 30;

export function generateStaticParams() {
  return GENRES.map((g) => ({ genre: g.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }): Promise<Metadata> {
  const { genre } = await params;
  const g = GENRES.find((x) => x.key === genre);
  return g
    ? { title: `${g.label} games — Play free online`, description: `Play free ${g.label.toLowerCase()} games in your browser on desktop, Chromebook and mobile.`, alternates: { canonical: `/c/${g.key}/` } }
    : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params;
  if (!GENRES.some((x) => x.key === genre)) notFound();
  return <CategoryView genre={genre as Genre} catalog={await getCatalog()} />;
}
