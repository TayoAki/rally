# Rally — Complete Site Specification

> Built with the `/site-clone` workflow (scrape → spec → build), changed in one way: the scrape was used to
> **inventory features and UX patterns** across six portals, not to copy any one site's brand, copy, art or code.
> Everything visual here (name, colors, type, art, copy) is original. "Rally" is a placeholder brand name.

Scraped 2026-12-18 (raw HTML of home and game pages): crazygames.com, poki.com, coolmathgames.com, playhop.com, y8.com, itch.io/games/html5.
Strategy source: the "Web game platform blueprint" doc (mid-core / multiplayer / "come back daily" wedge, open developer deal, data-driven ranking).

---

## 1. Project Overview

- **Product:** Rally — "Games worth coming back to."
- **Tagline:** Free browser games with progress that follows you. No download, no login to start.
- **What it does:** A curated web-game portal built around multiplayer and mid-core games, cross-game streaks, quests and XP, and an open developer deal.
- **Tech stack:** Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4, Phosphor Icons, Fontsource (Space Grotesk + Inter). No backend: player state (streak, XP, quests, recents, likes) lives in `localStorage` for the prototype.

### 1.1 Best-feature map (what we took from whom)

| # | Feature | Seen on | Evidence from scrape | Rally implementation |
|---|---|---|---|---|
| 1 | Persistent left sidebar: Home, Recent, New, Trending, Updated, Originals, Multiplayer, Leaderboards + genres | CrazyGames | aria-labels "Open/Close sidebar", "Hot Games", "Updated", "Originals", "Leaderboards" | `Sidebar` with the same IA, plus "Saves progress" and "10-minute games" intent links |
| 2 | Intent rows ("Play with friends", "Challenge yourself", "Games to relax") | Poki | h3s on home page | `IntentRows`: "Play with friends", "10-minute games", "Saves your progress", "Climb a leaderboard" |
| 3 | Mosaic grid with featured large tiles | Poki | home grid, chevron carousels | `MosaicGrid`: 2×2 featured tiles mixed into 1×1 tiles |
| 4 | Game page trust strip: rating, "Trending #N", "Updated <month>", like/dislike, Report a bug | Poki | aria "Rating: 4.4", "Trending: #15", "updated: Dec 2026", buttons Like/Dislike/Report a bug | `GameMeta` + `GameActions` |
| 5 | Game page SEO body: How to play, Features, More like this, More by this developer, Related categories, FAQ | Poki | h2s on Chess Pro page | `GameDetails` sections in that order + FAQ JSON-LD |
| 6 | "New This Week" and numbered "Top 10" | Coolmath | h2s "New This Week", "Top 10" | `NewThisWeek` row + `TopTen` ranked list |
| 7 | Seasonal collections | Coolmath | h2 "Christmas Games" | `SeasonalCollection` ("Winter Season") |
| 8 | Missions / quest-complete toasts, platform currency | Playhop | CSS chunks `MissionCompletedNotificationLayer`, `BalanceRefill` | `DailyQuests` card + `QuestToast` + XP instead of paid currency |
| 9 | "Top Picks for You" + trending search chips | Y8 | h2 "Top Picks for You", links `search?q=slope…` | `ForYou` row (based on recents) + `TrendingSearches` chips |
| 10 | Faceted filters: input method, average session length, multiplayer features, accessibility | itch.io | filter buttons on /games/html5 | `CategoryFilters` on category pages |
| 11 | Per-game leaderboards | CrazyGames | /leaderboards link | `Leaderboard` on game page + weekly season board on home |
| 12 | Developer portal entry | Poki, Coolmath, CrazyGames | developers.* links | `/developers` page with the open deal (70%, non-exclusive) and dashboard preview |

What we deliberately did **not** take: sign-in walls, app-install upsells, exclusivity language, heavy pre-roll ads.

---

## 2. Design Tokens

### 2.1 Color Palette (dark UI — games read better on dark, and it matches the evening/lunch-break use)

| Token | CSS variable | Hex |
|---|---|---|
| Background | `--color-ink` | `#0D1017` |
| Surface | `--color-surface` | `#151A24` |
| Surface raised | `--color-raised` | `#1D2330` |
| Border | `--color-line` | `#2A3242` |
| Text | `--color-text` | `#F3F5F9` |
| Text muted | `--color-muted` | `#98A2B5` |
| Brand (Rally Coral) | `--color-coral` | `#FF5C4D` |
| Brand hover | `--color-coral-deep` | `#E8473A` |
| Secondary (Signal Teal) | `--color-teal` | `#2ED3B7` |
| Streak / XP (Ember Gold) | `--color-gold` | `#FFC23D` |
| Multiplayer (Violet) | `--color-violet` | `#8B7CFF` |
| Danger | `--color-danger` | `#FF4D6A` |

