import { GENRES, type Game, type Genre } from "@/lib/catalog";
import { CategoryBrowser } from "@/components/CategoryBrowser";
import { AdSlot } from "@/components/AdSlot";
import Link from "@/components/AppLink";

export function CategoryView({ genre, catalog }: { genre: Genre; catalog: Game[] }) {
  const g = GENRES.find((x) => x.key === genre)!;
  const games = catalog.filter((x) => x.genre === genre);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{g.label} games</h1>
        <p className="mt-1 max-w-2xl text-[15px] text-muted">
          Free {g.label.toLowerCase()} games you can play right now in your browser. Filter by how long you have, who you&apos;re playing with and how you play.
        </p>
      </div>
      <AdSlot slot="list" />
      {games.length ? (
        <CategoryBrowser key={genre} games={games} />
      ) : (
        <div className="rounded-[18px] border border-dashed border-line p-10 text-center">
          <p className="text-muted">No {g.label.toLowerCase()} games yet. New games arrive every week.</p>
          <Link href="/" className="mt-4 inline-flex h-10 items-center rounded-full bg-coral px-5 font-semibold text-white">Browse all games</Link>
        </div>
      )}
    </div>
  );
}
