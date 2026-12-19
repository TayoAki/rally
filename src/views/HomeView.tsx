import { INTENTS, newest, recentlyUpdated, trending, type Game } from "@/lib/catalog";
import { Row } from "@/components/Row";
import { AdSlot } from "@/components/AdSlot";
import { ContinuePlaying } from "@/components/PlayerWidgets";
import { BrandedFeature, TournamentBanner, Takeover } from "@/components/Sponsored";
import type { Promos } from "@/lib/promos";
import { Faq, GenresGrid, Hero, MosaicGrid, OriginalsBanner, PublishCta, TopTenAndSeason } from "@/components/HomeSections";

export function HomeView({ games, season, promos }: { games: Game[]; season: { player: string; points: number }[]; promos: Promos }) {
  // Originals: most played first, then a daily rotation so the home page changes from day to day.
  const day = Math.floor(Date.now() / 864e5);
  const spin = (slug: string) => { let h = day; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const originals = games.filter((g) => g.original).sort((a, b) => b.plays7d - a.plays7d || spin(a.slug) - spin(b.slug));
  const others = games.filter((g) => !g.original);
  const featured = others.filter((g) => g.featured);
  const hot = trending(games);
  const pick = featured[0] ?? hot[0] ?? originals[0];
  // Featured first, then most played, then the rest.
  const ordered = [...new Set([...featured, ...hot, ...others, ...originals])];
  const fresh = newest(games).slice(0, 12);
  const byStat = new Map(games.map((g) => [g.statId, g]));
  const branded = promos.branded.map((p) => ({ p, g: p.game_id ? byStat.get(p.game_id) : undefined })).filter((x) => x.g);
  const tournaments = promos.tournaments.filter((t) => t.phase !== "ended").slice(0, 2);
  // A takeover sold as exclusive keeps other ads off the home page while it runs.
  const exclusive = !!promos.takeover?.exclusive;
  return (
    <div className="space-y-10">
      {promos.takeover && <Takeover promo={promos.takeover} />}
      <Hero pick={pick} count={games.length} />
      {tournaments.map((t) => <TournamentBanner key={t.id} promo={t} placement="tournament_banner" />)}
      <ContinuePlaying catalog={games} />
      <MosaicGrid games={ordered} title={hot.length ? "Popular right now" : "Play now"} sponsored={exclusive ? [] : promos.cards} />
      {branded.map(({ p, g }) => <BrandedFeature key={p.id} promo={p} game={g!} />)}
      {!exclusive && <AdSlot slot="home" />}
      <OriginalsBanner games={originals.slice(0, 3)} />
      {originals.length > 3 && <Row id="originals-all" title="More Rally Originals" sub={`${originals.length} games made in-house`} games={originals.slice(3, 40)} />}
      {INTENTS.map((it) => {
        const list = games.filter(it.filter);
        return list.length >= 4 ? <Row key={it.key} id={it.key} title={it.title} sub={it.sub} games={list} /> : null;
      })}
      <TopTenAndSeason games={games} season={season} />
      {fresh.length >= 3 && <Row id="new" title="New on Rally" sub="Fresh releases from creators" games={fresh} />}
      {others.length >= 6 && <Row id="updated" title="Recently updated" sub="New levels, modes and fixes" games={recentlyUpdated(others).slice(0, 12)} />}
      <GenresGrid games={games} />
      <PublishCta />
      <section className="rounded-[18px] border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold">Free online games, built for coming back</h2>
        <div className="mt-3 grid gap-4 text-[15px] leading-6 text-muted md:grid-cols-2">
          <p>
            Rally is a free browser-game site for players who want more than a five-minute distraction. Every game runs instantly on desktop, Chromebook and mobile, with no download and no login needed to start.
          </p>
          <p>
            Your streak, XP and best scores follow you between games, daily quests give you a reason to come back, and every week brings a new season leaderboard. Creators can publish games built with Claude in one step.
          </p>
        </div>
      </section>
      <Faq />
    </div>
  );
}
