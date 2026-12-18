"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play, CornersOut, ShareNetwork, Check, Lightning, Trophy, EyeSlash, WarningCircle, Sparkle, Clock, Users,
} from "@phosphor-icons/react/dist/ssr";
import { creatorColors, type CreatorGame } from "@/lib/creators";
import { finishRound, markPlayed, usePlayer } from "@/lib/store";

export function CreatorPlayer({ game, leaderboard }: { game: CreatorGame; leaderboard: number[] }) {
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reported, setReported] = useState(false);
  const [lastRound, setLastRound] = useState<{ score: number; xp: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const p = usePlayer();
  const slug = `u-${game.id}`;
  const best = p.best[slug];
  const [c1, c2] = creatorColors(game.id);
  const origin = new URL(game.play_url).origin;

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== origin) return;
      const d = e.data as { source?: string; gameId?: string; type?: string; value?: number };
      if (d?.source !== "rally-sdk" || d.gameId !== game.id) return;
      if (d.type === "gameplay_start") markPlayed(slug);
      if (d.type === "round_end") {
        const score = Number(d.value) || 0;
        const xp = finishRound(slug, score, false);
        setLastRound({ score, xp });
        setTimeout(() => setLastRound(null), 4000);
      }
    };
    addEventListener("message", onMsg);
    return () => removeEventListener("message", onMsg);
  }, [game.id, origin, slug]);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
    } catch {
      /* clipboard blocked */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {!game.listed && (
        <div className="flex items-start gap-3 rounded-[14px] border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold">
          <EyeSlash weight="bold" className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <div className="font-semibold">Unlisted preview</div>
            <div className="text-gold/80">
              Only people with this link can play it. {game.status === "in_review" ? "It is waiting for review for the public catalog." : "The creator can request a public listing."}
            </div>
          </div>
        </div>
      )}

      <div ref={frame} className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] border border-line bg-black sm:aspect-video">
        {playing ? (
          <iframe
            src={game.play_url}
            title={game.title}
            className="absolute inset-0 h-full w-full"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock"
            allow="fullscreen; autoplay; gamepad"
          />
        ) : (
          <button onClick={() => setPlaying(true)} className="group absolute inset-0 flex flex-col items-center justify-center gap-4" style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}>
            <div className="absolute inset-0 bg-black/35" />
            <span className="relative font-display text-3xl font-bold text-white md:text-4xl">{game.title}</span>
            <span className="relative inline-flex h-14 items-center gap-2 rounded-full bg-coral px-8 text-lg font-semibold text-white shadow-[0_0_0_1px_rgba(255,92,77,0.45)] transition group-hover:bg-coral-deep">
              <Play weight="fill" className="h-6 w-6" /> Play now
            </span>
            {best !== undefined && <span className="relative text-sm text-white/80">Your best: {best}</span>}
          </button>
        )}
        {lastRound && (
          <div className="toast-in absolute right-3 top-3 flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-1.5 text-sm font-semibold">
            Round: {lastRound.score} <span className="inline-flex items-center gap-1 text-gold"><Lightning weight="fill" className="h-4 w-4" />+{lastRound.xp} XP</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto min-w-0">
          <h1 className="font-display text-2xl font-bold leading-tight">{game.title}</h1>
          <div className="text-[13px] text-muted">by {game.developer}</div>
        </div>
        <button onClick={share} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-violet/40 bg-violet/15 px-3 text-[13px] font-semibold text-violet transition hover:bg-violet/25">
          {copied ? <Check weight="bold" className="h-4 w-4" /> : <ShareNetwork weight="bold" className="h-4 w-4" />}
          {copied ? "Link copied" : "Share link"}
        </button>
        <button onClick={() => frame.current?.requestFullscreen?.()} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-raised px-3 text-[13px] font-semibold text-muted transition hover:text-text">
          <CornersOut weight="bold" className="h-4 w-4" /> Fullscreen
        </button>
        <button onClick={() => setReported(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-muted transition hover:text-text">
          <WarningCircle weight="bold" className="h-4 w-4" /> {reported ? "Thanks, reported" : "Report"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 text-[13px]">
        {game.made_with && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-1.5 font-semibold text-coral">
            <Sparkle weight="fill" className="h-4 w-4" /> Made with {game.made_with}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold capitalize">{game.genre === "io" ? ".io" : game.genre}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold">
          <Clock weight="bold" className="h-4 w-4 text-muted" /> ~{game.minutes} min sessions
        </span>
        {game.multiplayer !== "solo" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/10 px-3 py-1.5 font-semibold text-violet">
            <Users weight="bold" className="h-4 w-4" /> {game.multiplayer}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-semibold text-muted">Version {game.version}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-[18px] border border-line bg-surface p-5">
          <h2 className="font-display text-xl font-bold">About this game</h2>
          <p className="mt-2 text-[15px] leading-6 text-muted">{game.description}</p>
          {game.how_to_play && (
            <>
              <h3 className="mt-4 font-semibold">How to play</h3>
              <p className="mt-1 text-[15px] leading-6 text-muted">{game.how_to_play}</p>
            </>
          )}
        </div>
        <div className="rounded-[18px] border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Top scores</h2>
            <Trophy weight="duotone" className="h-6 w-6 text-gold" />
          </div>
          {leaderboard.length ? (
            <ol className="mt-3 divide-y divide-line">
              {leaderboard.slice(0, 8).map((s, i) => (
                <li key={i} className="flex items-center gap-3 py-2 text-sm">
                  <span className={`w-6 text-center font-display font-bold ${i < 3 ? "text-gold" : "text-muted"}`}>{i + 1}</span>
                  <span className="text-muted">Player</span>
                  <span className="ml-auto font-display font-semibold tabular-nums">{s.toLocaleString("en-US")}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted">No scores yet. Finish a round to set the first one.</p>
          )}
        </div>
      </div>
    </div>
  );
}
