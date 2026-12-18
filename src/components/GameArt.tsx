import {
  Planet, SquaresFour, WaveSine, Sword, Crown, Cards, Car, SoccerBall, PuzzlePiece, CastleTurret,
  Rocket, Ghost, Fish, Tree, Lightning, Target, Boat, Wall, Diamond, Mountains, Pizza, Skull,
  Snowflake, DiceFive, Basketball, TextAa, Factory, Shield, Flag, Bug,
} from "@phosphor-icons/react/dist/ssr";
import type { Game, IconKey } from "@/lib/catalog";

export const ICONS: Record<IconKey, typeof Planet> = {
  planet: Planet, squares: SquaresFour, snake: WaveSine, sword: Sword, crown: Crown, cards: Cards,
  car: Car, soccer: SoccerBall, puzzle: PuzzlePiece, castle: CastleTurret, rocket: Rocket, ghost: Ghost,
  fish: Fish, tree: Tree, lightning: Lightning, target: Target, boat: Boat, bricks: Wall, diamond: Diamond,
  mountains: Mountains, pizza: Pizza, skull: Skull, snow: Snowflake, dice: DiceFive, basketball: Basketball,
  textaa: TextAa, factory: Factory, shield: Shield, flag: Flag, bug: Bug,
};

/** Procedural cover art: gradient, dot pattern, oversized icon. No external images. */
export function GameArt({ game, large = false }: { game: Pick<Game, "icon" | "colors" | "thumb" | "genre" | "title">; large?: boolean }) {
  const Icon = ICONS[game.icon];
  const [c1, c2] = game.colors;
  if (game.thumb)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={game.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
    );
  return (
    <div
      className="absolute inset-0 overflow-hidden transition-transform duration-300 group-hover:scale-[1.04]"
      style={{ background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)` }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(circle at 50% 50%, #ffffff 1px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />
      <Icon
        weight="duotone"
        className="absolute text-white/90 drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
        style={{
          width: large ? "46%" : "52%",
          height: large ? "46%" : "52%",
          right: "-6%",
          bottom: "-4%",
          transform: "rotate(-12deg)",
        }}
      />
      <div className="absolute left-3 top-3 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
        {game.genre === "io" ? ".io" : game.genre}
      </div>
    </div>
  );
}
