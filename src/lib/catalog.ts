export type Genre = "io" | "action" | "strategy" | "idle" | "puzzle" | "racing" | "card" | "sports" | "word";

export type IconKey =
  | "planet" | "squares" | "snake" | "sword" | "crown" | "cards" | "car" | "soccer"
  | "puzzle" | "castle" | "rocket" | "ghost" | "fish" | "tree" | "lightning" | "target"
  | "boat" | "bricks" | "diamond" | "mountains" | "pizza" | "skull" | "snow" | "dice"
  | "basketball" | "textaa" | "factory" | "shield" | "flag" | "bug";

export interface Game {
  /** Rally Originals: their slug. API games: their 10-character id. */
  slug: string;
  /** Id used for events, votes and leaderboards ("o-<slug>" for originals). */
  statId: string;
  href: string;
  title: string;
  developer: string;
  genre: Genre;
  icon: IconKey;
  colors: [string, string];
  thumb: string | null;
  likes: number;
  dislikes: number;
  plays7d: number;
  plays: number;
  minutes: number;
  multiplayer: "solo" | "co-op" | "versus";
  saves: boolean;
  input: ("keyboard" | "mouse" | "touch")[];
  updatedAt: string; // ISO
  createdAt: string; // ISO
  original?: boolean;
  featured?: boolean;
  external?: boolean;
  madeWith?: string;
  playable?: "orbit" | "merge" | "snake";
  blurb: string;
}

export const GENRES: { key: Genre; label: string; icon: IconKey }[] = [
  { key: "io", label: ".io", icon: "target" },
  { key: "action", label: "Action", icon: "lightning" },
  { key: "strategy", label: "Strategy", icon: "castle" },
  { key: "idle", label: "Idle", icon: "factory" },
  { key: "puzzle", label: "Puzzle", icon: "puzzle" },
  { key: "racing", label: "Racing", icon: "car" },
  { key: "card", label: "Card", icon: "cards" },
  { key: "sports", label: "Sports", icon: "soccer" },
  { key: "word", label: "Word", icon: "textaa" },
];
export const genreLabel = (g: string) => GENRES.find((x) => x.key === g)?.label ?? g;
const genreIcon = (g: string): IconKey => GENRES.find((x) => x.key === g)?.icon ?? "puzzle";

/** The games that ship with Rally. Stats are filled in from the API. */
const ORIGINALS_BASE: Omit<Game, "likes" | "dislikes" | "plays7d" | "plays">[] = [
  {
    slug: "orbit-dash", statId: "o-orbit-dash", href: "/game/orbit-dash/", title: "Orbit Dash", developer: "Rally Originals", genre: "action",
    icon: "planet", colors: ["#FF5C4D", "#7A1FA2"], thumb: null, minutes: 6, multiplayer: "solo", saves: true,
    input: ["keyboard", "mouse", "touch"], updatedAt: "2026-12-18T00:00:00Z", createdAt: "2026-12-18T00:00:00Z", original: true,
    playable: "orbit", blurb: "Hold to jump between orbits and dodge the meteor belt. How long can you last?",
  },
  {
    slug: "merge-stack", statId: "o-merge-stack", href: "/game/merge-stack/", title: "Merge Stack", developer: "Rally Originals", genre: "puzzle",
    icon: "squares", colors: ["#2ED3B7", "#1B4D8C"], thumb: null, minutes: 9, multiplayer: "solo", saves: true,
    input: ["keyboard", "mouse", "touch"], updatedAt: "2026-12-18T00:00:00Z", createdAt: "2026-12-18T00:00:00Z", original: true,
    playable: "merge", blurb: "Slide and merge numbered tiles. Reach 256, then keep going.",
  },
  {
    slug: "neon-snake", statId: "o-neon-snake", href: "/game/neon-snake/", title: "Neon Snake", developer: "Rally Originals", genre: "action",
    icon: "snake", colors: ["#8B7CFF", "#0F7A5C"], thumb: null, minutes: 5, multiplayer: "solo", saves: true,
    input: ["keyboard", "mouse", "touch"], updatedAt: "2026-12-18T00:00:00Z", createdAt: "2026-12-18T00:00:00Z", original: true,
    playable: "snake", blurb: "The classic, rebuilt for touch and keyboard with a glowing grid.",
  },
];
export const ORIGINAL_SLUGS = ORIGINALS_BASE.map((o) => o.slug);
export const originalBase = (slug: string) => ORIGINALS_BASE.find((o) => o.slug === slug);

