// Assembles playable builds: dist/<slug>/{index.html, kit.js, libs, game.js, assets/, assets.json, thumbnail.*}
// Usage: node build.mjs [slug ...]   (no args = every game that has a game.js)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { GAMES, BY_SLUG } from "./plan.mjs";
const here = new URL(".", import.meta.url).pathname;
const IMG = /\.(png|jpe?g|webp)$/i;
const want = process.argv.slice(2);
const list = (want.length ? want.map((s) => BY_SLUG[s] || (() => { throw new Error("unknown game " + s); })()) : GAMES)
  .filter((g) => existsSync(`${here}games/${g.slug}/game.js`));
const tpl = readFileSync(`${here}kit/template.html`, "utf8");
let built = 0;
for (const g of list) {
  const out = `${here}dist/${g.slug}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(`${out}/assets`, { recursive: true });
  const libs = g.libs.map((l) => `<script src="${l}.js"></script>\n`).join("");
  writeFileSync(`${out}/index.html`, tpl.replace("__TITLE__", g.title).replace("__LIBS__", libs));
  cpSync(`${here}kit/kit.js`, `${out}/kit.js`);
  for (const l of g.libs) cpSync(`${here}kit/${l}.js`, `${out}/${l}.js`);
  cpSync(`${here}games/${g.slug}/game.js`, `${out}/game.js`);
  // Art: the game's own folder first, then shared art (e.g. one card design for all card games).
  const present = [];
  for (const [key] of g.art) {
    for (const dir of [`${here}art/${g.slug}`, `${here}art/_shared`]) {
      if (!existsSync(dir)) continue;
      const f = readdirSync(dir).find((n) => IMG.test(n) && n.replace(IMG, "") === key);
      if (f) { cpSync(`${dir}/${f}`, `${out}/assets/${key}${f.slice(f.lastIndexOf(".")).toLowerCase()}`); present.push(`${key}${f.slice(f.lastIndexOf(".")).toLowerCase()}`); break; }
    }
  }
  writeFileSync(`${out}/assets.json`, JSON.stringify(present));
  if (!present.length) rmSync(`${out}/assets`, { recursive: true });
  // Thumbnail: the artist's if present, otherwise the generated one.
  const artThumb = existsSync(`${here}art/${g.slug}`) && readdirSync(`${here}art/${g.slug}`).find((n) => /^thumbnail\.(png|jpe?g|webp)$/i.test(n));
  if (artThumb) cpSync(`${here}art/${g.slug}/${artThumb}`, `${out}/${artThumb.toLowerCase()}`);
  else if (existsSync(`${here}thumbs/${g.slug}.jpg`)) cpSync(`${here}thumbs/${g.slug}.jpg`, `${out}/thumbnail.jpg`);
  built++;
}
console.log(`built ${built} game(s)`);
