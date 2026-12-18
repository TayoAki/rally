"use client";

import { useState } from "react";
import { Fire, Lightning, ThumbsUp, Check } from "@phosphor-icons/react/dist/ssr";
import type { Game } from "@/lib/catalog";
import { level, setName, streak, usePlayer } from "@/lib/store";
import { DailyQuests } from "@/components/PlayerWidgets";
import { GameCard } from "@/components/GameCard";

function NameForm() {
  const p = usePlayer();
  const [v, setV] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const value = v ?? p.name;
  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        setName(value);
        setV(null);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }}
    >
      <label htmlFor="player-name" className="mb-1 block text-sm font-semibold">Player name</label>
      <p className="mb-2 text-xs text-muted">Shown on leaderboards. 2 to 20 letters, numbers, spaces, dots, dashes or underscores. Don&apos;t use your real full name.</p>
      <div className="flex max-w-md gap-2">
        <input
          id="player-name"
          value={value}
          onChange={(e) => setV(e.target.value)}
          maxLength={20}
          placeholder="e.g. NovaKite"
          className="h-11 flex-1 rounded-xl border border-line bg-ink px-3 text-[16px] focus:border-teal/60 focus:outline-none"
        />
        <button className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-coral px-4 font-semibold text-white hover:bg-coral-deep">
          {saved ? <Check weight="bold" className="h-4 w-4" /> : null}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </form>
  );
}

export function MeView({ catalog }: { catalog: Game[] }) {
  const p = usePlayer();
  const s = streak(p);
  const { lv, into } = level(p.xp);
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
  const find = (slug: string) => catalog.find((g) => g.slug === slug);
  const recents = p.recents.map(find).filter(Boolean) as Game[];
  const liked = Object.entries(p.liked).filter(([, v]) => v === 1).map(([k]) => find(k)).filter(Boolean) as Game[];

  return (
    <div className="space-y-10">
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-[22px] border border-line bg-surface p-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-coral/15 font-display text-2xl font-bold uppercase text-coral">{(p.name || "G").slice(0, 1)}</div>
            <div>
              <h1 className="font-display text-2xl font-bold">{p.name || "Guest player"}</h1>
              <p className="text-sm text-muted">Your progress is saved in this browser.</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-ink/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted"><Lightning weight="fill" className="h-4 w-4 text-teal" /> Level</div>
              <div className="mt-1 font-display text-3xl font-bold">{lv}</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised"><div className="h-full bg-teal" style={{ width: `${into}%` }} /></div>
              <div className="mt-1 text-xs text-muted">{p.xp} XP total · {100 - into} to next level</div>
            </div>
            <div className="rounded-xl border border-line bg-ink/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted"><Fire weight="fill" className="h-4 w-4 text-gold" /> Streak</div>
              <div className="mt-1 font-display text-3xl font-bold">{s.count} days</div>
              <div className="mt-1 text-xs text-muted">{s.doneToday ? "Kept today" : "Finish a round today to keep it"}</div>
            </div>
            <div className="rounded-xl border border-line bg-ink/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted"><ThumbsUp weight="fill" className="h-4 w-4 text-violet" /> Liked</div>
              <div className="mt-1 font-display text-3xl font-bold">{liked.length}</div>
              <div className="mt-1 text-xs text-muted">games</div>
            </div>
          </div>
          <NameForm />
          <div className="mt-6">
            <div className="mb-2 text-sm font-semibold">Last 14 days</div>
            <div className="flex gap-1.5">
              {days.map((d) => (
                <div key={d} title={d} className={`h-8 flex-1 rounded-md ${p.days.includes(d) ? "bg-gold" : "bg-raised"}`} />
              ))}
            </div>
          </div>
        </section>
        <DailyQuests />
      </div>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Recently played</h2>
        {recents.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{recents.map((g) => <GameCard key={g.slug} game={g} />)}</div>
        ) : (
          <p className="text-muted">Nothing yet. Games you open will show up here.</p>
        )}
      </section>
      {liked.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-xl font-bold">Liked games</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{liked.map((g) => <GameCard key={g.slug} game={g} />)}</div>
        </section>
      )}
    </div>
  );
}
