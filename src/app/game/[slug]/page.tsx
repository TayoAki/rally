import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ORIGINAL_SLUGS, originalBase } from "@/lib/catalog";
import { getCatalog, getPromos } from "@/lib/api";
import { GameView } from "@/views/GameView";

export const revalidate = 30;

export function generateStaticParams() {
  return ORIGINAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = originalBase(slug);
  if (!g) return {};
  return {
    title: `${g.title} — Play free online`,
    description: `${g.blurb} Play ${g.title} free in your browser on desktop, Chromebook or mobile. No download needed.`,
    alternates: { canonical: g.href },
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [catalog, promos] = await Promise.all([getCatalog(), getPromos()]);
  const game = catalog.find((g) => g.original && g.slug === slug);
  if (!game) notFound();
  return <GameView game={game} catalog={catalog} promos={promos} />;
}
