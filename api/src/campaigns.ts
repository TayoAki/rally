/** Direct-sold advertising: home takeovers, sponsored tournaments, branded games and sponsored cards. */
import { randomBytes } from "node:crypto";
import { q } from "./db.js";
import { API_URL, GAME_ID_RE, UserError, id } from "./games.js";
import { get, put } from "./storage.js";

export const TYPES = ["takeover", "tournament", "branded_game", "sponsored_card"] as const;
export type CampaignType = (typeof TYPES)[number];
export const PLACEMENTS = ["home_takeover", "home_card", "home_branded", "game_sponsor", "tournament_page", "tournament_banner", "tournaments_list"] as const;

export interface CampaignRow {
  id: string; advertiser: string; name: string; type: CampaignType; status: string; start_at: string; end_at: string;
  headline: string; body: string; cta_label: string; click_url: string; image_url: string; image_mobile_url: string;
  logo_url: string; brand_color: string; game_id: string | null; exclusive: boolean; slug: string | null; prize: string;
  rules: string; winners: number; booked_cents: string; notes: string; report_token: string; created_at: string; updated_at: string;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const httpsUrl = (v: unknown, field: string) => {
  const s = str(v, 2000);
  if (!s) return "";
  if (s.startsWith(`${API_URL}/assets/`) && /^[a-z0-9]{16}\.(png|jpg|webp|gif)$/.test(s.slice(API_URL.length + 8))) return s;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:") throw new Error();
    return u.toString();
  } catch {
    throw new UserError(`${field} must be a full https:// link.`);
  }
};
const date = (v: unknown, field: string) => {
  const d = new Date(String(v ?? ""));
  if (Number.isNaN(d.getTime())) throw new UserError(`${field} is not a valid date.`);
  return d.toISOString();
};

/** What the public site may see about a campaign (no notes, budget or report token). */
export function publicCampaign(c: CampaignRow) {
  const now = Date.now();
  const phase = now < Date.parse(c.start_at) ? "upcoming" : now > Date.parse(c.end_at) ? "ended" : "live";
  return {
    id: c.id, advertiser: c.advertiser, type: c.type, phase, start_at: c.start_at, end_at: c.end_at,
    headline: c.headline, body: c.body, cta_label: c.cta_label, has_link: !!c.click_url,
    image_url: c.image_url, image_mobile_url: c.image_mobile_url, logo_url: c.logo_url, brand_color: c.brand_color,
    game_id: c.game_id, exclusive: c.exclusive, slug: c.slug, prize: c.prize, rules: c.rules, winners: c.winners,
  };
}
export type PublicCampaign = ReturnType<typeof publicCampaign>;

/** Campaigns currently running, grouped the way the site places them. Tournaments also show while upcoming and for 14 days after. */
export async function promos() {
  const rows = await q<CampaignRow>(
    `SELECT * FROM campaigns WHERE status = 'active' AND (
       (start_at <= now() AND end_at > now()) OR
       (type = 'tournament' AND start_at - interval '14 days' <= now() AND end_at + interval '14 days' > now()))
     ORDER BY start_at DESC`);
  const live = rows.filter((c) => Date.parse(c.start_at) <= Date.now() && Date.parse(c.end_at) > Date.now());
  return {
    takeover: live.filter((c) => c.type === "takeover").map(publicCampaign)[0] ?? null,
    cards: live.filter((c) => c.type === "sponsored_card").slice(0, 2).map(publicCampaign),
    branded: live.filter((c) => c.type === "branded_game").map(publicCampaign),
    tournaments: rows.filter((c) => c.type === "tournament").map(publicCampaign),
  };
}

/* ---------- tracking ---------- */

export async function recordView(campaignId: string, placement: string) {
  if (!/^[a-z0-9]{10}$/.test(campaignId) || !(PLACEMENTS as readonly string[]).includes(placement)) return;
  await q(
    `INSERT INTO campaign_stats (campaign_id, day, placement, impressions) SELECT $1, CURRENT_DATE, $2, 1
       WHERE EXISTS (SELECT 1 FROM campaigns WHERE id = $1 AND status = 'active')
     ON CONFLICT (campaign_id, day, placement) DO UPDATE SET impressions = campaign_stats.impressions + 1`, [campaignId, placement]);
}

