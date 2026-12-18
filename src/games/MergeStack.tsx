"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Grid = number[][];
const N = 4;
const COLORS: Record<number, string> = {
  2: "#2a3242", 4: "#33405a", 8: "#2ed3b7", 16: "#22b39b", 32: "#8b7cff", 64: "#6f5ff0",
  128: "#ffc23d", 256: "#ff9f3d", 512: "#ff5c4d", 1024: "#e8473a", 2048: "#ff4d6a",
};

const empty = (): Grid => Array.from({ length: N }, () => Array(N).fill(0));
function addTile(g: Grid): Grid {
  const cells: [number, number][] = [];
  g.forEach((r, y) => r.forEach((v, x) => !v && cells.push([y, x])));
  if (!cells.length) return g;
  const [y, x] = cells[Math.floor(Math.random() * cells.length)];
  const n = g.map((r) => [...r]);
  n[y][x] = Math.random() < 0.9 ? 2 : 4;
  return n;
}
function slideRow(row: number[]): [number[], number] {
  const vals = row.filter(Boolean);
  let gained = 0;
  const out: number[] = [];
  for (let i = 0; i < vals.length; i++) {
    if (vals[i] === vals[i + 1]) {
      out.push(vals[i] * 2);
      gained += vals[i] * 2;
      i++;
    } else out.push(vals[i]);
  }
  while (out.length < N) out.push(0);
  return [out, gained];
}
function move(g: Grid, d: "left" | "right" | "up" | "down"): [Grid, number, boolean] {
  let gained = 0;
  const rot = (m: Grid) => m[0].map((_, i) => m.map((r) => r[i]));
  let m = g.map((r) => [...r]);
  if (d === "up" || d === "down") m = rot(m);
  m = m.map((r) => {
    const src = d === "right" || d === "down" ? [...r].reverse() : r;
    const [s, gg] = slideRow(src);
    gained += gg;
    return d === "right" || d === "down" ? s.reverse() : s;
  });
  if (d === "up" || d === "down") m = rot(m);
  const changed = JSON.stringify(m) !== JSON.stringify(g);
  return [m, gained, changed];
}
const canMove = (g: Grid) => (["left", "right", "up", "down"] as const).some((d) => move(g, d)[2]);

/** Original sliding-merge number puzzle. */
export default function MergeStack({ onOver }: { onOver: (score: number) => void }) {
  const [grid, setGrid] = useState<Grid>(() => addTile(addTile(empty())));
  const [score, setScore] = useState(0);
  const gridRef = useRef(grid);
  const scoreRef = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const over = useRef(false);

  const go = useCallback(
    (d: "left" | "right" | "up" | "down") => {
      if (over.current) return;
      const [m, gained, changed] = move(gridRef.current, d);
      if (!changed) return;
      const n = addTile(m);
      gridRef.current = n;
      scoreRef.current += gained;
      setGrid(n);
      setScore(scoreRef.current);
      if (!canMove(n)) {
        over.current = true;
        const final = scoreRef.current;
        setTimeout(() => onOver(final), 400);
      }
    },
    [onOver],
  );

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const m: Record<string, "left" | "right" | "up" | "down"> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down" };
      if (m[e.code]) {
        e.preventDefault();
        go(m[e.code]);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);

  return (
    <div
      className="flex h-full w-full touch-none select-none flex-col items-center justify-center gap-3 bg-[#0b0e16] p-3"
      onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        if (!start.current) return;
        const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        start.current = null;
      }}
    >
      <div className="flex w-full max-w-[min(100%,420px)] items-center justify-between" style={{ maxWidth: "min(420px, calc(100% - 0px))" }}>
        <span className="font-display text-2xl font-bold">{score}</span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">Arrow keys or swipe</span>
          <button
            onClick={() => {
              over.current = true;
              onOver(score);
            }}
            className="rounded-full border border-line bg-raised px-3 py-1 text-xs font-semibold text-muted hover:text-text"
          >
            End round
          </button>
        </div>
      </div>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center" style={{ containerType: "size" }}>
      <div className="grid aspect-square grid-cols-4 gap-2 rounded-2xl bg-surface p-2" style={{ width: "min(100cqw, 100cqh, 420px)" }}>
        {grid.flat().map((v, i) => (
          <div
            key={i}
            className="grid place-items-center rounded-xl font-display text-lg font-bold transition-colors sm:text-2xl"
            style={{ background: v ? COLORS[v] ?? "#ff4d6a" : "#151a24", color: v >= 8 ? "#0d1017" : "#f3f5f9" }}
          >
            {v || ""}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
