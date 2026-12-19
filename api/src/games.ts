import { createHash, randomBytes } from "node:crypto";
import { unzipSync } from "fflate";
import { q } from "./db.js";
import { get, put } from "./storage.js";
import { contentType, validate, type Files, type Report } from "./validate.js";

export const GENRES = ["io", "action", "strategy", "idle", "puzzle", "racing", "card", "sports", "word"] as const;
export const MODES = ["solo", "co-op", "versus"] as const;
export type Genre = (typeof GENRES)[number];

export const API_URL = (process.env.PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
export const SITE_URL = (process.env.PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const id = (n = 10) => {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  return [...randomBytes(n)].map((b) => a[b % a.length]).join("");
};
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export class UserError extends Error {}

export interface GameRow {
  id: string; developer_id: string; title: string; description: string; how_to_play: string; genre: string;
  controls: string[]; minutes: number; multiplayer: string; saves: boolean; made_with: string; status: string;
  review_note: string; current_version: number; created_at: string; updated_at: string;
  source: string; featured: boolean; embed_url: string | null; thumb_url: string | null;
}
export interface InputFile { path: string; content: string; encoding?: "utf8" | "base64" }
export interface Details {
  title: string; description: string; how_to_play?: string; genre: Genre; controls?: string[]; minutes?: number;
  multiplayer?: (typeof MODES)[number]; saves?: boolean; made_with?: string;
}

/* ---------- developers ---------- */

export async function createDeveloper(name: string) {
  const key = `rk_${randomBytes(24).toString("hex")}`;
  const devId = `dev_${id(8)}`;
  await q(`INSERT INTO developers (id, name, key_hash) VALUES ($1, $2, $3)`, [devId, name.slice(0, 60) || "Creator", sha(key)]);
  return { id: devId, key };
}

export async function developerFromKey(key?: string | null) {
  if (!key) return null;
  const rows = await q<{ id: string; name: string }>(`SELECT id, name FROM developers WHERE key_hash = $1`, [sha(key.trim())]);
  return rows[0] ?? null;
}

async function requireOwner(gameId: string, key?: string | null) {
  const dev = await developerFromKey(key);
  if (!dev) throw new UserError("A valid developer_key is required for this action.");
  const [game] = await q<GameRow>(`SELECT * FROM games WHERE id = $1`, [gameId]);
  if (!game || game.developer_id !== dev.id) throw new UserError(`No game ${gameId} found for this developer key.`);
  return { dev, game };
}

/* ---------- builds ---------- */

export function filesFromInput(input: InputFile[]): Files {
  const files: Files = new Map();
  for (const f of input) {
    const data = f.encoding === "base64" ? new Uint8Array(Buffer.from(f.content, "base64")) : new TextEncoder().encode(f.content);
    files.set(f.path, data);
  }
  return files;
}

export function filesFromZip(zip: Uint8Array): Files {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(zip);
  } catch {
    throw new UserError("The upload is not a valid .zip file.");
  }
  return new Map(Object.entries(entries).filter(([k]) => !k.endsWith("/")));
}

export async function filesFromUploadToken(token: string): Promise<Files> {
  const [u] = await q<{ zip_key: string | null; expires_at: string; used: boolean }>(`SELECT * FROM uploads WHERE token = $1`, [token]);
  if (!u) throw new UserError("Unknown upload_token.");
  if (u.used) throw new UserError("This upload_token was already used.");
  if (!u.zip_key) throw new UserError("Nothing was uploaded to this upload URL yet. PUT the .zip file first.");
  const zip = await get(u.zip_key);
  if (!zip) throw new UserError("The uploaded zip could not be read.");
  await q(`UPDATE uploads SET used = true WHERE token = $1`, [token]);
  return filesFromZip(zip);
}

export async function createUploadUrl() {
  const token = `up_${randomBytes(18).toString("hex")}`;
  await q(`INSERT INTO uploads (token, expires_at) VALUES ($1, now() + interval '30 minutes')`, [token]);
  return { token, url: `${API_URL}/upload/${token}` };
}

export async function receiveUpload(token: string, body: Uint8Array) {
  const [u] = await q<{ expires_at: string; used: boolean }>(`SELECT * FROM uploads WHERE token = $1 AND expires_at > now()`, [token]);
  if (!u || u.used) throw new UserError("This upload URL is invalid or expired.");
  if (body.byteLength > 60 * 1024 * 1024) throw new UserError("Upload is larger than 60 MB.");
  const key = `uploads/${token}.zip`;
  await put(key, body, "application/zip");
  await q(`UPDATE uploads SET zip_key = $2 WHERE token = $1`, [token, key]);
  filesFromZip(body); // fail fast on a bad zip
}

async function storeVersion(gameId: string, n: number, files: Files, report: Report) {
  const manifest: Record<string, { bytes: number; type: string }> = {};
  for (const [path, data] of files) {
    await put(`games/${gameId}/${n}/${path}`, data, contentType(path));
    manifest[path] = { bytes: data.byteLength, type: contentType(path) };
  }
  await q(`INSERT INTO versions (game_id, n, files, total_bytes, report) VALUES ($1, $2, $3, $4, $5)`, [
    gameId, n, JSON.stringify(manifest), report.totalBytes, JSON.stringify(report),
  ]);
}

function cleanDetails(d: Partial<Details>, partial = false) {
  const out: Partial<Details> = {};
  if (d.title !== undefined) {
    const t = d.title.trim();
    if (t.length < 2 || t.length > 40) throw new UserError("title must be 2 to 40 characters.");
    out.title = t;
  } else if (!partial) throw new UserError("title is required.");
  if (d.description !== undefined) {
    const s = d.description.trim();
    if (s.length < 10 || s.length > 600) throw new UserError("description must be 10 to 600 characters.");
    out.description = s;
  } else if (!partial) throw new UserError("description is required.");
  if (d.genre !== undefined) {
    if (!GENRES.includes(d.genre)) throw new UserError(`genre must be one of: ${GENRES.join(", ")}.`);
    out.genre = d.genre;
  } else if (!partial) throw new UserError("genre is required.");
  if (d.how_to_play !== undefined) out.how_to_play = d.how_to_play.trim().slice(0, 800);
  if (d.controls !== undefined) out.controls = d.controls.filter((c) => ["keyboard", "mouse", "touch"].includes(c));
  if (d.minutes !== undefined) out.minutes = Math.max(1, Math.min(120, Math.round(d.minutes)));
  if (d.multiplayer !== undefined) {
    if (!MODES.includes(d.multiplayer)) throw new UserError(`multiplayer must be one of: ${MODES.join(", ")}.`);
    out.multiplayer = d.multiplayer;
  }
  if (d.saves !== undefined) out.saves = !!d.saves;
  if (d.made_with !== undefined) out.made_with = d.made_with.trim().slice(0, 60);
  return out;
}

const THUMB_NAMES = ["thumbnail.png", "thumbnail.jpg", "thumbnail.jpeg", "thumbnail.webp", "cover.png", "cover.jpg", "cover.webp"];
const thumbFor = (gameId: string, n: number, files: Files) => {
  const name = THUMB_NAMES.find((t) => files.has(t));
  return name ? `${API_URL}/g/${gameId}/${n}/${name}` : null;
};

export const links = (gameId: string, version: number) => ({
  preview_url: `${SITE_URL}/play/${gameId}/`,
  direct_play_url: `${API_URL}/g/${gameId}/${version}/index.html`,
});

export async function submitGame(args: { files: Files; details: Details; key?: string | null; developer_name?: string }) {
  const details = cleanDetails(args.details) as Details;
  const { files, report } = validate(args.files);
  if (!report.ok) return { ok: false as const, report };

  let dev = await developerFromKey(args.key);
  let newKey: string | null = null;
  if (!dev) {
    if (args.key) throw new UserError("That developer_key is not valid. Leave it out to create a new developer account.");
    const created = await createDeveloper(args.developer_name || "Creator");
    dev = { id: created.id, name: args.developer_name || "Creator" };
    newKey = created.key;
  }
  const gameId = id(10);
  await q(
    `INSERT INTO games (id, developer_id, title, description, how_to_play, genre, controls, minutes, multiplayer, saves, made_with, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'preview')`,
    [gameId, dev.id, details.title, details.description, details.how_to_play ?? "", details.genre, details.controls ?? ["keyboard", "mouse", "touch"],
      details.minutes ?? 5, details.multiplayer ?? "solo", details.saves ?? false, details.made_with ?? "Claude"],
  );
  await storeVersion(gameId, 1, files, report);
  const thumb = thumbFor(gameId, 1, files);
  if (thumb) await q(`UPDATE games SET thumb_url = $2 WHERE id = $1`, [gameId, thumb]);
  return { ok: true as const, report, game_id: gameId, status: "preview", developer_key: newKey, thumbnail: thumb, ...links(gameId, 1) };
}

export async function updateBuild(gameId: string, key: string | null | undefined, input: Files) {
  const { game } = await requireOwner(gameId, key);
  const { files, report } = validate(input);
  if (!report.ok) return { ok: false as const, report };
  const n = game.current_version + 1;
  await storeVersion(gameId, n, files, report);
  const thumb = thumbFor(gameId, n, files);
  await q(`UPDATE games SET current_version = $2, thumb_url = COALESCE($3, thumb_url), updated_at = now() WHERE id = $1`, [gameId, n, thumb]);
  return { ok: true as const, report, game_id: gameId, version: n, status: game.status, ...links(gameId, n) };
}

export async function updateDetails(gameId: string, key: string | null | undefined, d: Partial<Details>) {
  await requireOwner(gameId, key);
  const clean = cleanDetails(d, true);
  const cols = Object.keys(clean);
  if (!cols.length) throw new UserError("Nothing to update.");
  const sets = cols.map((c, i) => `${c} = $${i + 2}`).join(", ");
  await q(`UPDATE games SET ${sets}, updated_at = now() WHERE id = $1`, [gameId, ...cols.map((c) => (clean as Record<string, unknown>)[c])]);
  return publicGame(gameId, true);
}

export async function requestListing(gameId: string, key: string | null | undefined, note?: string) {
  const { game } = await requireOwner(gameId, key);
  if (game.status === "live") return { game_id: gameId, status: "live", message: "Already listed in the public catalog." };
  await q(`UPDATE games SET status = 'in_review', review_note = $2, updated_at = now() WHERE id = $1`, [gameId, (note ?? "").slice(0, 500)]);
  return { game_id: gameId, status: "in_review", message: "Queued for review. The preview link keeps working while it waits." };
}

export async function listMyGames(key: string | null | undefined) {
  const dev = await developerFromKey(key);
  if (!dev) throw new UserError("A valid developer_key is required.");
  const rows = await q<GameRow>(`SELECT * FROM games WHERE developer_id = $1 ORDER BY created_at DESC`, [dev.id]);
  return { developer: dev.name, games: rows.map((g) => ({ game_id: g.id, title: g.title, status: g.status, version: g.current_version, ...links(g.id, g.current_version) })) };
}

export async function stats(gameId: string) {
  const [s] = await q<Record<string, string | null>>(
    `SELECT
       COUNT(DISTINCT session) FILTER (WHERE type = 'loaded') AS loads,
       COUNT(DISTINCT session) FILTER (WHERE type = 'gameplay_start') AS players,
       COUNT(*) FILTER (WHERE type = 'round_end') AS rounds,
       AVG(value) FILTER (WHERE type = 'gameplay_stop') AS avg_play_seconds,
       MAX(value) FILTER (WHERE type = 'round_end') AS best_score,
       COUNT(*) FILTER (WHERE type = 'rewarded_complete') AS rewarded_completed,
       COUNT(DISTINCT session) FILTER (WHERE type = 'loaded' AND created_at > now() - interval '7 days') AS loads_7d
     FROM events WHERE game_id = $1`,
    [gameId],
  );
  const top = await q<{ value: number }>(`SELECT value FROM events WHERE game_id = $1 AND type = 'round_end' ORDER BY value DESC LIMIT 10`, [gameId]);
  const n = (v: string | null) => (v == null ? 0 : Number(v));
  const loads = n(s.loads), players = n(s.players);
  return {
    loads, players, start_rate: loads ? Math.round((players / loads) * 100) / 100 : 0, rounds: n(s.rounds),
    rounds_per_player: players ? Math.round((n(s.rounds) / players) * 10) / 10 : 0,
    avg_play_seconds: Math.round(n(s.avg_play_seconds)), best_score: n(s.best_score), rewarded_completed: n(s.rewarded_completed),
    loads_last_7_days: n(s.loads_7d), top_scores: top.map((t) => t.value),
  };
}

export async function gameStats(gameId: string, key: string | null | undefined) {
  const { game } = await requireOwner(gameId, key);
  return { game_id: gameId, title: game.title, status: game.status, ...(await stats(gameId)) };
}

export async function publicGame(gameId: string, includeUnlisted: boolean) {
  const [g] = await q<GameRow & { developer_name: string; likes: string; dislikes: string; plays_7d: string; plays: string }>(
    `SELECT g.*, d.name AS developer_name,
       (SELECT COUNT(*) FROM votes v WHERE v.game_id = g.id AND v.value = 1) AS likes,
       (SELECT COUNT(*) FROM votes v WHERE v.game_id = g.id AND v.value = -1) AS dislikes,
       (SELECT COUNT(DISTINCT session) FROM events e WHERE e.game_id = g.id AND e.type IN ('gameplay_start','play_click') AND e.created_at > now() - interval '7 days') AS plays_7d,
       (SELECT COUNT(DISTINCT session) FROM events e WHERE e.game_id = g.id AND e.type IN ('gameplay_start','play_click')) AS plays
     FROM games g JOIN developers d ON d.id = g.developer_id WHERE g.id = $1`, [gameId]);
  if (!g || g.status === "rejected" || g.status === "removed") return null;
  if (!includeUnlisted && g.status !== "live") return null;
  return {
    id: g.id, title: g.title, description: g.description, how_to_play: g.how_to_play, genre: g.genre, controls: g.controls,
    minutes: g.minutes, multiplayer: g.multiplayer, saves: g.saves, made_with: g.made_with, developer: g.developer_name,
    status: g.status, listed: g.status === "live", version: g.current_version, source: g.source, featured: g.featured,
    thumb_url: g.thumb_url, external: !!g.embed_url,
    play_url: g.embed_url || `${API_URL}/g/${g.id}/${g.current_version}/index.html`,
    likes: Number(g.likes), dislikes: Number(g.dislikes), plays_7d: Number(g.plays_7d), plays: Number(g.plays),
    created_at: g.created_at, updated_at: g.updated_at,
  };
}

export async function liveGames() {
  const rows = await q<{ id: string }>(`SELECT id FROM games WHERE status = 'live' ORDER BY featured DESC, updated_at DESC LIMIT 500`);
  return (await Promise.all(rows.map((r) => publicGame(r.id, false)))).filter(Boolean);
}

export async function reviewQueue() {
  const rows = await q<GameRow>(`SELECT * FROM games WHERE status = 'in_review' ORDER BY updated_at ASC`);
  return rows.map((g) => ({ game_id: g.id, title: g.title, genre: g.genre, note: g.review_note, ...links(g.id, g.current_version) }));
}

export async function setStatus(gameId: string, status: "live" | "rejected" | "preview" | "removed", note = "") {
  const rows = await q(`UPDATE games SET status = $2, review_note = $3, updated_at = now() WHERE id = $1 RETURNING id`, [gameId, status, note]);
  if (!rows.length) throw new UserError("No such game.");
  return { game_id: gameId, status };
}

export const GAME_ID_RE = /^([a-z0-9]{10}|o-[a-z0-9-]{2,30})$/;
export async function recordEvent(e: { game_id?: unknown; session?: unknown; type?: unknown; value?: unknown; player?: unknown; pid?: unknown }) {
  const types = ["loaded", "gameplay_start", "gameplay_stop", "round_end", "rewarded_request", "rewarded_complete", "ad_shown", "play_click"];
  if (typeof e.game_id !== "string" || !GAME_ID_RE.test(e.game_id)) return;
  if (typeof e.session !== "string" || e.session.length > 64) return;
  if (typeof e.type !== "string" || !types.includes(e.type)) return;
  const v = e.value == null ? null : Number(e.value);
  const player = typeof e.player === "string" && /^[A-Za-z0-9_.\- ]{2,20}$/.test(e.player.trim()) ? e.player.trim() : null;
  const pid = typeof e.pid === "string" && /^[a-z0-9]{8,32}$/.test(e.pid) ? e.pid : null;
  await q(`INSERT INTO events (game_id, session, type, value, player, pid) VALUES ($1,$2,$3,$4,$5,$6)`, [
    e.game_id, e.session, e.type, Number.isFinite(v) ? v : null, player, pid,
  ]);
}

export async function versionFile(gameId: string, n: number, path: string) {
  return get(`games/${gameId}/${n}/${path}`);
}

/* ---------- catalog, leaderboards, votes ---------- */

export async function leaderboard(gameId: string) {
  return q<{ player: string; score: number }>(
    `SELECT player, MAX(value) AS score FROM events
     WHERE game_id = $1 AND type = 'round_end' AND player IS NOT NULL AND created_at > now() - interval '7 days'
     GROUP BY player ORDER BY score DESC LIMIT 10`, [gameId]);
}

export async function season() {
  return q<{ player: string; points: number }>(
    `SELECT player, COUNT(*) * 10 AS points FROM events
     WHERE type = 'round_end' AND player IS NOT NULL AND created_at > date_trunc('week', now())
     GROUP BY player ORDER BY points DESC LIMIT 10`);
}

export async function originalsStats() {
  const rows = await q<{ game_id: string; plays_7d: string; plays: string; likes: string; dislikes: string }>(
    `SELECT ids.game_id,
       (SELECT COUNT(DISTINCT session) FROM events e WHERE e.game_id = ids.game_id AND e.type = 'gameplay_start' AND e.created_at > now() - interval '7 days') AS plays_7d,
       (SELECT COUNT(DISTINCT session) FROM events e WHERE e.game_id = ids.game_id AND e.type = 'gameplay_start') AS plays,
       (SELECT COUNT(*) FROM votes v WHERE v.game_id = ids.game_id AND v.value = 1) AS likes,
       (SELECT COUNT(*) FROM votes v WHERE v.game_id = ids.game_id AND v.value = -1) AS dislikes
     FROM (SELECT DISTINCT game_id FROM events WHERE game_id LIKE 'o-%' UNION SELECT DISTINCT game_id FROM votes WHERE game_id LIKE 'o-%') ids`);
  return Object.fromEntries(rows.map((r) => [r.game_id, { plays_7d: Number(r.plays_7d), plays: Number(r.plays), likes: Number(r.likes), dislikes: Number(r.dislikes) }]));
}

export async function catalog() {
  const [games, originals, board] = await Promise.all([liveGames(), originalsStats(), season()]);
  return { games, originals, season: board.map((r) => ({ player: r.player, points: Number(r.points) })) };
}

export async function vote(gameId: string, voter: unknown, value: unknown) {
  if (!GAME_ID_RE.test(gameId)) throw new UserError("Unknown game.");
  if (typeof voter !== "string" || !/^[a-z0-9]{8,64}$/i.test(voter)) throw new UserError("Bad voter id.");
  const v = Number(value);
  if (v === 0) await q(`DELETE FROM votes WHERE game_id = $1 AND voter = $2`, [gameId, voter]);
  else if (v === 1 || v === -1)
    await q(`INSERT INTO votes (game_id, voter, value) VALUES ($1,$2,$3) ON CONFLICT (game_id, voter) DO UPDATE SET value = EXCLUDED.value, created_at = now()`, [gameId, voter, v]);
  else throw new UserError("value must be 1, -1 or 0.");
  const [r] = await q<{ likes: string; dislikes: string }>(
    `SELECT COUNT(*) FILTER (WHERE value = 1) AS likes, COUNT(*) FILTER (WHERE value = -1) AS dislikes FROM votes WHERE game_id = $1`, [gameId]);
  return { likes: Number(r.likes), dislikes: Number(r.dislikes) };
}

export async function gameDetail(gameId: string) {
  if (gameId.startsWith("o-")) {
    const [board, stats] = await Promise.all([leaderboard(gameId), originalsStats()]);
    return { game: null, leaderboard: board, ...(stats[gameId] ?? { plays_7d: 0, plays: 0, likes: 0, dislikes: 0 }) };
  }
  const g = await publicGame(gameId, true);
  if (!g) return null;
  return { game: g, leaderboard: await leaderboard(gameId) };
}

/* ---------- contact ---------- */

export async function contact(m: { topic?: unknown; name?: unknown; email?: unknown; body?: unknown }) {
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const topic = ["general", "advertise", "developer", "report", "privacy"].includes(String(m.topic)) ? String(m.topic) : "general";
  const name = str(m.name, 80), email = str(m.email, 120), body = str(m.body, 4000);
  if (name.length < 2) throw new UserError("Please add your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError("Please add a valid email address.");
  if (body.length < 10) throw new UserError("Please write a little more.");
  await q(`INSERT INTO messages (topic, name, email, body) VALUES ($1,$2,$3,$4)`, [topic, name, email, body]);
  return { ok: true };
}

/* ---------- admin ---------- */

export async function adminOverview() {
  const [r] = await q<Record<string, string>>(
    `SELECT
       (SELECT COUNT(*) FROM games WHERE status = 'live') AS live,
       (SELECT COUNT(*) FROM games WHERE status = 'preview') AS previews,
       (SELECT COUNT(*) FROM games WHERE status = 'in_review') AS in_review,
       (SELECT COUNT(*) FROM developers) AS developers,
       (SELECT COUNT(DISTINCT session) FROM events WHERE type IN ('gameplay_start','play_click') AND created_at > now() - interval '1 day') AS plays_24h,
       (SELECT COUNT(DISTINCT session) FROM events WHERE type IN ('gameplay_start','play_click') AND created_at > now() - interval '7 days') AS plays_7d,
       (SELECT COUNT(*) FROM events WHERE type = 'round_end' AND created_at > now() - interval '7 days') AS rounds_7d,
       (SELECT COUNT(*) FROM events WHERE type = 'ad_shown' AND created_at > now() - interval '7 days') AS ads_7d,
       (SELECT COALESCE(SUM(value),0) FROM events WHERE type = 'gameplay_stop' AND created_at > now() - interval '7 days') AS play_seconds_7d,
       (SELECT COUNT(*) FROM messages WHERE NOT handled) AS unread_messages`);
  const daily = await q<{ day: string; plays: string }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS day,
       (SELECT COUNT(DISTINCT session) FROM events WHERE type IN ('gameplay_start','play_click') AND created_at >= d AND created_at < d + interval '1 day') AS plays
     FROM generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') d ORDER BY d`);
  return {
    ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v)])),
    daily: daily.map((d) => ({ day: d.day, plays: Number(d.plays) })),
  };
}

