export type Genre =
  | "io"
  | "action"
  | "strategy"
  | "idle"
  | "puzzle"
  | "racing"
  | "card"
  | "sports"
  | "word";

export type IconKey =
  | "planet" | "squares" | "snake" | "sword" | "crown" | "cards" | "car" | "soccer"
  | "puzzle" | "castle" | "rocket" | "ghost" | "fish" | "tree" | "lightning" | "target"
  | "boat" | "bricks" | "diamond" | "mountains" | "pizza" | "skull" | "snow" | "dice"
  | "basketball" | "textaa" | "factory" | "shield" | "flag" | "bug";

export interface Game {
  slug: string;
  title: string;
  developer: string;
  genre: Genre;
  icon: IconKey;
  colors: [string, string];
  rating: number;
  likes: number;
  dislikes: number;
  minutes: number; // average session length
  multiplayer: "solo" | "co-op" | "versus";
  saves: boolean;
  input: ("keyboard" | "mouse" | "touch")[];
  updated: string; // "Dec 2026"
  trending?: number;
  isNew?: boolean;
  original?: boolean;
  seasonal?: boolean;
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

type Row = [
  slug: string, title: string, dev: string, genre: Genre, icon: IconKey, c1: string, c2: string,
  rating: number, likes: number, minutes: number, mp: Game["multiplayer"], saves: boolean,
  flags: string, blurb: string,
];

// flags: t<n> = trending rank, n = new, o = Rally Original, s = seasonal, p:<kind> = playable
const ROWS: Row[] = [
  ["orbit-dash", "Orbit Dash", "Rally Originals", "action", "planet", "#FF5C4D", "#7A1FA2", 4.7, 18200, 6, "solo", true, "t1 o p:orbit", "Hold to jump between orbits and dodge the meteor belt. How long can you last?"],
  ["merge-stack", "Merge Stack", "Rally Originals", "puzzle", "squares", "#2ED3B7", "#1B4D8C", 4.6, 15400, 9, "solo", true, "t3 o p:merge", "Slide and merge numbered tiles. Reach 256, then keep going."],
  ["neon-snake", "Neon Snake", "Rally Originals", "action", "snake", "#8B7CFF", "#0F7A5C", 4.5, 12100, 5, "solo", true, "t6 o n p:snake", "The classic, rebuilt for touch and keyboard with a glowing grid."],
  ["hexfront-io", "Hexfront.io", "Quarry Lane", "io", "flag", "#FF8A3D", "#B3122E", 4.6, 22400, 18, "versus", true, "t2", "Claim hex tiles, cut off rivals and hold the map in 50-player rounds."],
  ["skyforge-tactics", "Skyforge Tactics", "Ninefold", "strategy", "castle", "#5B8CFF", "#22305E", 4.8, 9700, 26, "versus", true, "t4", "Turn-based island battles with a weekly ranked season."],
  ["tiny-tycoon", "Tiny Tycoon", "Paperkite", "idle", "factory", "#FFC23D", "#B5562B", 4.4, 13300, 21, "solo", true, "t5", "Grow a corner shop into a city-wide empire, even while you're away."],
  ["drift-district", "Drift District", "Low Orbit Co", "racing", "car", "#FF4D6A", "#3A1F6E", 4.5, 11800, 12, "versus", false, "t7", "Tight streets, ghost races and a leaderboard for every corner."],
  ["deckbound", "Deckbound", "Ninefold", "card", "cards", "#2ED3B7", "#3D2C8D", 4.7, 8600, 24, "solo", true, "t8", "Build a deck, climb the tower, unlock new heroes."],
  ["goal-rush", "Goal Rush", "Kickflip Labs", "sports", "soccer", "#3DDC84", "#0B5D3B", 4.3, 10200, 8, "versus", false, "t9", "One-touch football. Quick matches against friends or random players."],
  ["wordsmithy", "Wordsmithy", "Paperkite", "word", "textaa", "#FFB4A2", "#6D3B9E", 4.6, 7400, 7, "solo", true, "t10", "A new five-letter puzzle every day, plus an endless practice mode."],
  ["blob-arena-io", "Blob Arena.io", "Quarry Lane", "io", "target", "#7CF0D6", "#1E6091", 4.2, 16800, 14, "versus", false, "", "Eat, grow, split. Simple to learn, endless to master."],
  ["castle-keep", "Castle Keep", "Brightmoor", "strategy", "shield", "#C9A227", "#4A2A0A", 4.5, 6200, 30, "co-op", true, "", "Defend your keep with friends across wave after wave."],
  ["pixel-quarry", "Pixel Quarry", "Brightmoor", "idle", "diamond", "#6EE7F9", "#3730A3", 4.4, 5900, 20, "solo", true, "n", "Dig deeper, find rarer gems, automate the mine."],
  ["rocket-relay", "Rocket Relay", "Low Orbit Co", "action", "rocket", "#FF7A59", "#2B2D6E", 4.1, 4800, 6, "co-op", false, "n", "Pass the rocket between friends before the fuel runs out."],
  ["haunt-house", "Haunt House", "Glimmerworks", "puzzle", "ghost", "#A78BFA", "#1F1B3A", 4.3, 5300, 15, "solo", true, "", "Room-escape puzzles in a house that rearranges itself."],
  ["reef-rush", "Reef Rush", "Kickflip Labs", "action", "fish", "#38BDF8", "#0E4F6E", 4.0, 3900, 5, "solo", false, "", "Dart through the reef, collect pearls, avoid the eels."],
  ["grove-garden", "Grove Garden", "Paperkite", "idle", "tree", "#86EFAC", "#14532D", 4.5, 7100, 16, "solo", true, "", "A calm garden that grows while you're away."],
  ["bolt-brawl", "Bolt Brawl", "Ninefold", "action", "lightning", "#FDE047", "#7C2D12", 4.4, 9100, 11, "versus", false, "", "Two-button arena fights with a ranked ladder."],
  ["harbor-run", "Harbor Run", "Low Orbit Co", "racing", "boat", "#22D3EE", "#164E63", 4.2, 4100, 9, "versus", false, "n", "Speedboat races through a busy harbor."],
  ["brick-break-pro", "Brick Break Pro", "Glimmerworks", "action", "bricks", "#FB923C", "#7F1D1D", 4.1, 6600, 7, "solo", true, "", "Breakout with power-ups and 200 hand-made levels."],
  ["summit-sprint", "Summit Sprint", "Kickflip Labs", "racing", "mountains", "#93C5FD", "#1E3A8A", 4.3, 5200, 8, "solo", false, "s", "Ski down procedurally generated slopes, dodge trees, catch air."],
  ["pizza-panic", "Pizza Panic", "Paperkite", "idle", "pizza", "#FCA5A5", "#9A3412", 4.0, 4400, 10, "solo", true, "", "Run a pizza truck through the lunchtime rush."],
  ["skull-cards", "Skull Cards", "Brightmoor", "card", "skull", "#E5E7EB", "#3F3F46", 4.4, 3700, 18, "versus", true, "n", "A bluffing card game for 2 to 6 players."],
  ["frostbite-fort", "Frostbite Fort", "Glimmerworks", "strategy", "snow", "#BAE6FD", "#1E40AF", 4.5, 4900, 22, "co-op", true, "s n", "Survive the winter season with your team. New map every week."],
  ["dice-duel", "Dice Duel", "Quarry Lane", "card", "dice", "#F472B6", "#581C87", 4.2, 3300, 6, "versus", false, "", "Fast dice battles. Best of five against anyone online."],
  ["hoop-heroes", "Hoop Heroes", "Kickflip Labs", "sports", "basketball", "#FDBA74", "#9A3412", 4.3, 6100, 7, "versus", false, "", "Two-on-two street basketball with friends."],
  ["crown-clash-io", "Crown Clash.io", "Quarry Lane", "io", "crown", "#FFD166", "#8D0801", 4.5, 11900, 16, "versus", true, "n", "Grab the crown and hold it while everyone hunts you."],
  ["sword-saga", "Sword Saga", "Ninefold", "action", "sword", "#F87171", "#1F2937", 4.6, 8800, 28, "co-op", true, "", "A co-op dungeon crawler with saved heroes and weekly raids."],
  ["word-ladder", "Word Ladder", "Glimmerworks", "word", "textaa", "#C4B5FD", "#312E81", 4.1, 2900, 6, "solo", true, "", "Change one letter at a time to reach the target word."],
  ["bug-hunt", "Bug Hunt", "Brightmoor", "puzzle", "bug", "#A3E635", "#365314", 4.0, 2600, 9, "solo", false, "", "Spot the hidden bugs in busy hand-drawn scenes."],
  ["snowball-siege", "Snowball Siege", "Kickflip Labs", "action", "snow", "#E0F2FE", "#0C4A6E", 4.4, 5800, 9, "versus", false, "s", "Team snowball fights in 4v4 rounds."],
  ["star-courier", "Star Courier", "Low Orbit Co", "strategy", "rocket", "#818CF8", "#111827", 4.3, 3600, 19, "solo", true, "", "Plan delivery routes across a growing galaxy."],
];

export const GAMES: Game[] = ROWS.map((r) => {
  const [slug, title, developer, genre, icon, c1, c2, rating, likes, minutes, multiplayer, saves, flags, blurb] = r;
  const f = flags.split(" ").filter(Boolean);
  const trending = f.find((x) => /^t\d+$/.test(x));
  const playable = f.find((x) => x.startsWith("p:"))?.slice(2) as Game["playable"];
  const input: Game["input"] = genre === "card" || genre === "idle" || genre === "strategy" ? ["mouse", "touch"] : ["keyboard", "mouse", "touch"];
  return {
    slug, title, developer, genre, icon, colors: [c1, c2], rating, likes,
    dislikes: Math.round(likes * (5 - rating) * 0.09),
    minutes, multiplayer, saves, input,
    updated: f.includes("n") ? "Dec 2026" : "Nov 2026",
    trending: trending ? Number(trending.slice(1)) : undefined,
    isNew: f.includes("n"),
    original: f.includes("o"),
    seasonal: f.includes("s"),
    playable,
    blurb,
  };
});

export const bySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
export const genreLabel = (g: Genre) => GENRES.find((x) => x.key === g)?.label ?? g;
export const trendingTop = () => GAMES.filter((g) => g.trending).sort((a, b) => a.trending! - b.trending!);
export const inGenre = (g: Genre) => GAMES.filter((x) => x.genre === g);
export const similar = (game: Game, n = 6) =>
  GAMES.filter((g) => g.slug !== game.slug)
    .map((g) => ({ g, s: (g.genre === game.genre ? 3 : 0) + (g.multiplayer === game.multiplayer ? 1 : 0) + g.rating }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.g);

export const INTENTS = [
  { key: "friends", title: "Play with friends", sub: "Invite a link, start a room", filter: (g: Game) => g.multiplayer !== "solo" },
  { key: "ten", title: "10-minute games", sub: "Perfect for a lunch break", filter: (g: Game) => g.minutes <= 10 },
  { key: "saves", title: "Saves your progress", sub: "Pick up where you left off", filter: (g: Game) => g.saves && g.minutes >= 15 },
  { key: "climb", title: "Climb a leaderboard", sub: "Weekly ranked seasons", filter: (g: Game) => g.multiplayer === "versus" && g.rating >= 4.4 },
] as const;

export const TRENDING_SEARCHES = ["io games", "2 player", "snake", "idle", "card games", "racing", "word puzzle", "winter"];

export const FAQ = [
  { q: "Is Rally free?", a: "Yes. Every game is free to play in your browser. Ads keep it free, and they never play before your first round." },
  { q: "Do I need an account?", a: "No. You can play straight away. Signing in only saves your streak, XP and progress across devices." },
  { q: "Does Rally work on Chromebooks and phones?", a: "Yes. Every game is checked on desktop, Chromebook and mobile browsers before it goes live." },
  { q: "Is it safe for kids?", a: "Every game has a content rating, chat is moderated, and players under 13 get preset chat only." },
];
