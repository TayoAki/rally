import "server-only";
import { API_URL } from "./site";
import { buildCatalog, type ApiGame, type CatalogData, type Game } from "./catalog";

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