/** Records a click and returns where to send the visitor (the campaign's own link, never one from the request). */
export async function recordClick(campaignId: string, placement: string): Promise<string | null> {
  if (!/^[a-z0-9]{10}$/.test(campaignId)) return null;
  const [c] = await q<CampaignRow>(`SELECT * FROM campaigns WHERE id = $1`, [campaignId]);
  if (!c || !c.click_url) return null;
  const p = (PLACEMENTS as readonly string[]).includes(placement) ? placement : "home_card";
  await q(
    `INSERT INTO campaign_stats (campaign_id, day, placement, clicks) VALUES ($1, CURRENT_DATE, $2, 1)
     ON CONFLICT (campaign_id, day, placement) DO UPDATE SET clicks = campaign_stats.clicks + 1`, [campaignId, p]);
  return c.click_url;
}

/* ---------- tournaments ---------- */

async function tournamentBySlug(slug: string) {
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return null;
  const [c] = await q<CampaignRow>(`SELECT * FROM campaigns WHERE slug = $1 AND type = 'tournament' AND status IN ('active','ended')`, [slug]);
  return c ?? null;
}

/** Best single-round score per entrant, between the tournament's start and end. Ties go to whoever got there first. */
async function standings(c: CampaignRow, limit = 50) {
  if (!c.game_id) return [];
  const rows = await q<{ name: string; score: number; rounds: string; at: string }>(
    `SELECT t.name, best.score, best.rounds, best.at FROM tournament_entries t
     JOIN LATERAL (
       SELECT MAX(e.value) AS score, COUNT(*) AS rounds,
              MIN(e.created_at) FILTER (WHERE e.value = (SELECT MAX(value) FROM events x WHERE x.game_id = $2 AND x.pid = t.pid AND x.type = 'round_end' AND x.created_at BETWEEN $3 AND $4)) AS at
       FROM events e WHERE e.game_id = $2 AND e.pid = t.pid AND e.type = 'round_end' AND e.created_at BETWEEN $3 AND $4
     ) best ON best.score IS NOT NULL
     WHERE t.campaign_id = $1
     ORDER BY best.score DESC, best.at ASC LIMIT $5`, [c.id, c.game_id, c.start_at, c.end_at, limit]);
  return rows.map((r, i) => ({ rank: i + 1, name: r.name, score: Number(r.score), rounds: Number(r.rounds) }));
}

export async function tournament(slug: string, pid?: string) {
  const c = await tournamentBySlug(slug);
  if (!c) return null;
  const [count] = await q<{ n: string }>(`SELECT COUNT(*) AS n FROM tournament_entries WHERE campaign_id = $1`, [c.id]);
  const board = await standings(c);
  let me = null;
  if (pid && /^[a-z0-9]{8,32}$/.test(pid)) {
    const [e] = await q<{ name: string }>(`SELECT name FROM tournament_entries WHERE campaign_id = $1 AND pid = $2`, [c.id, pid]);
    if (e) me = { name: e.name, rank: board.find((b) => b.name === e.name)?.rank ?? null };
  }
  return { tournament: publicCampaign(c), entrants: Number(count.n), leaderboard: board, me };
}

