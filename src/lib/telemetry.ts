"use client";

import { API_URL } from "./site";

const SESSION_KEY = "rally-session";
function session() {
  try {
    let s = sessionStorage.getItem(SESSION_KEY);
    if (!s) {
      s = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(SESSION_KEY, s);
    }
    return s;
  } catch {
    return "nosession";
  }
}

/** Report a play event to the Rally API (plays, scores, ad impressions). Fire-and-forget. */
export function track(gameId: string, type: string, value?: number | null, player?: string | null, pid?: string | null) {
  if (!API_URL) return;
  const body = JSON.stringify({ game_id: gameId, session: session(), type, value: value ?? null, player: player ?? null, pid: pid ?? null });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon(`${API_URL}/api/events`, new Blob([body], { type: "text/plain" }));
    else fetch(`${API_URL}/api/events`, { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
  } catch {
    /* offline */
  }
}

export async function sendVote(statId: string, voter: string, value: 1 | -1 | 0) {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/games/${statId}/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ voter, value }),
    });
    return r.ok ? ((await r.json()) as { likes: number; dislikes: number }) : null;
  } catch {
    return null;
  }
}

export async function fetchDetail(statId: string) {
  if (!API_URL) return null;
  try {
    const r = await fetch(`${API_URL}/api/games/${statId}`);
    return r.ok ? ((await r.json()) as { leaderboard: { player: string; score: number }[]; likes?: number; dislikes?: number; plays_7d?: number }) : null;
  } catch {
    return null;
  }
}

/** Show a Google H5 interstitial at a natural break, if ads are configured. */
export function adBreakNext(name: string, statId: string) {
  const w = window as unknown as { adBreak?: (o: Record<string, unknown>) => void };
  if (typeof w.adBreak !== "function") return;
  try {
    w.adBreak({ type: "next", name, beforeAd: () => track(statId, "ad_shown", 1) });
  } catch {
    /* ignore */
  }
}

/** Count a sponsored placement as seen, once per page session. */
export function trackPromoView(id: string, placement: string) {
  if (!API_URL) return;
  const k = `rally-pv:${id}:${placement}:${location.pathname}`;
  try {
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {
    /* private mode: still count */
  }
  const body = JSON.stringify({ placement });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon(`${API_URL}/api/promos/${id}/view`, new Blob([body], { type: "text/plain" }));
    else fetch(`${API_URL}/api/promos/${id}/view`, { method: "POST", headers: { "content-type": "text/plain" }, body, keepalive: true });
  } catch {
    /* offline */
  }
}
