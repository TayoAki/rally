"use client";

import { useMemo, useState } from "react";
import { rating, type Game } from "@/lib/catalog";
import { GameCard } from "./GameCard";

type Sort = "popular" | "new" | "rating";
const LENGTHS = [
  { key: "short", label: "Under 5 min", test: (g: Game) => g.minutes < 5 },
  { key: "mid", label: "5–15 min", test: (g: Game) => g.minutes >= 5 && g.minutes <= 15 },
  { key: "long", label: "15+ min", test: (g: Game) => g.minutes > 15 },
];
const MODES: Game["multiplayer"][] = ["solo", "co-op", "versus"];
const INPUTS: Game["input"][number][] = ["keyboard", "mouse", "touch"];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-full border px-3 py-1.5 text-[13px] font-medium capitalize transition ${
        on ? "border-teal/60 bg-teal/15 text-teal" : "border-line bg-surface text-muted hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}

export function CategoryBrowser({ games }: { games: Game[] }) {
  const [sort, setSort] = useState<Sort>("popular");
  const [len, setLen] = useState<string | null>(null);
  const [mode, setMode] = useState<Game["multiplayer"] | null>(null);
  const [input, setInput] = useState<Game["input"][number] | null>(null);
  const [saves, setSaves] = useState(false);

  const list = useMemo(() => {
    let l = games.filter(
      (g) =>
        (!len || LENGTHS.find((x) => x.key === len)!.test(g)) &&
        (!mode || g.multiplayer === mode) &&
        (!input || g.input.includes(input)) &&
        (!saves || g.saves),
    );
    l = [...l].sort((a, b) =>
      sort === "rating"
        ? (rating(b) ?? 0) - (rating(a) ?? 0) || b.likes - a.likes
        : sort === "new"
          ? Date.parse(b.createdAt) - Date.parse(a.createdAt)
          : b.plays7d - a.plays7d || b.plays - a.plays,
    );
    return l;
  }, [games, sort, len, mode, input, saves]);

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Session length</div>
          <div className="flex flex-wrap gap-2">
            {LENGTHS.map((l) => (
              <Chip key={l.key} on={len === l.key} onClick={() => setLen(len === l.key ? null : l.key)}>{l.label}</Chip>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Players</div>
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <Chip key={m} on={mode === m} onClick={() => setMode(mode === m ? null : m)}>{m}</Chip>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Input</div>
          <div className="flex flex-wrap gap-2">
            {INPUTS.map((m) => (
              <Chip key={m} on={input === m} onClick={() => setInput(input === m ? null : m)}>{m}</Chip>
            ))}
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={saves} onChange={(e) => setSaves(e.target.checked)} className="h-4 w-4 accent-[#2ed3b7]" />
          Saves progress
        </label>
      </div>
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-sm text-muted">{list.length} games</span>
          <div className="flex rounded-full border border-line bg-surface p-1 text-[13px] font-semibold">
            {(["popular", "new", "rating"] as Sort[]).map((s) => (
              <button key={s} onClick={() => setSort(s)} className={`rounded-full px-3 py-1 capitalize transition ${sort === s ? "bg-raised text-text" : "text-muted hover:text-text"}`}>
                {s === "rating" ? "Top rated" : s}
              </button>
            ))}
          </div>
        </div>
        {list.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
            {list.map((g) => <GameCard key={g.slug} game={g} />)}
          </div>
        ) : (
          <div className="rounded-[18px] border border-dashed border-line p-10 text-center text-muted">No games match these filters. Try removing one.</div>
        )}
      </div>
    </div>
  );
}
