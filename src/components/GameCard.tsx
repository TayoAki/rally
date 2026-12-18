import Link from "@/components/AppLink";
import { Users, FloppyDisk, Star } from "@phosphor-icons/react/dist/ssr";
import { isNew, rating, type Game } from "@/lib/catalog";
import { GameArt } from "./GameArt";

export function GameCard({
  game,
  size = "md",
  className = "",
}: {
  game: Game;
  size?: "md" | "lg" | "row";
  className?: string;
}) {
  const large = size === "lg";
  const stars = rating(game);
  const fresh = isNew(game);
  return (
    <Link
      href={game.href}
      className={`group relative block overflow-hidden rounded-[14px] border border-line bg-surface transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] ${
        size === "row" ? "aspect-[4/3] w-[200px] shrink-0 sm:w-[220px]" : large ? "min-h-[240px]" : "aspect-[4/3]"
      } ${className}`}
    >
      <GameArt game={game} large={large} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 pt-10">
        <div className={`font-display font-bold leading-tight text-white ${large ? "text-2xl" : "text-[15px]"}`}>
          {game.title}
        </div>
        <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-white/75">
          {stars !== null && (
            <span className="inline-flex items-center gap-0.5">
              <Star weight="fill" className="h-3 w-3 text-gold" />
              {stars.toFixed(1)}
            </span>
          )}
          {game.multiplayer !== "solo" && (
            <span className="inline-flex items-center gap-0.5 text-violet">
              <Users weight="bold" className="h-3 w-3" />
              {game.multiplayer === "co-op" ? "Co-op" : "Versus"}
            </span>
          )}
          {game.saves && (
            <span className="inline-flex items-center gap-0.5 text-teal">
              <FloppyDisk weight="bold" className="h-3 w-3" />
              Saves
            </span>
          )}
          {large && <span className="ml-auto text-white/60">{game.developer}</span>}
        </div>
      </div>
      {(fresh || game.original) && (
        <div className="absolute right-2 top-2 flex gap-1">
          {game.original && (
            <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">
              Original
            </span>
          )}
          {fresh && (
            <span className="rounded-full bg-coral px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              New
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
