import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES, bySlug } from "@/lib/catalog";
import { GameView } from "@/views/GameView";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = bySlug(slug);
  if (!g) return {};
  return {
    title: `${g.title} — Play free online on Rally`,
    description: `${g.blurb} Play ${g.title} free in your browser on desktop, Chromebook or mobile. No download needed.`,
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = bySlug(slug);
  if (!game) notFound();
  return <GameView game={game} />;
}