export async function joinTournament(slug: string, b: { pid?: unknown; name?: unknown; email?: unknown; agree?: unknown }) {
  const c = await tournamentBySlug(slug);
  if (!c) throw new UserError("Tournament not found.");
  if (Date.now() > Date.parse(c.end_at)) throw new UserError("This tournament has ended.");
  const pid = str(b.pid, 32), name = str(b.name, 20), email = str(b.email, 120).toLowerCase();
  if (!/^[a-z0-9]{8,32}$/.test(pid)) throw new UserError("Missing player id. Reload the page and try again.");
  if (!/^[A-Za-z0-9_.\- ]{2,20}$/.test(name)) throw new UserError("Player names use 2-20 letters, numbers, spaces, dots, dashes or underscores.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError("Add an email so we can reach you if you win.");
  if (b.agree !== true) throw new UserError("Please confirm the eligibility and rules box.");
  try {
    await q(
      `INSERT INTO tournament_entries (campaign_id, pid, name, email) VALUES ($1,$2,$3,$4)
       ON CONFLICT (campaign_id, pid) DO UPDATE SET email = EXCLUDED.email`, [c.id, pid, name, email]);
  } catch {
    throw new UserError("That player name is already taken in this tournament. Pick another.");
  }
  return { ok: true, name };
}

/** Wipe entrant emails 90 days after a tournament ends (the privacy policy promises this). */
export async function purgeOldEntrantEmails() {
  await q(
    `UPDATE tournament_entries t SET email = NULL FROM campaigns c
     WHERE c.id = t.campaign_id AND t.email IS NOT NULL AND c.end_at < now() - interval '90 days'`);
}

/* ---------- reports ---------- */

async function campaignReport(c: CampaignRow) {
  const byPlacement = await q<{ placement: string; impressions: string; clicks: string }>(
    `SELECT placement, SUM(impressions) AS impressions, SUM(clicks) AS clicks FROM campaign_stats WHERE campaign_id = $1 GROUP BY placement ORDER BY placement`, [c.id]);
  const daily = await q<{ day: string; impressions: string; clicks: string }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(SUM(s.impressions),0) AS impressions, COALESCE(SUM(s.clicks),0) AS clicks
     FROM generate_series(date_trunc('day', $2::timestamptz), date_trunc('day', LEAST($3::timestamptz, now())), interval '1 day') d
     LEFT JOIN campaign_stats s ON s.campaign_id = $1 AND s.day = d::date
     GROUP BY d ORDER BY d`, [c.id, c.start_at, c.end_at]);
  const impressions = byPlacement.reduce((a, r) => a + Number(r.impressions), 0);
  const clicks = byPlacement.reduce((a, r) => a + Number(r.clicks), 0);
  let game = null;
  if (c.game_id) {
    const [g] = await q<{ plays: string; rounds: string; seconds: string }>(
      `SELECT COUNT(DISTINCT session) FILTER (WHERE type IN ('gameplay_start','play_click')) AS plays,
              COUNT(*) FILTER (WHERE type = 'round_end') AS rounds,
              COALESCE(SUM(value) FILTER (WHERE type = 'gameplay_stop'), 0) AS seconds
       FROM events WHERE game_id = $1 AND created_at BETWEEN $2 AND LEAST($3::timestamptz, now())`, [c.game_id, c.start_at, c.end_at]);
    game = { plays: Number(g.plays), rounds: Number(g.rounds), play_minutes: Math.round(Number(g.seconds) / 60) };
  }
  let tournamentData = null;
  if (c.type === "tournament") {
    const [n] = await q<{ n: string }>(`SELECT COUNT(*) AS n FROM tournament_entries WHERE campaign_id = $1`, [c.id]);
    tournamentData = { entrants: Number(n.n), top: (await standings(c, 10)).map(({ rank, name, score }) => ({ rank, name, score })) };
  }
  return {
    campaign: { name: c.name, advertiser: c.advertiser, type: c.type, start_at: c.start_at, end_at: c.end_at, phase: publicCampaign(c).phase },
    totals: { impressions, clicks, ctr: impressions ? clicks / impressions : 0 },
    by_placement: byPlacement.map((r) => ({ placement: r.placement, impressions: Number(r.impressions), clicks: Number(r.clicks) })),
    daily: daily.map((d) => ({ day: d.day, impressions: Number(d.impressions), clicks: Number(d.clicks) })),
    game, tournament: tournamentData,
    generated_at: new Date().toISOString(),
  };
}

export async function reportByToken(token: string) {
  if (!/^[a-f0-9]{32}$/.test(token)) return null;
  const [c] = await q<CampaignRow>(`SELECT * FROM campaigns WHERE report_token = $1`, [token]);
  return c ? campaignReport(c) : null;
}

/* ---------- media kit (real numbers only) ---------- */

export async function mediaKit() {
  const [r] = await q<Record<string, string>>(
    `SELECT
       (SELECT COUNT(DISTINCT session) FROM events WHERE type IN ('gameplay_start','play_click') AND created_at > now() - interval '30 days') AS plays_30d,
       (SELECT COUNT(DISTINCT pid) FROM events WHERE pid IS NOT NULL AND created_at > now() - interval '30 days') AS named_players_30d,
       (SELECT COUNT(*) FROM events WHERE type = 'round_end' AND created_at > now() - interval '30 days') AS rounds_30d,
       (SELECT COALESCE(AVG(value),0) FROM events WHERE type = 'gameplay_stop' AND value BETWEEN 1 AND 7200 AND created_at > now() - interval '30 days') AS avg_session_seconds,
       (SELECT COUNT(*) FROM games WHERE status = 'live') AS creator_games,
       (SELECT COUNT(*) FROM campaigns WHERE type = 'tournament' AND status IN ('active','ended') AND start_at < now()) AS tournaments_run`);
  return { ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(Number(v))])), originals: 3, as_of: new Date().toISOString() };
}

/* ---------- admin ---------- */

export async function adminCampaigns() {
  const rows = await q<CampaignRow & { impressions: string; clicks: string; entrants: string }>(
    `SELECT c.*,
       COALESCE((SELECT SUM(impressions) FROM campaign_stats s WHERE s.campaign_id = c.id), 0) AS impressions,
       COALESCE((SELECT SUM(clicks) FROM campaign_stats s WHERE s.campaign_id = c.id), 0) AS clicks,
       (SELECT COUNT(*) FROM tournament_entries t WHERE t.campaign_id = c.id) AS entrants
     FROM campaigns c WHERE c.status <> 'deleted' ORDER BY c.start_at DESC LIMIT 300`);
  return rows.map((c) => ({
    ...c, booked_cents: Number(c.booked_cents), impressions: Number(c.impressions), clicks: Number(c.clicks), entrants: Number(c.entrants),
    phase: publicCampaign(c).phase,
  }));
}

export async function saveCampaign(b: Record<string, unknown>, existingId?: string) {
  const type = String(b.type) as CampaignType;
  if (!TYPES.includes(type)) throw new UserError(`type must be one of ${TYPES.join(", ")}`);
  const status = ["draft", "active", "paused", "ended", "deleted"].includes(String(b.status)) ? String(b.status) : "draft";
  const advertiser = str(b.advertiser, 80), name = str(b.name, 120);
  if (advertiser.length < 2) throw new UserError("Add the advertiser's name.");
  if (name.length < 2) throw new UserError("Give the campaign a name.");
  const start_at = date(b.start_at, "Start"), end_at = date(b.end_at, "End");
  if (Date.parse(end_at) <= Date.parse(start_at)) throw new UserError("End must be after start.");
  const game_id = str(b.game_id, 40) || null;
  if (game_id && !GAME_ID_RE.test(game_id)) throw new UserError("Pick a game from the list.");
  if ((type === "tournament" || type === "branded_game") && !game_id) throw new UserError("Pick the game this campaign is for.");
  const click_url = httpsUrl(b.click_url, "Click-through link");
  if ((type === "takeover" || type === "sponsored_card") && !click_url) throw new UserError("Add the click-through link.");
  const image_url = httpsUrl(b.image_url, "Image");
  if ((type === "takeover" || type === "sponsored_card") && !image_url) throw new UserError("Upload the main image.");
  const brand_color = /^#[0-9a-fA-F]{6}$/.test(String(b.brand_color ?? "")) ? String(b.brand_color) : "";
  let slug: string | null = null;
  if (type === "tournament") {
    slug = str(b.slug, 60).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    if (slug.length < 2) throw new UserError("Give the tournament a web address (slug), e.g. summer-cup.");
    if (str(b.prize, 400).length < 3) throw new UserError("Describe the prize.");
  }
  const vals = [
    advertiser, name, type, status, start_at, end_at, str(b.headline, 120), str(b.body, 400), str(b.cta_label, 30), click_url,
    image_url, httpsUrl(b.image_mobile_url, "Mobile image"), httpsUrl(b.logo_url, "Logo"), brand_color, game_id, b.exclusive === true,
    slug, str(b.prize, 400), str(b.rules, 6000), Math.min(100, Math.max(1, Number(b.winners) || 3)),
    Math.max(0, Math.round(Number(b.booked_cents) || 0)), str(b.notes, 2000),
  ];
  try {
    if (existingId) {
      const rows = await q<{ id: string }>(
        `UPDATE campaigns SET advertiser=$2, name=$3, type=$4, status=$5, start_at=$6, end_at=$7, headline=$8, body=$9, cta_label=$10,
           click_url=$11, image_url=$12, image_mobile_url=$13, logo_url=$14, brand_color=$15, game_id=$16, exclusive=$17, slug=$18,
           prize=$19, rules=$20, winners=$21, booked_cents=$22, notes=$23, updated_at=now() WHERE id=$1 RETURNING id`, [existingId, ...vals]);
      if (!rows.length) throw new UserError("No such campaign.");
      return { id: existingId };
    }
    const newId = id();
    await q(
      `INSERT INTO campaigns (id, advertiser, name, type, status, start_at, end_at, headline, body, cta_label, click_url, image_url,
         image_mobile_url, logo_url, brand_color, game_id, exclusive, slug, prize, rules, winners, booked_cents, notes, report_token)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
      [newId, ...vals, randomBytes(16).toString("hex")]);
    return { id: newId };
  } catch (e) {
    if (e instanceof UserError) throw e;
    if (String((e as Error).message).includes("campaigns_slug_key")) throw new UserError("That tournament address is already used.");
    throw e;
  }
}

