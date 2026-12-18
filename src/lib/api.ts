import "server-only";
import { API_URL } from "./site";
import { buildCatalog, type ApiGame, type CatalogData, type Game } from "./catalog";
import { NO_PROMOS, type Promo, type Promos } from "./promos";

/** Catalog from the API, cached for 30 seconds. Falls back to the built-in originals if the API is unreachable. */
export async function getCatalogData(): Promise<CatalogData | null> {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/catalog`, { next: { revalidate: 30 } });
    if (!r.ok) return null;
    return (await r.json()) as CatalogData;
  } catch {
    return null;
  }
}

export async function getCatalog(): Promise<Game[]> {
  return buildCatalog(await getCatalogData());
}

export async function getApiGame(id: string): Promise<{ game: ApiGame; leaderboard: { player: string; score: number }[] } | null> {
  if (!API_URL || !/^[a-z0-9]{10}$/.test(id)) return null;
  try {
    const r = await fetch(`${API_URL}/api/games/${id}`, { next: { revalidate: 30 } });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

/** Running sponsorships (takeover, sponsored cards, branded games, tournaments). Shares the catalog's 30-second cache. */
export async function getPromos(): Promise<Promos> {
  return (await getCatalogData())?.promos ?? NO_PROMOS;
}

export interface TournamentData {
  tournament: Promo; entrants: number;
  leaderboard: { rank: number; name: string; score: number; rounds: number }[];
  me: { name: string; rank: number | null } | null;
}
export async function getTournament(slug: string): Promise<TournamentData | null> {
  if (!API_URL || !/^[a-z0-9-]{2,60}$/.test(slug)) return null;
  try {
    const r = await fetch(`${API_URL}/api/tournaments/${slug}`, { next: { revalidate: 30 } });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

export interface MediaKit {
  plays_30d: number; named_players_30d: number; rounds_30d: number; avg_session_seconds: number;
  creator_games: number; tournaments_run: number; originals: number; as_of: string;
}
export async function getMediaKit(): Promise<MediaKit | null> {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/media-kit`, { next: { revalidate: 300 } });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
