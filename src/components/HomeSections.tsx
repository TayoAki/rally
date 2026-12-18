import Link from "@/components/AppLink";
import { Play, Users, Trophy, TrendUp, CaretDown } from "@phosphor-icons/react/dist/ssr";
import { FAQ, GAMES, GENRES, TRENDING_SEARCHES, inGenre, trendingTop, type Game } from "@/lib/catalog";
import { GameCard } from "./GameCard";
import { GameArt, ICONS } from "./GameArt";
import { DailyQuests } from "./PlayerWidgets";

export function Hero({ pick }: { pick: Game }) {
  return (
    <section className="hero-glow relative overflow-hidden rounded-[22px] border border-line">
      <div className="grid gap-6 p-6 md:p-8 xl:grid-cols-[1.3fr_1fr] xl:items-center">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs font-semibold text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" /> {GAMES.length} games · new every week
          </div>
          <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.02em] md:text-[44px] md:leading-[50px]">
            Games worth <span className="relative inline-block"><span className="relative z-10">coming back</span><span className="absolute bottom-1 left-0 right-0 h-3 -rotate-1 rounded bg-coral/35" /></span> to.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-muted">
            Free browser games with progress that follows you. No download, no login to start. Keep your streak, finish daily quests and climb the weekly season.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/game/${pick.slug}/`} className="inline-flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-semibold text-white shadow-[0_0_0_1px_rgba(255,92,77,0.45)] transition hover:bg-coral-deep">
              <Play weight="fill" className="h-5 w-5" /> Play today&apos;s pick: {pick.title}
            </Link>
            <Link href="/#friends" className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-raised px-6 font-semibold transition hover:border-muted/60">
              <Users weight="bold" className="h-5 w-5" /> Browse multiplayer
            </Link>
          </div>
        </div>
        <DailyQuests />
      </div>
    </section>
  );
}

export function TrendingSearches() {
  const target = (s: string) => {
    const g = GENRES.find((x) => s.includes(x.key) || s.includes(x.label.toLowerCase()));
    if (s.includes("2 player")) return "/#friends";
    if (s.includes("snake")) return "/game/neon-snake/";
    if (s.includes("winter")) return "/#season-collection";
    if (s.includes("word")) return "/c/word/";
    return g ? `/c/${g.key}/` : "/";
  };
  return (
    <section className="flex flex-wrap items-center gap-2" aria-label="Trending searches">
      <span className="mr-1 inline-flex items-center gap-1 text-[13px] font-semibold text-muted">
        <TrendUp weight="bold" className="h-4 w-4" /> Trending searches
      </span>
      {TRENDING_SEARCHES.map((s) => (
        <Link key={s} href={target(s)} className="rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-text/90 transition hover:border-teal/50 hover:text-teal">
          {s}
        </Link>
      ))}
    </section>
  );
}

export function MosaicGrid({ games }: { games: Game[] }) {
  const [a, b, ...rest] = games;
  return (
    <section id="trending" className="scroll-mt-20">
      <h2 className="mb-3 font-display text-xl font-bold">Today on Rally</h2>
      <div className="grid grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
        <GameCard game={a} size="lg" className="col-span-2 row-span-2" />
        {rest.slice(0, 6).map((g) => <GameCard key={g.slug} game={g} />)}
        <GameCard game={b} size="lg" className="col-span-2 row-span-2 xl:col-start-5" />
        {rest.slice(6, 16).map((g) => <GameCard key={g.slug} game={g} />)}
      </div>
    </section>
  );
}

const PLAYERS = [
  ["NovaKite", 12840], ["pixelmoth", 12115], ["Jun_88", 11760], ["salt&vinegar", 11020],
  ["orbitqueen", 10480], ["MarcoPlays", 9950], ["tiny_tactician", 9610], ["lumen.fox", 9240],
] as const;

export function TopTenAndSeason() {
  const top = trendingTop().slice(0, 10);
  return (
    <section id="season" className="grid scroll-mt-20 gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="mb-3 font-display text-xl font-bold">Top 10 this week</h2>
        <ol className="grid gap-2 sm:grid-cols-2">
          {top.map((g, i) => {
            const Icon = ICONS[g.icon];
            return (
              <li key={g.slug}>
                <Link href={`/game/${g.slug}/`} className="group flex items-center gap-3 rounded-[14px] border border-line bg-surface p-2.5 pr-4 transition hover:border-white/20">
                  <span className="w-9 text-center font-display text-3xl font-bold text-muted/60 group-hover:text-coral">{i + 1}</span>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})` }}>
                    <Icon weight="duotone" className="h-6 w-6 text-white" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{g.title}</span>
                    <span className="block truncate text-xs text-muted">{g.developer} · {g.minutes} min sessions</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="rounded-[18px] border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Winter Season · week 3 of 8</div>
            <h2 className="font-display text-xl font-bold">Season leaderboard</h2>
          </div>
          <Trophy weight="duotone" className="h-8 w-8 text-gold" />
        </div>
        <p className="mt-1 text-[13px] text-muted">Season points come from every game you play. Top 100 earn the winter badge.</p>
        <ol className="mt-4 divide-y divide-line">
          {PLAYERS.map(([name, pts], i) => (
            <li key={name} className="flex items-center gap-3 py-2 text-sm">
              <span className={`w-6 text-center font-display font-bold ${i < 3 ? "text-gold" : "text-muted"}`}>{i + 1}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-raised text-[11px] font-bold uppercase">{name.slice(0, 2)}</span>
              <span className="font-medium">{name}</span>
              <span className="ml-auto font-display font-semibold tabular-nums">{pts.toLocaleString("en-US")}</span>
            </li>
          ))}
          <li className="flex items-center gap-3 py-2 text-sm text-teal">
            <span className="w-6 text-center font-display font-bold">—</span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-teal/15 text-[11px] font-bold">YOU</span>
            <span className="font-medium">Finish a round to enter</span>
          </li>
        </ol>
      </div>
    </section>
  );
}

