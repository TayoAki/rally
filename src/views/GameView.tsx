import Link from "@/components/AppLink";
import { Star, Fire, ArrowsClockwise, FloppyDisk, Users, Clock, Trophy, Keyboard, Mouse, HandTap } from "@phosphor-icons/react/dist/ssr";
import { GAMES, genreLabel, similar, type Game } from "@/lib/catalog";
import { GamePlayer, YourBest } from "@/components/GamePlayer";
import { GameCard } from "@/components/GameCard";
import { Row } from "@/components/Row";
import { Faq } from "@/components/HomeSections";

const HOW: Record<string, string[]> = {
  orbit: ["Your ship circles the planet on one of two orbits.", "Tap, click or press Space to jump to the other orbit.", "Dodge the glowing meteor arcs. The ship speeds up the longer you last."],
  merge: ["Use the arrow keys or swipe to slide every tile at once.", "Two tiles with the same number merge into one with double the value.", "A new tile appears after each move. The round ends when no move is left."],
  snake: ["Steer with the arrow keys, WASD or a swipe.", "Eat the glowing orbs to grow and score 10 points each.", "Don't hit the walls or your own tail. The snake speeds up as you score."],
};

function howTo(g: Game) {
  if (g.playable) return HOW[g.playable];
  return [
    `${g.title} is a ${genreLabel(g.genre).toLowerCase()} game${g.multiplayer !== "solo" ? ` you play ${g.multiplayer === "co-op" ? "together with friends" : "against other players"}` : ""}.`,
    g.input.includes("keyboard") ? "Use the keyboard or mouse on desktop, or touch controls on mobile." : "Play with the mouse on desktop or with touch on mobile.",
    `A typical session lasts about ${g.minutes} minutes${g.saves ? ", and your progress saves automatically" : ""}.`,
  ];
}

const PEOPLE = ["NovaKite", "pixelmoth", "Jun_88", "orbitqueen", "MarcoPlays", "lumen.fox", "salt&vinegar", "tiny_tactician"];

export function GameView({ game }: { game: Game }) {
  const recs = similar(game, 8);
  const playableRecs = GAMES.filter((g) => g.playable && g.slug !== game.slug);
  const byDev = GAMES.filter((g) => g.developer === game.developer && g.slug !== game.slug);
  const base = Math.round(game.rating * 1000 + game.minutes * 37);
  const scores = PEOPLE.map((n, i) => [n, Math.round(base * (1 - i * 0.07))] as const);
  const InputIcons = { keyboard: Keyboard, mouse: Mouse, touch: HandTap };

  return (
    <div className="space-y-10">
      <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-text">Home</Link> /{" "}
        <Link href={`/c/${game.genre}/`} className="hover:text-text">{genreLabel(game.genre)}</Link> /{" "}
        <span className="text-text">{game.title}</span>
      </nav>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <GamePlayer game={game} recs={[...new Set([...playableRecs, ...recs])]} />
          <div className="flex flex-wrap gap-2 text-[13px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
              <Star weight="fill" className="h-4 w-4 text-gold" /> {game.rating.toFixed(1)} rating
            </span>
            {game.trending && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
                <Fire weight="fill" className="h-4 w-4 text-coral" /> Trending #{game.trending}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
              <ArrowsClockwise weight="bold" className="h-4 w-4 text-muted" /> Updated {game.updated}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
              <Clock weight="bold" className="h-4 w-4 text-muted" /> ~{game.minutes} min sessions
            </span>
            {game.multiplayer !== "solo" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/10 px-3 py-1.5 font-semibold text-violet">
                <Users weight="bold" className="h-4 w-4" /> {game.multiplayer === "co-op" ? "Co-op" : "Versus"} multiplayer
              </span>
            )}
            {game.saves && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/10 px-3 py-1.5 font-semibold text-teal">
                <FloppyDisk weight="bold" className="h-4 w-4" /> Saves progress
              </span>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[18px] border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">This week&apos;s leaderboard</h2>
              <Trophy weight="duotone" className="h-6 w-6 text-gold" />
            </div>
            <ol className="mt-3 divide-y divide-line">
              {scores.map(([n, s], i) => (
                <li key={n} className="flex items-center gap-3 py-2 text-sm">
                  <span className={`w-6 text-center font-display font-bold ${i < 3 ? "text-gold" : "text-muted"}`}>{i + 1}</span>
                  <span className="font-medium">{n}</span>
                  <span className="ml-auto font-display font-semibold tabular-nums">{s.toLocaleString("en-US")}</span>
                </li>
              ))}
              <YourBest slug={game.slug} />
            </ol>
          </div>
          <div>
            <h2 className="mb-3 font-display text-lg font-bold">Up next</h2>
            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {recs.slice(0, 3).map((g) => <GameCard key={g.slug} game={g} />)}
            </div>
          </div>
        </aside>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[18px] border border-line bg-surface p-5">
          <h2 className="font-display text-xl font-bold">How to play {game.title}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-6 text-muted">
            {howTo(game).map((l) => <li key={l}>{l}</li>)}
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
            {game.saves && <li>· Progress saves automatically</li>}
            {game.multiplayer !== "solo" && <li>· Invite friends with a room link</li>}
            <li>· Weekly leaderboard and season points</li>
          </ul>
        </div>
      </section>

      <Row title={`More games like ${game.title}`} games={recs} />
      {byDev.length > 0 && <Row title={`More by ${game.developer}`} games={byDev} />}

      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Related categories</h2>
        <div className="flex flex-wrap gap-2">
          {[
            [`/c/${game.genre}/`, `${genreLabel(game.genre)} games`],
            ["/#friends", "Multiplayer games"],
            ["/#ten", "10-minute games"],
            ["/#saves", "Games that save progress"],
          ].map(([h, l]) => (
            <Link key={h} href={h} className="rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-medium hover:border-teal/50 hover:text-teal">
              {l}
            </Link>
          ))}
        </div>
      </section>

      <Faq
        title={`${game.title} FAQ`}
        items={[
          { q: `Is ${game.title} free?`, a: `Yes. ${game.title} is free to play in your browser on Rally.` },
          { q: `Can I play ${game.title} on mobile or a Chromebook?`, a: "Yes. It runs in any modern browser on phones, tablets, Chromebooks and computers." },
          { q: `Does ${game.title} save my progress?`, a: game.saves ? "Yes. Progress saves on this device, and signing in syncs it across devices." : "This game is played in short rounds, so there is no progress to save. Your best score is kept." },
          { q: `Who made ${game.title}?`, a: `${game.title} is made by ${game.developer}.` },
        ]}
      />
    </div>
  );
}
