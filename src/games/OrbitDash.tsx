"use client";

import { useEffect, useRef } from "react";

/** Original game: switch between two orbits to dodge meteor arcs. Score = survival time ×10. */
export default function OrbitDash({ onOver }: { onOver: (score: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let alive = true;
    let orbit = 0; // 0 inner, 1 outer
    let angle = 0;
    let t = 0;
    let last = performance.now();
    let spawnIn = 0.8;
    const rocks: { orbit: number; a: number; w: number; life: number }[] = [];
    const resize = () => {
      const r = cv.getBoundingClientRect();
      cv.width = r.width * devicePixelRatio;
      cv.height = r.height * devicePixelRatio;
    };
    resize();
    const flip = () => (orbit = 1 - orbit);
    const key = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown") {
        e.preventDefault();
        flip();
      }
    };
    cv.addEventListener("pointerdown", flip);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", resize);

    const angDist = (a: number, b: number) => {
      const d = Math.abs(((a - b) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      return Math.min(d, Math.PI * 2 - d);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const speed = 1.6 + t * 0.05;
      angle += speed * dt;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        rocks.push({ orbit: Math.random() < 0.5 ? 0 : 1, a: angle + Math.PI * (0.9 + Math.random() * 0.6), w: 0.22 + Math.random() * 0.12, life: 0 });
        spawnIn = Math.max(0.35, 1.1 - t * 0.02);
      }
      const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
      const R = Math.min(W, H);
      const radii = [R * 0.22, R * 0.36];
      ctx.clearRect(0, 0, W, H);
      // stars
      ctx.fillStyle = "#0b0e16";
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) {
        const x = (i * 97.3 + t * 8) % W, y = (i * 53.7) % H;
        ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.08})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // planet
      const g = ctx.createRadialGradient(cx - R * 0.03, cy - R * 0.03, 4, cx, cy, R * 0.12);
      g.addColorStop(0, "#ffb199");
      g.addColorStop(1, "#ff5c4d");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.1, 0, Math.PI * 2);
      ctx.fill();
      // orbits
      radii.forEach((r, i) => {
        ctx.strokeStyle = i === orbit ? "rgba(46,211,183,0.55)" : "rgba(255,255,255,0.12)";
        ctx.lineWidth = 2 * devicePixelRatio;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      // rocks
      for (let i = rocks.length - 1; i >= 0; i--) {
        const k = rocks[i];
        k.life += dt;
        if (angle - k.a > 1.2) { rocks.splice(i, 1); continue; }
        const fade = Math.min(1, k.life * 3);
        ctx.strokeStyle = `rgba(255,194,61,${fade})`;
        ctx.lineWidth = 12 * devicePixelRatio;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, radii[k.orbit], k.a - k.w / 2, k.a + k.w / 2);
        ctx.stroke();
        if (k.orbit === orbit && angDist(angle, k.a) < k.w / 2 + 0.05 && fade >= 1) alive = false;
      }
      // player
      const pr = radii[orbit];
      const px = cx + Math.cos(angle) * pr, py = cy + Math.sin(angle) * pr;
      ctx.fillStyle = "#2ed3b7";
      ctx.shadowColor = "#2ed3b7";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(px, py, 8 * devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // score
      ctx.fillStyle = "#f3f5f9";
      ctx.font = `700 ${22 * devicePixelRatio}px "Space Grotesk Variable", sans-serif`;
      ctx.fillText(String(Math.floor(t * 10)), 20 * devicePixelRatio, 36 * devicePixelRatio);
      ctx.font = `500 ${12 * devicePixelRatio}px "Inter Variable", sans-serif`;
      ctx.fillStyle = "rgba(243,245,249,0.6)";
      ctx.fillText("Tap or press Space to switch orbit", 20 * devicePixelRatio, 56 * devicePixelRatio);
      if (!alive) return onOver(Math.floor(t * 10));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", flip);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
    };
  }, [onOver]);
  return <canvas ref={ref} className="h-full w-full touch-none" />;
}