export function GenresGrid() {
  return (
    <section>
      <h2 className="mb-3 font-display text-xl font-bold">Explore by genre</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-9">
        {GENRES.map((g) => {
          const Icon = ICONS[g.icon];
          return (
            <Link key={g.key} href={`/c/${g.key}/`} className="group flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3 transition hover:border-teal/40">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-raised text-teal transition group-hover:bg-teal/15">
                <Icon weight="duotone" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{g.label}</span>
                <span className="block text-xs text-muted">{inGenre(g.key).length} games</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function Faq({ items = FAQ, title = "Questions about Rally" }: { items?: { q: string; a: string }[]; title?: string }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-xl font-bold">{title}</h2>
      <div className="divide-y divide-line rounded-[18px] border border-line bg-surface">
        {items.map((f) => (
          <details key={f.q} className="group p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <CaretDown className="h-4 w-4 text-muted transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-[15px] leading-6 text-muted">{f.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}

export function OriginalsBanner({ games }: { games: Game[] }) {
  return (
    <section id="originals" className="scroll-mt-20">
      <div className="mb-3">
        <h2 className="font-display text-xl font-bold">Rally Originals</h2>
        <p className="text-[13px] text-muted">Made in-house, playable right now in this prototype</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {games.map((g) => (
          <Link key={g.slug} href={`/game/${g.slug}/`} className="group relative block aspect-[16/9] overflow-hidden rounded-[18px] border border-line">
            <GameArt game={g} large />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-[70%] flex-col justify-end p-5">
              <div className="font-display text-2xl font-bold text-white">{g.title}</div>
              <p className="mt-1 text-[13px] leading-5 text-white/80">{g.blurb}</p>
              <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ink">
                <Play weight="fill" className="h-4 w-4" /> Play
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
