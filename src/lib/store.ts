"use client";

import { useSyncExternalStore } from "react";

export interface PlayerState {
  xp: number;
  days: string[]; // ISO dates with at least one round played
  recents: string[];
  liked: Record<string, 1 | -1>;
  best: Record<string, number>;
  questDay: string;
  played: string[]; // distinct games played today
  originalRound: boolean;
  multiplayerVisit: boolean;
}

export const QUESTS = [
  { key: "three", label: "Play 3 different games", xp: 60, target: 3 },
  { key: "original", label: "Finish a round of a Rally Original", xp: 40, target: 1 },
  { key: "mp", label: "Open a multiplayer game", xp: 50, target: 1 },
] as const;

const KEY = "rally-player-v1";
const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

const seed = (): PlayerState => ({
  xp: 320,
  days: [daysAgo(3), daysAgo(2), daysAgo(1)],
  recents: [],
  liked: {},
  best: {},
  questDay: today(),
  played: [],
  originalRound: false,
  multiplayerVisit: false,
});

let state: PlayerState | null = null;
const listeners = new Set<() => void>();
const SERVER = seed();

function load(): PlayerState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...seed(), ...JSON.parse(raw) } : seed();
  } catch {
    state = seed();
  }
  if (state!.questDay !== today()) {
    state = { ...state!, questDay: today(), played: [], originalRound: false, multiplayerVisit: false };
  }
  return state!;
}

function save(next: PlayerState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

export function usePlayer(): PlayerState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    load,
    () => SERVER,
  );
}

export function questProgress(s: PlayerState) {
  return [Math.min(s.played.length, 3), s.originalRound ? 1 : 0, s.multiplayerVisit ? 1 : 0];
}

export function streak(s: PlayerState) {
  const set = new Set(s.days);
  let n = 0;
  let i = set.has(today()) ? 0 : 1;
  while (set.has(daysAgo(i))) {
    n++;
    i++;
  }
  return { count: n, doneToday: set.has(today()) };
}

export const level = (xp: number) => ({ lv: Math.floor(xp / 100) + 1, into: xp % 100 });

type Toast = { title: string; xp: number } | null;
let toast: Toast = null;
const toastListeners = new Set<() => void>();
export function useToast() {
  return useSyncExternalStore(
    (cb) => {
      toastListeners.add(cb);
      return () => toastListeners.delete(cb);
    },
    () => toast,
    () => null,
  );
}
function showToast(t: Toast) {
  toast = t;
  toastListeners.forEach((l) => l());
  setTimeout(() => {
    toast = null;
    toastListeners.forEach((l) => l());
  }, 3500);
}

function withQuestRewards(prev: PlayerState, next: PlayerState): PlayerState {
  const before = questProgress(prev);
  const after = questProgress(next);
  let xp = next.xp;
  QUESTS.forEach((q, i) => {
    if (before[i] < q.target && after[i] >= q.target) {
      xp += q.xp;
      showToast({ title: `Quest complete: ${q.label}`, xp: q.xp });
    }
  });
  return { ...next, xp };
}

export function visitGame(slug: string, multiplayer: boolean) {
  const s = load();
  const recents = [slug, ...s.recents.filter((x) => x !== slug)].slice(0, 12);
  save(withQuestRewards(s, { ...s, recents, multiplayerVisit: s.multiplayerVisit || multiplayer }));
}

export function finishRound(slug: string, score: number, original: boolean) {
  const s = load();
  const days = s.days.includes(today()) ? s.days : [...s.days, today()];
  const played = s.played.includes(slug) ? s.played : [...s.played, slug];
  const best = { ...s.best, [slug]: Math.max(s.best[slug] ?? 0, score) };
  const gained = 10;
  save(withQuestRewards(s, { ...s, xp: s.xp + gained, days, played, best, originalRound: s.originalRound || original }));
  return gained;
}

export function markPlayed(slug: string) {
  const s = load();
  if (s.played.includes(slug)) return;
  save(withQuestRewards(s, { ...s, played: [...s.played, slug] }));
}

export function rate(slug: string, v: 1 | -1) {
  const s = load();
  const liked = { ...s.liked };
  if (liked[slug] === v) delete liked[slug];
  else liked[slug] = v;
  save({ ...s, liked });
}
