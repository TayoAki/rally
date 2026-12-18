"use client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export interface CreatorGame {
  id: string;
  title: string;
  description: string;
  how_to_play: string;
  genre: string;
  controls: string[];
  minutes: number;
  multiplayer: "solo" | "co-op" | "versus";
  saves: boolean;
  made_with: string;
  developer: string;
  status: string;
  listed: boolean;
  version: number;
  play_url: string;
  created_at: string;
}

export async function fetchCreatorGame(id: string) {
  const r = await fetch(`${API_URL}/api/games/${encodeURIComponent(id)}`);
  if (!r.ok) return null;
  return (await r.json()) as { game: CreatorGame; leaderboard: number[]; plays: number };
}

export async function fetchLiveCreatorGames() {
  if (!API_URL) return [];
  try {
    const r = await fetch(`${API_URL}/api/games`);
    if (!r.ok) return [];
    return ((await r.json()) as { games: CreatorGame[] }).games;
  } catch {
    return [];
  }
}

/** Stable art colours from the game id. */
export function creatorColors(id: string): [string, string] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const a = h % 360;
  return [`hsl(${a} 85% 60%)`, `hsl(${(a + 50) % 360} 70% 32%)`];
}