export interface ApiGame {
  id: string; title: string; description: string; how_to_play: string; genre: string; controls: string[]; minutes: number;
  multiplayer: "solo" | "co-op" | "versus"; saves: boolean; made_with: string; developer: string; status: string; listed: boolean;
  version: number; source: string; featured: boolean; thumb_url: string | null; external: boolean; play_url: string;
  likes: number; dislikes: number; plays_7d: number; plays: number; created_at: string; updated_at: string;
}
export interface StatBlock { plays_7d: number; plays: number; likes: number; dislikes: number }
export interface CatalogData { games: ApiGame[]; originals: Record<string, StatBlock>; season: { player: string; points: number }[]; promos?: import("./promos").Promos }

export function colorsFor(id: string): [string, string] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const a = h % 360;
  return [`hsl(${a} 85% 60%)`, `hsl(${(a + 50) % 360} 70% 32%)`];
}

export function fromApi(g: ApiGame): Game {
  const genre = (GENRES.some((x) => x.key === g.genre) ? g.genre : "action") as Genre;
  return {
    slug: g.id, statId: g.id, href: `/play/${g.id}/`, title: g.title, developer: g.developer, genre, icon: genreIcon(genre),
    colors: colorsFor(g.id), thumb: g.thumb_url, likes: g.likes, dislikes: g.dislikes, plays7d: g.plays_7d, plays: g.plays,
    minutes: g.minutes, multiplayer: g.multiplayer, saves: g.saves,
    input: (g.controls?.length ? g.controls : ["keyboard", "mouse", "touch"]) as Game["input"],
    updatedAt: g.updated_at, createdAt: g.created_at, featured: g.featured, external: g.external, madeWith: g.made_with, blurb: g.description,
    original: g.source === "studio",
  };
}

export function originals(stats: Record<string, StatBlock> = {}): Game[] {
  return ORIGINALS_BASE.map((o) => {
    const s = stats[o.statId] ?? { plays_7d: 0, plays: 0, likes: 0, dislikes: 0 };
    return { ...o, likes: s.likes, dislikes: s.dislikes, plays7d: s.plays_7d, plays: s.plays };
  });
}

export function buildCatalog(data: CatalogData | null): Game[] {
  return [...originals(data?.originals), ...(data?.games ?? []).map(fromApi)];
}

/* ---------- derived lists (all from real data) ---------- */

/** Rating out of 5 from votes, only once there are enough votes to mean something. */
export function rating(g: Pick<Game, "likes" | "dislikes">) {
  const n = g.likes + g.dislikes;
  return n >= 5 ? Math.round((1 + (4 * g.likes) / n) * 10) / 10 : null;
}
export const isNew = (g: Game) => Date.now() - Date.parse(g.createdAt) < 14 * 864e5 && !g.original;
export const trending = (games: Game[]) => games.filter((g) => g.plays7d > 0).sort((a, b) => b.plays7d - a.plays7d);
export const trendingRank = (games: Game[], g: Game) => {
  const i = trending(games).findIndex((x) => x.slug === g.slug);
  return i >= 0 && i < 20 ? i + 1 : null;
};
export const newest = (games: Game[]) => [...games].filter((g) => !g.original).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
export const recentlyUpdated = (games: Game[]) => [...games].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
export const inGenre = (games: Game[], g: Genre) => games.filter((x) => x.genre === g);
export const similar = (games: Game[], game: Game, n = 6) =>
  games
    .filter((g) => g.slug !== game.slug)
    .map((g) => ({ g, s: (g.genre === game.genre ? 3 : 0) + (g.multiplayer === game.multiplayer ? 1 : 0) + Math.log10(1 + g.plays7d) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.g);

export const INTENTS = [
  { key: "friends", title: "Play with friends", sub: "Invite a link, start a room", filter: (g: Game) => g.multiplayer !== "solo" },
  { key: "ten", title: "10-minute games", sub: "Perfect for a lunch break", filter: (g: Game) => g.minutes <= 10 },
  { key: "saves", title: "Saves your progress", sub: "Pick up where you left off", filter: (g: Game) => g.saves },
] as const;

export const FAQ = [
  { q: "Is Rally free?", a: "Yes. Every game is free to play in your browser. Ads keep it free, and they only appear at natural breaks, like between rounds." },
  { q: "Do I need an account?", a: "No. You can play straight away. Your streak, XP and scores are saved in this browser." },
  { q: "Does Rally work on Chromebooks and phones?", a: "Yes. Every game is checked on desktop, Chromebook and mobile browsers before it is listed." },
  { q: "Can I publish my own game?", a: "Yes. Build it with Claude and publish it through Rally Publish, or send us a link. Creators earn 70% of the ad revenue their games generate." },
];
