// Writes ART.md from plan.mjs so the art brief always matches the games.
import { writeFileSync } from "node:fs";
import { GAMES } from "./plan.mjs";
const label = { action: "Action", sports: "Sports", racing: "Racing", puzzle: "Puzzle", word: "Word", strategy: "Strategy & board", card: "Card", io: ".io-style (vs computer players)", idle: "Idle & tycoon" };
const SHARED = new Set(["card-back", "card-front"]);
const total = GAMES.reduce((a, g) => a + g.art.filter(([k]) => !(g.genre === "card" && SHARED.has(k))).length, 0) + 2;
let md = `# Rally Studio — Art brief (${GAMES.length} games)

Every game is already playable with built-in vector art. Your art replaces it file by file: drop a file in, I rebuild and republish, and the game uses it automatically. Anything you skip keeps the built-in look, so you can deliver in any order.

**Totals:** ${GAMES.length} thumbnails + ${total} in-game files (the card games share one set).

## How to deliver

Put files in one folder per game, named exactly as below, and send them as a zip (any number of games at a time):

\`\`\`
art/
  brick-breaker/
    thumbnail.png
    paddle.png
    ball.png
  _shared/
    card-back.png      ← used by all 6 card games
    card-front.png
\`\`\`

## Specs that apply to everything

- **Format:** PNG (JPG or WebP fine for thumbnails and backgrounds). sRGB.
- **Size:** the sizes listed are the size the game draws at. Deliver **2×** (e.g. 64x64 → 128x128) so it stays sharp on phones. Keep the same aspect ratio.
- **Sprites:** transparent background, subject centred and filling the canvas with a little padding, no drop shadow (the game adds one where needed).
- **Direction:** when a sprite says "facing RIGHT" or "pointing UP", draw it that way; the game rotates and flips it.
- **Tintable:** draw it in white and light greys with dark outlines only where needed; the game colours it at runtime (used for anything that comes in several colours).
- **Backgrounds:** no characters, no text, no UI. Keep the centre calm so gameplay reads on top. They're cropped to fill, so keep important detail away from the edges.
- **No text in art** (except thumbnails, see below) so the games stay translatable.
- **Original work only:** no existing characters, logos, brands or likenesses.
- **Style:** pick one house style and keep it across games (bold, friendly, high-contrast shapes read best at small sizes). Every game page shows the thumbnail next to other games, so consistency there matters most.

### Thumbnails (every game)

- \`thumbnail.png\`, **1024x768** (4:3), no transparency.
- Show the game's hook at a glance: the main character or object mid-action. Big shapes, few details; it is shown as small as 200px wide.
- The game title may be included but keep it large and short, or leave it off (the site prints the title under the card).
- Until you deliver one, the site uses a screenshot of the game's title screen.

`;
for (const genre of Object.keys(label)) {
  const games = GAMES.filter((g) => g.genre === genre);
  md += `\n## ${label[genre]} (${games.length})\n`;
  for (const g of games) {
    md += `\n### ${g.title} — \`${g.slug}/\`\n${g.desc}\n\n| File | Size | What to draw |\n|---|---|---|\n| thumbnail.png | 1024x768 | Cover image for the game card. |\n`;
    for (const [key, size, what] of g.art) {
      md += SHARED.has(key) && g.genre === "card" ? `| _(shared)_ ${key}.png | ${size} | ${what.replace(/\s*\(shared.*\)\.?/, "")} — deliver once in \`_shared/\`. |\n` : `| ${key}.png | ${size} | ${what} |\n`;
    }
    if (!g.art.length) md += `| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |\n`;
  }
}
writeFileSync(new URL("./ART.md", import.meta.url), md);
console.log("ART.md written", md.length, "chars");
