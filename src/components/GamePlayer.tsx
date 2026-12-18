"use client";

import Link from "@/components/AppLink";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play, ThumbsUp, ThumbsDown, ShareNetwork, CornersOut, WarningCircle, ArrowsClockwise, Lightning, Check, Trophy,
} from "@phosphor-icons/react/dist/ssr";
import type { Game } from "@/lib/catalog";
import { finishRound, rate, usePlayer, visitGame } from "@/lib/store";
import { GameArt } from "./GameArt";

const GAMES = {
  orbit: dynamic(() => import("@/games/OrbitDash"), { ssr: false }),
  merge: dynamic(() => import("@/games/MergeStack"), { ssr: false }),
  snake: dynamic(() => import("@/games/NeonSnake"), { ssr: false }),
};

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

export function GamePlayer({ game, recs }: { game: Game; recs: Game[] }) {
  const p = usePlayer();
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ score: number; xp: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [reported, setReported] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const Comp = game.playable ? GAMES[game.playable] : null;

  useEffect(() => {
    visitGame(game.slug, game.multiplayer !== "solo");
  }, [game.slug, game.multiplayer]);

  const onOver = useCallback(
    (score: number) => {
      const xp = finishRound(game.slug, score, !!game.original);
      setResult({ score, xp });
      setPhase("over");
    },
    [game.slug, game.original],
  );

  const vote = p.liked[game.slug];
  const best = p.best[game.slug];

  const invite = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${Math.random().toString(36).slice(2, 8)}`);
    } catch {
      /* clipboard blocked */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div ref={frame} className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] sm:aspect-video border border-line bg-black">
        {phase === "playing" && Comp ? (
          <Comp key={round} onOver={onOver} />
        ) : (
          <>
            <GameArt game={game} large />
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
          </>
        )}

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="font-display text-3xl font-bold text-white md:text-4xl">{game.title}</div>
            {Comp ? (
              <button
                autoFocus
                onClick={() => {
                  setRound((r) => r + 1);
                  setPhase("playing");
                }}
                className="inline-flex h-14 items-center gap-2 rounded-full bg-coral px-8 text-lg font-semibold text-white shadow-[0_0_0_1px_rgba(255,92,77,0.45)] transition hover:bg-coral-deep"
              >
                <Play weight="fill" className="h-6 w-6" /> Play now
              </button>
            ) : (
              <div className="max-w-md rounded-2xl border border-white/15 bg-black/50 px-5 py-4 text-sm text-white/85">
                Demo listing: this game isn&apos;t playable in the prototype. Try a Rally Original like{" "}
                {recs.filter((r) => r.playable).slice(0, 1).map((r) => (
                  <Link key={r.slug} href={`/game/${r.slug}/`} className="font-semibold text-teal underline-offset-2 hover:underline">
                    {r.title}
                  </Link>
                ))}
                .
              </div>
            )}
            {best !== undefined && <div className="text-sm text-white/70">Your best: {best}</div>}
          </div>
        )}

        {phase === "over" && result && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="toast-in w-full max-w-lg rounded-[18px] border border-line bg-surface/95 p-5 text-center backdrop-blur">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Round over</div>
              <div className="font-display text-5xl font-bold">{result.score}</div>
              <div className="mt-1 flex items-center justify-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1 font-bold text-gold"><Lightning weight="fill" className="h-4 w-4" /> +{result.xp} XP</span>
                {best === result.score && result.score > 0 && <span className="inline-flex items-center gap-1 font-semibold text-teal"><Trophy weight="fill" className="h-4 w-4" /> New best</span>}
              </div>
              <button
                onClick={() => {
                  setRound((r) => r + 1);
                  setPhase("playing");
                }}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-coral px-6 font-semibold text-white transition hover:bg-coral-deep"
              >
                <ArrowsClockwise weight="bold" className="h-5 w-5" /> Play again
              </button>
              <div className="mt-5 text-left text-xs font-semibold uppercase tracking-wider text-muted">Up next</div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {recs.slice(0, 3).map((r) => (
                  <Link key={r.slug} href={`/game/${r.slug}/`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-line">
                    <GameArt game={r} />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5 pt-5 text-left text-[11px] font-semibold text-white">{r.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="mr-auto min-w-0">
          <h1 className="font-display text-2xl font-bold leading-tight">{game.title}</h1>
          <div className="text-[13px] text-muted">by {game.developer}</div>
        </div>
        <button onClick={() => rate(game.slug, 1)} aria-pressed={vote === 1} className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition ${vote === 1 ? "border-teal/50 bg-teal/15 text-teal" : "border-line bg-raised text-muted hover:text-text"}`}>
          <ThumbsUp weight={vote === 1 ? "fill" : "bold"} className="h-4 w-4" /> {fmt(game.likes + (vote === 1 ? 1 : 0))}
        </button>
        <button onClick={() => rate(game.slug, -1)} aria-pressed={vote === -1} className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition ${vote === -1 ? "border-danger/50 bg-danger/15 text-danger" : "border-line bg-raised text-muted hover:text-text"}`}>
          <ThumbsDown weight={vote === -1 ? "fill" : "bold"} className="h-4 w-4" /> {fmt(game.dislikes + (vote === -1 ? 1 : 0))}
        </button>
        {game.multiplayer !== "solo" && (
          <button onClick={invite} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-violet/40 bg-violet/15 px-3 text-[13px] font-semibold text-violet transition hover:bg-violet/25">
            {copied ? <Check weight="bold" className="h-4 w-4" /> : <ShareNetwork weight="bold" className="h-4 w-4" />}
            {copied ? "Room link copied" : "Invite friends"}
          </button>
        )}
        <button onClick={() => frame.current?.requestFullscreen?.()} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-raised px-3 text-[13px] font-semibold text-muted transition hover:text-text">
          <CornersOut weight="bold" className="h-4 w-4" /> Fullscreen
        </button>
        <button onClick={() => setReported(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-muted transition hover:text-text">
          <WarningCircle weight="bold" className="h-4 w-4" /> {reported ? "Thanks, reported" : "Report a bug"}
        </button>
      </div>
    </div>
  );
}

export function YourBest({ slug }: { slug: string }) {
  const p = usePlayer();
  const b = p.best[slug];
  return (
    <li className="flex items-center gap-3 py-2 text-sm text-teal">
      <span className="w-6 text-center font-display font-bold">—</span>
      <span className="font-medium">You</span>
      <span className="ml-auto font-display font-semibold tabular-nums">{b ?? "Play a round"}</span>
    </li>
  );
}
