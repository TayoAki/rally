import { GAMES, GENRES, type Genre } from "@/lib/catalog";
import { CategoryBrowser } from "@/components/CategoryBrowser";

export function CategoryView({ genre }: { genre: Genre }) {
  const g = GENRES.find((x) => x.key === genre)!;
  const games = GAMES.filter((x) => x.genre === genre);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{g.label} games</h1>
        <p className="mt-1 max-w-2xl text-[15px] text-muted">
          Free {g.label.toLowerCase()} games you can play right now in your browser. Filter by how long you have, who you&apos;re playing with and how you play.
        </p>
      </div>
      <CategoryBrowser key={genre} games={games} />
    </div>
  );
}
