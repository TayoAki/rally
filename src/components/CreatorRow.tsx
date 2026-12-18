"use client";

import { useEffect, useState } from "react";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import Link from "./AppLink";
import { creatorColors, fetchLiveCreatorGames, type CreatorGame } from "@/lib/creators";

/** Live games published by creators through the Rally Publish MCP. Hidden when there are none. */
export function CreatorRow() {
  const [games, setGames] = useState<CreatorGame[]>([]);
  useEffect(() => {
    fetchLiveCreatorGames().then(setGames);
  }, []);
  if (!games.length) return null;
  return (
    <section id="creators" className="scroll-mt-20">
      <div className="mb-3">
        <h2 className="font-display text-xl font-bold">New from creators</h2>
        <p className="text-[13px] text-muted">Built with Claude and published through Rally Publish</p>
      </div>
      <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {games.map((g) => {
          const [c1, c2] = creatorColors(g.id);
          return (
            <Link key={g.id} href={`/u/?g=${g.id}`} className="group relative block aspect-[4/3] w-[200px] shrink-0 overflow-hidden rounded-[14px] border border-line transition hover:-translate-y-0.5 hover:border-white/20 sm:w-[220px]">
              <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.04]" style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }} />
              <div className="absolute left-3 top-3 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{g.genre === "io" ? ".io" : g.genre}</div>
              <Sparkle weight="duotone" className="absolute -bottom-2 -right-2 h-24 w-24 rotate-[-12deg] text-white/80" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 pt-10">
                <div className="font-display text-[15px] font-bold leading-tight text-white">{g.title}</div>
                <div className="mt-1 text-[11px] font-medium text-white/75">by {g.developer}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
