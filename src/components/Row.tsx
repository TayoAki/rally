"use client";

import { useRef } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import type { Game } from "@/lib/catalog";
import { GameCard } from "./GameCard";

export function Row({
  title,
  sub,
  games,
  id,
}: {
  title: string;
  sub?: string;
  games: Game[];
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  if (!games.length) return null;
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {sub && <p className="text-[13px] text-muted">{sub}</p>}
        </div>
        <div className="hidden gap-1.5 sm:flex">
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className="grid h-8 w-8 place-items-center rounded-full border border-line bg-raised text-muted transition hover:text-text">
            <CaretLeft weight="bold" className="h-4 w-4" />
          </button>
          <button aria-label="Scroll right" onClick={() => scroll(1)} className="grid h-8 w-8 place-items-center rounded-full border border-line bg-raised text-muted transition hover:text-text">
            <CaretRight weight="bold" className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {games.map((g) => (
          <GameCard key={g.slug} game={g} size="row" />
        ))}
      </div>
    </section>
  );
}
