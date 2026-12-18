import type { Metadata } from "next";
import { Trophy, Megaphone, GameController, SquaresFour, ChartLineUp, ShieldCheck, Ruler } from "@phosphor-icons/react/dist/ssr";
import { getMediaKit } from "@/lib/api";
import { SITE_NAME } from "@/lib/site";
import { AdvertiseForm } from "./AdvertiseForm";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Advertise",
  description: `Sponsored tournaments, branded games and home page takeovers on ${SITE_NAME}, the free browser-game site players come back to.`,
  alternates: { canonical: "/advertise/" },
};

const FORMATS = [
  {
    icon: Trophy, name: "Sponsored tournament",
    pitch: "Your brand owns a week-long, free-to-enter competition with prizes you choose.",
    gets: ["Its own branded page with live standings", "Banner on the home page and on the game", "Your logo, colors and link throughout", "Entrant count, rounds played and play time in your report"],
  },
  {
    icon: Megaphone, name: "Home page takeover",
    pitch: "The first thing every visitor sees, for the days you book.",
    gets: ["Full-width creative above everything else", "Separate desktop and mobile images", "Optional exclusivity: no other ads on the home page", "Impressions and clicks by day"],
  },
  {
    icon: GameController, name: "Branded game",
    pitch: "A game presented by your brand, featured on the home page.",
    gets: ["“Presented by” strip on the game page", "Featured spot on the home page", "Can be a custom game built around your product", "Plays and play time in your report"],
  },
  {
    icon: SquaresFour, name: "Sponsored cards",
    pitch: "Native cards placed among the most-played games.",
    gets: ["Sits in the “Popular right now” grid", "Clearly labelled “Sponsored”", "Links straight to your site", "Impressions and clicks by day"],
  },
];

export default async function Advertise() {
  const kit = await getMediaKit();
  const showNumbers = !!kit && kit.plays_30d >= 1000;
  const n = (v: number) => v.toLocaleString("en-US");
  return (
    <div className="mx-auto max-w-5xl space-y-12">
      <section className="hero-glow rounded-[22px] border border-line p-6 md:p-10">
        <div className="text-sm font-semibold uppercase tracking-wider text-coral">Advertise on {SITE_NAME}</div>
        <h1 className="mt-2 max-w-3xl font-display text-[34px] font-bold leading-tight md:text-[48px]">Reach players while they&apos;re playing.</h1>
        <p className="mt-3 max-w-2xl text-[17px] leading-7 text-muted">
          {SITE_NAME} is a free browser-game site built around coming back: daily quests, streaks and weekly seasons. Sponsor a tournament, present a game or take over the home page, and get a live report you can share with your team.
        </p>
        <a href="#brief" className="mt-6 inline-flex h-12 items-center rounded-full bg-coral px-6 font-semibold text-white hover:bg-coral-deep">Send a brief</a>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">Audience, last 30 days</h2>
        {showNumbers && kit ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["Game plays", n(kit.plays_30d)], ["Rounds finished", n(kit.rounds_30d)],
                ["Average session", `${Math.max(1, Math.round(kit.avg_session_seconds / 60))} min`], ["Games", n(kit.creator_games + kit.originals)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-[18px] border border-line bg-surface p-5">
                  <div className="text-xs text-muted">{k}</div>
                  <div className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">Measured by {SITE_NAME} itself and updated live. Full breakdown on request.</p>
          </>
        ) : (
          <p className="mt-3 max-w-2xl text-muted">We&apos;re a young, fast-growing site. Send a brief and we&apos;ll share current audience numbers and a forecast for your dates.</p>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">Formats</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {FORMATS.map((f) => (
            <div key={f.name} className="rounded-[18px] border border-line bg-surface p-6">
              <f.icon weight="fill" className="h-7 w-7 text-coral" />
              <h3 className="mt-3 font-display text-xl font-bold">{f.name}</h3>
              <p className="mt-1 text-muted">{f.pitch}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">{f.gets.map((g) => <li key={g}>{g}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">Formats can be combined, for example a tournament with a takeover on launch day. Rates depend on dates and exclusivity; tell us your budget and we&apos;ll propose a package.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[18px] border border-line bg-surface p-6">
          <ChartLineUp className="h-6 w-6 text-teal" />
          <h3 className="mt-2 font-display text-lg font-bold">Live reporting</h3>
          <p className="mt-1 text-[15px] text-muted">Every campaign gets a private report link: impressions, clicks, CTR by day and placement, plus plays and entrants for games and tournaments.</p>
        </div>
        <div className="rounded-[18px] border border-line bg-surface p-6">
          <ShieldCheck className="h-6 w-6 text-teal" />
          <h3 className="mt-2 font-display text-lg font-bold">Brand safe</h3>
          <p className="mt-1 text-[15px] text-muted">Family-friendly games, each reviewed before it&apos;s listed. Sponsored placements are always labelled. No third-party tracking pixels: we measure everything ourselves.</p>
        </div>
        <div className="rounded-[18px] border border-line bg-surface p-6">
          <Ruler className="h-6 w-6 text-teal" />
          <h3 className="mt-2 font-display text-lg font-bold">Creative specs</h3>
          <ul className="mt-1 space-y-0.5 text-[15px] text-muted">
            <li>Takeover / tournament: 1600×500 desktop, 800×600 mobile</li>
            <li>Sponsored card: 800×600</li>
            <li>Logo: 256×256 square</li>
            <li>PNG, JPEG, WebP or GIF, 5 MB max</li>
          </ul>
        </div>
      </section>

      <section id="brief" className="scroll-mt-20 space-y-4">
        <h2 className="font-display text-2xl font-bold">Send a brief</h2>
        <p className="text-muted">Tell us what you want to achieve. We reply within two business days with availability and a proposal.</p>
        <AdvertiseForm />
      </section>
    </div>
  );
}