export async function setCampaignStatus(campaignId: string, status: string) {
  if (!["draft", "active", "paused", "ended", "deleted"].includes(status)) throw new UserError("Unknown status.");
  const rows = await q(`UPDATE campaigns SET status = $2, updated_at = now() WHERE id = $1 RETURNING id`, [campaignId, status]);
  if (!rows.length) throw new UserError("No such campaign.");
  return { id: campaignId, status };
}

export async function adminReport(campaignId: string) {
  const [c] = await q<CampaignRow>(`SELECT * FROM campaigns WHERE id = $1`, [campaignId]);
  if (!c) throw new UserError("No such campaign.");
  return { ...(await campaignReport(c)), report_token: c.report_token };
}

export async function entrants(campaignId: string) {
  const [c] = await q<CampaignRow>(`SELECT * FROM campaigns WHERE id = $1`, [campaignId]);
  if (!c) throw new UserError("No such campaign.");
  const board = await standings(c, 1000);
  const people = await q<{ name: string; email: string | null; created_at: string }>(
    `SELECT name, email, created_at FROM tournament_entries WHERE campaign_id = $1 ORDER BY created_at`, [campaignId]);
  const rank = new Map(board.map((b) => [b.name, b]));
  return {
    winners: c.winners,
    entrants: people.map((p) => ({ ...p, rank: rank.get(p.name)?.rank ?? null, score: rank.get(p.name)?.score ?? null, rounds: rank.get(p.name)?.rounds ?? 0 }))
      .sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9)),
  };
}

/* ---------- creative images ---------- */

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const sniff = (b: Uint8Array) =>
  b[0] === 0x89 && b[1] === 0x50 ? "image/png"
  : b[0] === 0xff && b[1] === 0xd8 ? "image/jpeg"
  : b[0] === 0x47 && b[1] === 0x49 ? "image/gif"
  : b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 ? "image/webp"
  : null;

export async function saveAsset(body: Uint8Array, apiUrl: string) {
  if (body.length < 16) throw new UserError("Empty file.");
  if (body.length > 5 * 1024 * 1024) throw new UserError("Images must be 5 MB or smaller.");
  const type = sniff(body);
  if (!type) throw new UserError("Upload a PNG, JPEG, WebP or GIF image.");
  const name = `${id(16)}.${IMAGE_TYPES[type]}`;
  await put(`assets/${name}`, body, type);
  return { url: `${apiUrl}/assets/${name}` };
}

export async function readAsset(name: string) {
  const m = /^([a-z0-9]{16})\.(png|jpg|webp|gif)$/.exec(name);
  if (!m) return null;
  const body = await get(`assets/${name}`);
  if (!body) return null;
  const type = Object.entries(IMAGE_TYPES).find(([, ext]) => ext === m[2])![0];
  return { body, type };
}
