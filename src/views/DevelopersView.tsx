import { PublishWithClaude } from "@/components/PublishWithClaude";
import { Coins, LockOpen, ChartBar, Rocket, ShieldCheck, Upload, Check, Users } from "@phosphor-icons/react/dist/ssr";

const OFFER = [
  { icon: Coins, title: "70% of ad revenue", body: "Published in writing, not negotiated in private. 80% of in-game purchase revenue." },
  { icon: LockOpen, title: "No exclusivity", body: "Ship on Rally and anywhere else. An optional 60-day launch window adds +10 points." },
  { icon: ChartBar, title: "Real player data", body: "Retention, session length and revenue per 1,000 sessions by country, benchmarked against your genre." },
  { icon: Users, title: "Instant preview links", body: "Your game is playable the moment you publish. Share the link, then request a spot in the catalog." },
  { icon: Rocket, title: "Payouts from €50", body: "Paid monthly once your share passes €50. Your share is your game's portion of ad impressions." },
  { icon: ShieldCheck, title: "Light SDK", body: "Ads, cloud saves, sign-in, leaderboards and room links. Adapters for Unity, Godot, Phaser and Construct." },
];

const STEPS = [
  ["Upload your build", "HTML5 or WebGL zip, plus cover art and a short description."],
  ["Automated checks", "Load time, mobile support, crashes and ad placement are tested automatically."],
  ["Preview link", "Your game is live at once as an unlisted preview you can share. Players earn XP and set scores."],
  ["Catalog listing", "Request a listing. We review content and quality, then list it where players can find it."],
];

const COHORT = [
  ["W1", 100], ["W2", 64], ["W3", 51], ["W4", 44], ["W5", 40], ["W6", 37], ["W7", 35], ["W8", 34],
] as const;

export function DevelopersView() {
  return (
    <div className="space-y-12">
      <section className="hero-glow rounded-[22px] border border-line p-6 md:p-10">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-teal">Rally for developers</div>
        <h1 className="mt-2 max-w-3xl font-display text-[32px] font-bold leading-[38px] tracking-[-0.02em] md:text-[44px] md:leading-[50px]">
          Publish on Rally. Keep 70%. Stay non-exclusive.
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-6 text-muted">
          A home for web games players come back to: multiplayer, strategy, idle and puzzle games with depth. We share the data the big portals keep to themselves.
        </p>
        <a href="mailto:developers@example.com" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-semibold text-white shadow-[0_0_0_1px_rgba(255,92,77,0.45)] transition hover:bg-coral-deep">
          <Upload weight="bold" className="h-5 w-5" /> Request developer access
        </a>
      </section>

      <PublishWithClaude />

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">The deal</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {OFFER.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-[18px] border border-line bg-surface p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 text-teal">
                <Icon weight="duotone" className="h-5 w-5" />
              </span>
              <div className="mt-3 font-display text-lg font-bold">{title}</div>
              <p className="mt-1 text-[15px] leading-6 text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 font-display text-2xl font-bold">Your dashboard</h2>
        <p className="mb-4 text-[15px] text-muted">Preview with sample data for an example game.</p>
        <div className="overflow-hidden rounded-[18px] border border-line bg-surface">
          <div className="flex items-center gap-3 border-b border-line bg-raised px-5 py-3">
            <span className="h-2 w-2 rounded-full bg-teal" />
            <span className="text-sm font-semibold">Hexfront.io · last 28 days</span>
            <span className="ml-auto text-xs text-muted">Sample data</span>
          </div>
          <div className="grid grid-cols-2 gap-3 p-5 md:grid-cols-5">
            {[
              ["Day-1 retention", "41%", "+6 pts vs genre"],
              ["Day-7 retention", "22%", "+4 pts vs genre"],
              ["Day-30 retention", "11%", "+2 pts vs genre"],
              ["Avg session", "17.4 min", "+3.1 min vs genre"],
              ["Revenue / 1,000 sessions", "$14.20", "US $23.80"],
            ].map(([k, v, d]) => (
              <div key={k} className="rounded-xl border border-line bg-ink/60 p-4">
                <div className="text-xs text-muted">{k}</div>
                <div className="mt-1 font-display text-2xl font-bold">{v}</div>
                <div className="mt-0.5 text-xs font-semibold text-teal">{d}</div>
              </div>
            ))}
          </div>
          <div className="px-5 pb-6">
            <div className="mb-2 text-sm font-semibold">Weekly cohort retention, % of first-week players still playing</div>
            <div className="flex h-40 items-end gap-2">
              {COHORT.map(([w, v]) => (
                <div key={w} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[11px] font-semibold text-muted">{v}%</span>
                  <div className={`w-full rounded-t-md ${w === "W8" ? "bg-teal" : "bg-[#3a4559]"}`} style={{ height: `${v}%` }} />
                  <span className="text-[11px] text-muted">{w}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">From upload to full launch</h2>
        <ol className="grid gap-3 md:grid-cols-4">
          {STEPS.map(([t, b], i) => (
            <li key={t} className="rounded-[18px] border border-line bg-surface p-5">
              <div className="font-display text-3xl font-bold text-coral">{i + 1}</div>
              <div className="mt-2 font-semibold">{t}</div>
              <p className="mt-1 text-sm leading-6 text-muted">{b}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-6 grid gap-2 text-sm text-muted sm:grid-cols-2">
          {["Free to submit", "Keep your IP and your own players", "Content rating and moderation built in", "Cancel any time with 30 days' notice"].map((x) => (
            <li key={x} className="flex items-center gap-2"><Check weight="bold" className="h-4 w-4 text-teal" /> {x}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
