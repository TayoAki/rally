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

const id = (n = 10) => {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  return [...randomBytes(n)].map((b) => a[b % a.length]).join("");
};
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export class UserError extends Error {}

export interface GameRow {
  id: string; developer_id: string; title: string; description: string; how_to_play: string; genre: string;
  controls: string[]; minutes: number; multiplayer: string; saves: boolean; made_with: string; status: string;
  review_note: string; current_version: number; created_at: string; updated_at: string;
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

export const links = (gameId: string, version: number) => ({
  preview_url: `${SITE_URL}/u/?g=${gameId}`,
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
  return { ok: true as const, report, game_id: gameId, status: "preview", developer_key: newKey, ...links(gameId, 1) };
}

export async function updateBuild(gameId: string, key: string | null | undefined, input: Files) {
  const { game } = await requireOwner(gameId, key);
  const { files, report } = validate(input);
  if (!report.ok) return { ok: false as const, report };
  const n = game.current_version + 1;
  await storeVersion(gameId, n, files, report);
  await q(`UPDATE games SET current_version = $2, updated_at = now() WHERE id = $1`, [gameId, n]);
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
  const [g] = await q<GameRow & { developer_name: string }>(
    `SELECT g.*, d.name AS developer_name FROM games g JOIN developers d ON d.id = g.developer_id WHERE g.id = $1`, [gameId]);
  if (!g || g.status === "rejected" || g.status === "removed") return null;
  if (!includeUnlisted && g.status !== "live") return null;
  return {
    id: g.id, title: g.title, description: g.description, how_to_play: g.how_to_play, genre: g.genre, controls: g.controls,
    minutes: g.minutes, multiplayer: g.multiplayer, saves: g.saves, made_with: g.made_with, developer: g.developer_name,
    status: g.status, listed: g.status === "live", version: g.current_version, play_url: `${API_URL}/g/${g.id}/${g.current_version}/index.html`,
    created_at: g.created_at, updated_at: g.updated_at,
  };
}

export async function liveGames() {
  const rows = await q<{ id: string }>(`SELECT id FROM games WHERE status = 'live' ORDER BY updated_at DESC LIMIT 100`);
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

export async function recordEvent(e: { game_id?: unknown; session?: unknown; type?: unknown; value?: unknown }) {
  const types = ["loaded", "gameplay_start", "gameplay_stop", "round_end", "rewarded_request", "rewarded_complete"];
  if (typeof e.game_id !== "string" || !/^[a-z0-9]{10}$/.test(e.game_id)) return;
  if (typeof e.session !== "string" || e.session.length > 64) return;
  if (typeof e.type !== "string" || !types.includes(e.type)) return;
  const v = e.value == null ? null : Number(e.value);
  await q(`INSERT INTO events (game_id, session, type, value) VALUES ($1,$2,$3,$4)`, [e.game_id, e.session, e.type, Number.isFinite(v) ? v : null]);
}

export async function versionFile(gameId: string, n: number, path: string) {
  return get(`games/${gameId}/${n}/${path}`);
}