export async function adminGames() {
  const rows = await q<{ id: string }>(`SELECT id FROM games WHERE status <> 'removed' ORDER BY updated_at DESC LIMIT 500`);
  const out = [];
  for (const r of rows) {
    const g = await publicGame(r.id, true);
    if (g) out.push(g);
  }
  return out;
}

export async function setFeatured(gameId: string, featured: boolean) {
  const rows = await q(`UPDATE games SET featured = $2, updated_at = now() WHERE id = $1 RETURNING id`, [gameId, featured]);
  if (!rows.length) throw new UserError("No such game.");
  return { game_id: gameId, featured };
}

/** Add a game hosted elsewhere (GameDistribution, GamePix, your own server) by its embed URL. */
export async function createExternal(d: Details & { embed_url: string; thumb_url?: string; developer_name?: string; status?: string }) {
  const details = cleanDetails(d) as Details;
  let url: URL;
  try {
    url = new URL(d.embed_url);
  } catch {
    throw new UserError("embed_url must be a full https:// URL.");
  }
  if (url.protocol !== "https:") throw new UserError("embed_url must use https.");
  const thumb = d.thumb_url && /^https:\/\//.test(d.thumb_url) ? d.thumb_url : null;
  const devName = (d.developer_name || "Partner").slice(0, 60);
  let [dev] = await q<{ id: string }>(`SELECT id FROM developers WHERE name = $1 AND key_hash LIKE 'external:%'`, [devName]);
  if (!dev) {
    dev = { id: `dev_${id(8)}` };
    await q(`INSERT INTO developers (id, name, key_hash) VALUES ($1, $2, $3)`, [dev.id, devName, `external:${randomBytes(16).toString("hex")}`]);
  }
  const gameId = id(10);
  const status = d.status === "preview" ? "preview" : "live";
  await q(
    `INSERT INTO games (id, developer_id, title, description, how_to_play, genre, controls, minutes, multiplayer, saves, made_with, status, source, embed_url, thumb_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'external',$13,$14)`,
    [gameId, dev.id, details.title, details.description, details.how_to_play ?? "", details.genre, details.controls ?? ["keyboard", "mouse", "touch"],
      details.minutes ?? 5, details.multiplayer ?? "solo", details.saves ?? false, details.made_with ?? "", status, url.toString(), thumb],
  );
  return publicGame(gameId, true);
}

