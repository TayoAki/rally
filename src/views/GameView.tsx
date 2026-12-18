import Link from "@/components/AppLink";
import { Star, Fire, FloppyDisk, Users, Clock, Keyboard, Mouse, HandTap, GameController } from "@phosphor-icons/react/dist/ssr";
import { genreLabel, rating, similar, trendingRank, type Game } from "@/lib/catalog";
import { GamePlayer, LiveLeaderboard } from "@/components/GamePlayer";
import { GameCard } from "@/components/GameCard";
import { Row } from "@/components/Row";
import { Faq } from "@/components/HomeSections";
import { AdSlot } from "@/components/AdSlot";
import { PresentedBy, TournamentBanner } from "@/components/Sponsored";
import { liveTournamentFor, sponsorFor, type Promos } from "@/lib/promos";

const HOW: Record<string, string[]> = {
  orbit: ["Your ship circles the planet on one of two orbits.", "Tap, click or press Space to jump to the other orbit.", "Dodge the glowing meteor arcs. The ship speeds up the longer you last."],
  merge: ["Use the arrow keys or swipe to slide every tile at once.", "Two tiles with the same number merge into one with double the value.", "A new tile appears after each move. The round ends when no move is left."],
  snake: ["Steer with the arrow keys, WASD or a swipe.", "Eat the glowing orbs to grow and score 10 points each.", "Don't hit the walls or your own tail. The snake speeds up as you score."],
};

/** Page for a Rally Original (a game built into the site). */
export function GameView({ game, catalog, promos }: { game: Game; catalog: Game[]; promos: Promos }) {
  const sponsor = sponsorFor(promos, game.statId);
  const cup = liveTournamentFor(promos, game.statId);
  const recs = similar(catalog, game, 8);
  const stars = rating(game);
  const rank = trendingRank(catalog, game);
  const InputIcons = { keyboard: Keyboard, mouse: Mouse, touch: HandTap };
  const playable = catalog.filter((g) => g.playable && g.slug !== game.slug);

  return (
    <div className="space-y-10">
      <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-text">Home</Link> /{" "}
        <Link href={`/c/${game.genre}/`} className="hover:text-text">{genreLabel(game.genre)}</Link> /{" "}
        <span className="text-text">{game.title}</span>
      </nav>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          {cup && <TournamentBanner promo={cup} placement="tournament_banner" />}
          <GamePlayer game={game} recs={[...new Set([...playable, ...recs])]} />
          {sponsor && <PresentedBy promo={sponsor} />}
          <div className="flex flex-wrap gap-2 text-[13px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-1.5 font-semibold text-coral">
              <GameController weight="fill" className="h-4 w-4" /> Rally Original
            </span>
            {stars !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
                <Star weight="fill" className="h-4 w-4 text-gold" /> {stars.toFixed(1)} rating
              </span>
            )}
            {rank !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
                <Fire weight="fill" className="h-4 w-4 text-coral" /> #{rank} this week
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
              <Clock weight="bold" className="h-4 w-4 text-muted" /> ~{game.minutes} min sessions
            </span>
            {game.multiplayer !== "solo" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/10 px-3 py-1.5 font-semibold text-violet">
                <Users weight="bold" className="h-4 w-4" /> Multiplayer
              </span>
            )}
            {game.saves && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/10 px-3 py-1.5 font-semibold text-teal">
                <FloppyDisk weight="bold" className="h-4 w-4" /> Saves your best
              </span>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <LiveLeaderboard statId={game.statId} slug={game.slug} />
          <AdSlot slot="game" />
          {recs.length > 0 && (
            <div>
              <h2 className="mb-3 font-display text-lg font-bold">Up next</h2>
              <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                {recs.slice(0, 3).map((g) => <GameCard key={g.slug} game={g} />)}
              </div>
            </div>
          )}
        </aside>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[18px] border border-line bg-surface p-5">
          <h2 className="font-display text-xl font-bold">How to play {game.title}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-6 text-muted">
            {(HOW[game.playable ?? ""] ?? []).map((l) => <li key={l}>{l}</li>)}
          </ol>
          <div className="mt-4 flex gap-2">
            {game.input.map((i) => {
              const I = InputIcons[i];
              return (
                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-raised px-2.5 py-1 text-xs font-semibold capitalize text-muted">
                  <I className="h-3.5 w-3.5" /> {i}
                </span>
              );
            })}
          </div>
        </div>
        <div className="rounded-[18px] border border-line bg-surface p-5">
          <h2 className="font-display text-xl font-bold">About this game</h2>
          <p className="mt-3 text-[15px] leading-6 text-muted">{game.blurb}</p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-muted">
            <li>· Free to play in any modern browser</li>
            <li>· Works on desktop, Chromebook and mobile</li>
            <li>· Your best score is saved in this browser</li>
            <li>· Weekly leaderboard and season points</li>
          </ul>
        </div>
      </section>

      {recs.length > 0 && <Row title={`More games like ${game.title}`} games={recs} />}

      <Faq
        title={`${game.title} FAQ`}
        items={[
          { q: `Is ${game.title} free?`, a: `Yes. ${game.title} is free to play in your browser on Rally.` },
          { q: `Can I play ${game.title} on mobile or a Chromebook?`, a: "Yes. It runs in any modern browser on phones, tablets, Chromebooks and computers, with touch and keyboard controls." },
          { q: `Does ${game.title} save my progress?`, a: "Your best score, XP and streak are saved in this browser. Add a player name on your profile to appear on the weekly leaderboard." },
          { q: `Who made ${game.title}?`, a: `${game.title} is a Rally Original, made in-house by the Rally team.` },
        ]}
      />
    </div>
  );
}
