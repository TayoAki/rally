import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { getApiGame, getCatalog } from "@/lib/api";
import { similar, fromApi, genreLabel } from "@/lib/catalog";
import { CreatorPlayer } from "@/components/CreatorPlayer";
import { Row } from "@/components/Row";
import { AdSlot } from "@/components/AdSlot";

export const revalidate = 30;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = await getApiGame(id);
  if (!d) return { title: "Game not found", robots: { index: false } };
  const g = d.game;
  return {
    title: `${g.title} — Play free online`,
    description: `${g.description.slice(0, 150)} Play ${g.title} free in your browser.`,
    alternates: { canonical: `/play/${g.id}/` },
    robots: g.listed ? undefined : { index: false, follow: false },
    openGraph: g.thumb_url ? { images: [{ url: g.thumb_url }] } : undefined,
  };
}

export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [d, catalog] = await Promise.all([getApiGame(id), getCatalog()]);
  if (!d) notFound();
  const recs = similar(catalog, fromApi(d.game), 8);
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-text">Home</Link> /{" "}
          <Link href={`/c/${d.game.genre}/`} className="hover:text-text">{genreLabel(d.game.genre)}</Link> /{" "}
          <span className="text-text">{d.game.title}</span>
        </nav>
        <CreatorPlayer game={d.game} leaderboard={d.leaderboard} />
      </div>
      <AdSlot slot="game" />
      {recs.length > 0 && <Row title={`More games like ${d.game.title}`} games={recs} />}
    </div>
  );
}
