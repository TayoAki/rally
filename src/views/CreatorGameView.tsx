"use client";

import { useEffect, useState } from "react";
import Link from "@/components/AppLink";
import { CreatorPlayer } from "@/components/CreatorPlayer";
import { API_URL, fetchCreatorGame, type CreatorGame } from "@/lib/creators";

export function CreatorGameView({ id }: { id: string | null }) {
  const [state, setState] = useState<"loading" | "missing" | "ready">("loading");
  const [data, setData] = useState<{ game: CreatorGame; leaderboard: number[] } | null>(null);

  useEffect(() => {
    if (!id || !API_URL) {
      setState("missing");
      return;
    }
    let live = true;
    fetchCreatorGame(id)
      .then((d) => {
        if (!live) return;
        if (d) {
          setData(d);
          setState("ready");
          document.title = `${d.game.title} — Play on Rally`;
        } else setState("missing");
      })
      .catch(() => live && setState("missing"));
    return () => {
      live = false;
    };
  }, [id]);

  if (state === "loading") return <div className="aspect-video w-full animate-pulse rounded-[18px] border border-line bg-surface" />;
  if (state === "missing" || !data)
    return (
      <div className="rounded-[18px] border border-line bg-surface p-10 text-center">
        <h1 className="font-display text-2xl font-bold">Game not found</h1>
        <p className="mt-2 text-muted">This link may be mistyped, or the game was removed.</p>
        <Link href="/" className="mt-4 inline-flex h-10 items-center rounded-full bg-coral px-5 font-semibold text-white">Back to Rally</Link>
      </div>
    );
  return (
    <div className="space-y-4">
      <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-text">Home</Link> / <span>Creators</span> / <span className="text-text">{data.game.title}</span>
      </nav>
      <CreatorPlayer game={data.game} leaderboard={data.leaderboard} />
    </div>
  );
}