export async function messages() {
  return q(`SELECT id, topic, name, email, body, handled, created_at FROM messages ORDER BY created_at DESC LIMIT 200`);
}
export async function markMessage(idNum: number) {
  await q(`UPDATE messages SET handled = true WHERE id = $1`, [idNum]);
  return { ok: true };
}

/** Split a month's ad revenue across games by ad impressions; creators get 70% of their games' share. */
export async function payouts(month: string, revenue: number) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new UserError("month must look like 2026-12.");
  const rows = await q<{ game_id: string; ads: string; title: string | null; developer: string | null; source: string | null }>(
    `SELECT e.game_id, COUNT(*) AS ads, g.title, d.name AS developer, g.source
     FROM events e LEFT JOIN games g ON g.id = e.game_id LEFT JOIN developers d ON d.id = g.developer_id
     WHERE e.type = 'ad_shown' AND to_char(e.created_at, 'YYYY-MM') = $1
     GROUP BY e.game_id, g.title, d.name, g.source ORDER BY ads DESC`, [month]);
  const total = rows.reduce((a, r) => a + Number(r.ads), 0);
  return {
    month, revenue, total_ad_impressions: total, creator_share: 0.7,
    rows: rows.map((r) => {
      const share = total ? (Number(r.ads) / total) * revenue : 0;
      const creator = r.source === "creator";
      return {
        game_id: r.game_id, title: r.title ?? r.game_id, developer: r.developer ?? "Rally", ad_impressions: Number(r.ads),
        revenue: Math.round(share * 100) / 100, payout: creator ? Math.round(share * 0.7 * 100) / 100 : 0,
      };
    }),
  };
}

/** House-made games are marked 'studio': shown as Rally Originals and kept out of creator payouts. */
export async function setSource(gameId: string, source: string) {
  if (!["studio", "creator"].includes(source)) throw new UserError("source must be studio or creator");
  const rows = await q(`UPDATE games SET source = $2, updated_at = now() WHERE id = $1 RETURNING id`, [gameId, source]);
  if (!rows.length) throw new UserError("No such game.");
  return { id: gameId, source };
}
