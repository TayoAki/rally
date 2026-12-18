"use client";

import { useEffect, useState } from "react";
import { Fire, CheckCircle, Circle, Clock } from "@phosphor-icons/react/dist/ssr";
import type { Game } from "@/lib/catalog";
import { QUESTS, level, questProgress, streak, usePlayer } from "@/lib/store";
import { Row } from "./Row";

function useResetIn() {
  const [label, setLabel] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setUTCHours(24, 0, 0, 0);
      const m = Math.max(0, Math.round((end.getTime() - now.getTime()) / 60000));
      setLabel(`${Math.floor(m / 60)}h ${m % 60}m`);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return label;
}

export function DailyQuests() {
  const p = usePlayer();
  const prog = questProgress(p);
  const s = streak(p);
  const { lv, into } = level(p.xp);
  const reset = useResetIn();
  return (
    <div className="rounded-[18px] border border-line bg-surface/90 p-5 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Daily quests</div>
          <div className="mt-0.5 font-display text-lg font-bold">Keep your streak alive</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 text-sm font-bold text-gold">
          <Fire weight="fill" className={`h-4 w-4 ${s.doneToday ? "" : "flame-pulse"}`} />
          {s.count}
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {QUESTS.map((q, i) => {
          const done = prog[i] >= q.target;
          return (
            <li key={q.key}>
              <div className="flex items-center gap-2 text-sm">
                {done ? <CheckCircle weight="fill" className="h-5 w-5 text-teal" /> : <Circle className="h-5 w-5 text-muted" />}
                <span className={done ? "text-muted line-through" : ""}>{q.label}</span>
                <span className="ml-auto whitespace-nowrap text-xs font-bold text-gold">+{q.xp} XP</span>
              </div>
              <div className="ml-7 mt-1.5 h-1.5 overflow-hidden rounded-full bg-raised">
                <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${(prog[i] / q.target) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> Quests reset in {reset || "—"}
        </span>
        <span>
          Level {lv} · {into}/100 XP
        </span>
      </div>
    </div>
  );
}

export function ContinuePlaying({ catalog }: { catalog: Game[] }) {
  const p = usePlayer();
  const games = p.recents.map((s) => catalog.find((g) => g.slug === s)).filter(Boolean) as Game[];
  if (!games.length) return null;
  return <Row title="Continue playing" sub="Your progress is saved on this device" games={games} />;
}