Gradients (verbatim):
- Hero glow: `radial-gradient(60% 80% at 15% 0%, rgba(255,92,77,0.22) 0%, rgba(13,16,23,0) 60%), radial-gradient(50% 70% at 90% 10%, rgba(46,211,183,0.16) 0%, rgba(13,16,23,0) 60%)`
- Game art fallback: `linear-gradient(135deg, {c1} 0%, {c2} 100%)` with per-game pairs from the catalog.

Shadows: card hover `0 10px 30px -10px rgba(0,0,0,0.6)`; brand button ring `0 0 0 1px rgba(255,92,77,0.45)` (active: `0 0 0 2px`).

### 2.2 Typography

| Role | Font | Source | CSS var | Tailwind |
|---|---|---|---|---|
| Display / headings / stats | Space Grotesk Variable (500–700) | `@fontsource-variable/space-grotesk` | `--font-display` | `font-display` |
| Body / UI | Inter Variable (400–600) | `@fontsource-variable/inter` | `--font-sans` | `font-sans` |

Fallbacks: `ui-sans-serif, system-ui, sans-serif`.

| Element | Size / line-height | Weight |
|---|---|---|
| H1 (hero) | 32/38 mobile, 44/50 ≥ md | 700, tracking -0.02em |
| H2 (section) | 20/28 | 700 |
| Card title | 14/20 | 600 |
| Body | 15/24 | 400 |
| Meta / chips | 12/16 | 500 |

### 2.3 Spacing, Radius, Shadows

- Layout: sidebar 232px (≥ lg), collapsible to icons; content max-width 1440px; page padding 16px mobile / 24px desktop.
- Section gap: 40px. Grid gap: 12px.
- Radius: cards 14px (`rounded-[14px]`), buttons and chips full (`rounded-full`), panels 18px.

### 2.4 Animations

- Card hover: `transition duration-200`, scale 1.03 on the art, title slides up the gradient overlay.
- Quest toast: slide up and fade in 250ms, auto-dismiss after 3.5s.
- Streak flame pulse: 1.6s ease-in-out infinite on the streak icon when today's streak is not yet done.

---

## 3. Global Styles

- `body`: `bg-ink text-text font-sans antialiased`.
- Selection: `background: rgba(255,92,77,0.35)`.
- Focus ring: `outline: 2px solid var(--color-teal); outline-offset: 2px` on `:focus-visible`.
- Scrollbars on horizontal rows hidden (`.no-scrollbar`).

## 4. Tailwind Config

Tailwind CSS 4: tokens live in the `@theme inline {}` block of `globals.css` (no JS config needed).

## 5. Button Component

| Variant | Default | Hover | Active | Disabled |
|---|---|---|---|---|
| Primary | `bg-coral text-white` + brand ring | `bg-coral-deep` | ring 2px | `opacity-50 cursor-not-allowed` |
| Secondary | `bg-raised text-text border border-line` | `border-muted/60` | `bg-surface` | same |
| Ghost | transparent, `text-muted` | `text-text bg-raised` | — | — |

Sizes: sm 32px (px-3 text-[13px]), md 40px (px-4 text-sm), lg 48px (px-6 text-base). Base: `inline-flex items-center gap-2 rounded-full font-semibold transition`.

---

## 6. Page and Section Spec

### 6.0 App shell (all pages)
- **Navbar** (sticky, `bg-ink/85 backdrop-blur border-b border-line`, 64px): hamburger (mobile) · logo "rally" (Space Grotesk, coral dot) · search field with placeholder "Search 40+ games" · streak pill (flame, gold, "3-day streak") · XP pill ("Lv 4 · 320 XP") · "Developers" link · primary button "Sign in to save" (non-blocking).
- **Sidebar** (≥ lg, sticky): Home, Recently played, New, Trending, Updated, Rally Originals, Multiplayer, Leaderboards; divider; intent links (Play with friends, 10-minute games, Saves progress); divider; genres (.io, Action, Strategy, Idle, Puzzle, Racing, Card, Sports, Word).
- **Footer:** about blurb, links (Developers, Parents & schools, Privacy, Terms), "© 2026 Rally (prototype)".

