"use client";

import { useEffect, useRef } from "react";

const COLS = 24, ROWS = 14;

/** Original implementation of the classic snake game on a glowing grid. */
export default function NeonSnake({ onOver }: { onOver: (score: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let snake = [{ x: 8, y: 7 }, { x: 7, y: 7 }, { x: 6, y: 7 }];
    let dir = { x: 1, y: 0 };
    let next = dir;
    let food = { x: 16, y: 7 };
    let score = 0;
    let acc = 0;
    let last = performance.now();
    let raf = 0;
    let touch: { x: number; y: number } | null = null;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      cv.width = r.width * devicePixelRatio;
      cv.height = r.height * devicePixelRatio;
    };
    resize();
    const turn = (x: number, y: number) => {
      if (x === -dir.x && y === -dir.y) return;
      next = { x, y };
    };
    const key = (e: KeyboardEvent) => {
      const m: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
      const v = m[e.code];
      if (v) {
        e.preventDefault();
        turn(v[0], v[1]);
      }
    };
    const ts = (e: PointerEvent) => (touch = { x: e.clientX, y: e.clientY });
    const te = (e: PointerEvent) => {
      if (!touch) return;
      const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
        if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
        else turn(0, Math.sign(dy));
      }
      touch = null;
    };
    window.addEventListener("keydown", key);
    cv.addEventListener("pointerdown", ts);
    cv.addEventListener("pointerup", te);
    window.addEventListener("resize", resize);

    const placeFood = () => {
      do food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
      while (snake.some((s) => s.x === food.x && s.y === food.y));
    };

    const step = () => {
      dir = next;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS || snake.some((s) => s.x === head.x && s.y === head.y)) return false;
      snake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        placeFood();
      } else snake.pop();
      return true;
    };

    const draw = () => {
      const W = cv.width, H = cv.height;
      const cell = Math.min(W / COLS, H / ROWS);
      const ox = (W - cell * COLS) / 2, oy = (H - cell * ROWS) / 2;
      ctx.fillStyle = "#0b0e16";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(139,124,255,0.08)";
      for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(ox + x * cell, oy); ctx.lineTo(ox + x * cell, oy + ROWS * cell); ctx.stroke(); }
      for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(ox, oy + y * cell); ctx.lineTo(ox + COLS * cell, oy + y * cell); ctx.stroke(); }
      ctx.shadowBlur = 18;
      ctx.shadowColor = "#ffc23d";
      ctx.fillStyle = "#ffc23d";
      ctx.beginPath();
      ctx.arc(ox + (food.x + 0.5) * cell, oy + (food.y + 0.5) * cell, cell * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "#8b7cff";
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? "#c4bbff" : `rgba(139,124,255,${1 - i / (snake.length + 6)})`;
        const p = cell * 0.08;
        ctx.fillRect(ox + s.x * cell + p, oy + s.y * cell + p, cell - 2 * p, cell - 2 * p);
      });
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f3f5f9";
      ctx.font = `700 ${22 * devicePixelRatio}px "Space Grotesk Variable", sans-serif`;
      ctx.fillText(String(score), 20 * devicePixelRatio, 36 * devicePixelRatio);
    };

    const frame = (now: number) => {
      acc += now - last;
      last = now;
      const tick = Math.max(60, 130 - score * 0.6);
      while (acc >= tick) {
        acc -= tick;
        if (!step()) {
          draw();
          return onOver(score);
        }
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", key);
      cv.removeEventListener("pointerdown", ts);
      cv.removeEventListener("pointerup", te);
      window.removeEventListener("resize", resize);
    };
  }, [onOver]);
  return <canvas ref={ref} className="h-full w-full touch-none" />;
}
