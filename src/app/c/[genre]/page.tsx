import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GENRES, type Genre } from "@/lib/catalog";
import { CategoryView } from "@/views/CategoryView";

export function generateStaticParams() {
  return GENRES.map((g) => ({ genre: g.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }): Promise<Metadata> {
  const { genre } = await params;
  const g = GENRES.find((x) => x.key === genre);
  return g ? { title: `${g.label} games — Play free online on Rally` } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params;
  if (!GENRES.some((x) => x.key === genre)) notFound();
  return <CategoryView genre={genre as Genre} />;
}