### 6.1 Home (`/`)
1. **Hero** (hero glow gradient): left — H1 "Games worth coming back to.", sub "Free browser games with progress that follows you. No download, no login to start.", buttons "Play today's pick" (primary, links to the daily pick) and "Browse multiplayer" (secondary). Right — **Daily Quests** card: three quests with progress bars, XP rewards, and the streak count; "Quests reset in 7h 12m".
2. **Continue playing** row (only if `localStorage` has recents; otherwise hidden).
3. **Trending searches** chips (8 chips).
4. **Mosaic grid** "Today on Rally": 2 featured 2×2 tiles + 14 standard tiles.
5. **Intent rows** ×4 (horizontal scroll, chevron buttons).
6. **Top 10 this week** (numbered list with big numerals, left) + **Weekly Season leaderboard** (right).
7. **New this week** row.
8. **Winter Season** collection row.
9. **Genres grid** (9 tiles with icon and game count).
10. **About Rally** SEO text block + **FAQ** (4 items, accordion).

### 6.2 Game page (`/game/[slug]`)
1. Breadcrumb: Home / Genre / Title.
2. **Player frame** (16:9, `rounded-[18px] bg-black`): playable games render their canvas; non-playable demo entries show a cover with "Demo listing — not playable in this prototype". Toolbar under the frame: title, developer, Like (count) / Dislike (count), Invite friends (copies link), Fullscreen, Report a bug.
3. **Trust strip:** rating (stars + number), "Trending #N", "Updated <Mon YYYY>", "Saves progress" / "Multiplayer" badges, average session length.
4. Right rail (≥ xl): **Leaderboard** (top 8 + your best score), **Up next** (3 recommendations).
5. Below: How to play · Features · More like this (row) · More by this developer · Related categories (chips) · FAQ.
6. End-of-round overlay (playable games): score, "+XP", "Play again", 3 recommendations.

### 6.3 Category page (`/c/[genre]`)
- H1 "{Genre} games", count, sort tabs (Popular, New, Top rated).
- **Filters** (itch-style): Session length (Under 5 min / 5–15 / 15+), Multiplayer (Solo / Co-op / Versus), Input (Keyboard / Mouse / Touch), Saves progress (toggle).
- Grid of results (client-side filtering).

### 6.4 Developers (`/developers`)
- Hero: "Publish on Rally. Keep 70%. Stay non-exclusive."
- Offer cards: 70% of ad revenue · 80% of purchases · No exclusivity · Payouts from €50 · Staged launch with a guaranteed test audience.
- **Dashboard preview** (styled mock): D1/D7/D30, avg session, revenue per 1,000 sessions, a cohort bar chart.
- Steps: Upload build → Automated checks → Test audience (20,000 sessions) → Full launch.
- CTA "Request developer access" (mailto placeholder).

### 6.5 Profile (`/me`)
- Level, XP bar, streak calendar (last 14 days), quests, recently played, liked games. All from `localStorage`.

---

## 7. Assets
- No external images. Each game gets procedurally generated cover art: gradient pair + a large Phosphor icon + subtle pattern (SVG) — so the prototype has zero licensing risk.
- Logo: wordmark "rally" in Space Grotesk 700 with a coral dot.
- Three **original playable games** written for this prototype (canvas, no dependencies):
  - **Orbit Dash** (skill / arcade): hold to switch orbit and dodge meteors; score = seconds survived.
  - **Merge Stack** (puzzle): 4×4 sliding merge puzzle, arrow keys / swipe.
  - **Neon Snake** (classic): grid snake, arrow keys / swipe.
- All other catalog entries are demo listings with invented names and developers.

## 8. Third-Party Integrations
- None in the prototype. Production plan: ad SDK (rewarded + midroll), analytics event stream (schema in the blueprint), auth.

## 9. Build Instructions
```bash
npx create-next-app@latest rally --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
npm install @phosphor-icons/react @fontsource-variable/inter @fontsource-variable/space-grotesk
```
- `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`; remove `cacheComponents` / `partialPrefetching` (not needed for a static export).
- Dynamic routes use `generateStaticParams` from the catalog in `src/lib/catalog.ts`.
- Build: `npx next build` → static site in `out/`.
