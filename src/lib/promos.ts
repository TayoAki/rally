import { API_URL } from "./site";
import { ORIGINAL_SLUGS } from "./catalog";

export type CampaignType = "takeover" | "tournament" | "branded_game" | "sponsored_card";
export interface Promo {
  id: string; advertiser: string; type: CampaignType; phase: "upcoming" | "live" | "ended"; start_at: string; end_at: string;
  headline: string; body: string; cta_label: string; has_link: boolean; image_url: string; image_mobile_url: string;
  logo_url: string; brand_color: string; game_id: string | null; exclusive: boolean; slug: string | null; prize: string;
  rules: string; winners: number;
}
export interface Promos { takeover: Promo | null; cards: Promo[]; branded: Promo[]; tournaments: Promo[] }
export const NO_PROMOS: Promos = { takeover: null, cards: [], branded: [], tournaments: [] };

export type Placement = "home_takeover" | "home_card" | "home_branded" | "game_sponsor" | "tournament_page" | "tournament_banner" | "tournaments_list";

/** Click-through link: goes via the API so the click is counted, then on to the advertiser's own link. */
export const goUrl = (id: string, p: Placement) => `${API_URL}/go/${id}?p=${p}`;

/** Where a game id lives on the site: originals use o-<slug>, creator games their 10-character id. */
export function gameHref(gameId: string | null) {
  if (!gameId) return "/";
  if (gameId.startsWith("o-")) {
    const slug = gameId.slice(2);
    return ORIGINAL_SLUGS.includes(slug) ? `/game/${slug}/` : "/";
  }
  return `/play/${gameId}/`;
}

export const sponsorFor = (promos: Promos, gameId: string) =>
  promos.branded.find((b) => b.game_id === gameId) ?? null;
export const liveTournamentFor = (promos: Promos, gameId: string) =>
  promos.tournaments.find((t) => t.game_id === gameId && t.phase !== "ended") ?? null;

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

/** Black or white text, whichever reads better on the brand color. */
export function onColor(hex: string) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return "#0d1017";
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#0d1017" : "#ffffff";
}
