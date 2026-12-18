import { GAMES, INTENTS, trendingTop } from "@/lib/catalog";
import { Row } from "@/components/Row";
import { CreatorRow } from "@/components/CreatorRow";
import { ContinuePlaying } from "@/components/PlayerWidgets";
import { Faq, GenresGrid, Hero, MosaicGrid, OriginalsBanner, TopTenAndSeason, TrendingSearches } from "@/components/HomeSections";

export function HomeView() {
  const top = trendingTop();
  const mosaic = [top[1], top[3], ...GAMES.filter((g) => g !== top[1] && g !== top[3])];
  const pick = GAMES.find((g) => g.slug === "orbit-dash")!;
  return (
    <div className="space-y-10">
      <Hero pick={pick} />
      <ContinuePlaying />
      <TrendingSearches />
      <MosaicGrid games={mosaic} />
      <OriginalsBanner games={GAMES.filter((g) => g.original)} />
      <CreatorRow />
      {INTENTS.map((it) => (
        <Row key={it.key} id={it.key} title={it.title} sub={it.sub} games={GAMES.filter(it.filter)} />
      ))}
      <TopTenAndSeason />
      <Row id="new" title="New this week" sub="Fresh releases, tested on a small audience first" games={GAMES.filter((g) => g.isNew)} />
      <Row id="season-collection" title="Winter Season" sub="Snow, ice and holiday-break favorites" games={GAMES.filter((g) => g.seasonal || g.icon === "snow")} />
      <Row id="updated" title="Recently updated" sub="Developers shipped new levels, maps or modes" games={[...new Set([...GAMES.filter((g) => g.updated === "Dec 2026"), ...GAMES.slice(10, 16)])]} />
      <GenresGrid />
      <section className="rounded-[18px] border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold">Free online games, built for coming back</h2>
        <div className="mt-3 grid gap-4 text-[15px] leading-6 text-muted md:grid-cols-2">
          <p>
            Rally is a free browser-game site for players who want more than a five-minute distraction. Every game runs instantly on desktop, Chromebook and mobile, with no download and no login needed to start.
          </p>
          <p>
            When you want to keep going, your streak, XP and saves follow you between games. Multiplayer rooms open from a single invite link, and every week brings a new season leaderboard.
          </p>
        </div>
      </section>
      <Faq />
    </div>
  );
}
