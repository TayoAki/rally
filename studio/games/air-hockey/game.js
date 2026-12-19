(function () {
  var W = 540, H = 720, M = 30, MR = 34, PR = 22, GW = 170, s, ptrs = {};
  function servePuck(toward) { s.puck = { x: W / 2, y: H / 2 + (toward > 0 ? 60 : -60), vx: 0, vy: 0 }; s.wait = 0.6; }
  function mallet(m, tx, ty, dt, top) {
    var minY = top ? M + MR : H / 2 + MR, maxY = top ? H / 2 - MR : H - M - MR;
    tx = K.clamp(tx, M + MR, W - M - MR); ty = K.clamp(ty, minY, maxY);
    var nx = m.x + K.clamp(tx - m.x, -1400 * dt, 1400 * dt), ny = m.y + K.clamp(ty - m.y, -1400 * dt, 1400 * dt);
    m.vx = (nx - m.x) / Math.max(dt, 1e-3); m.vy = (ny - m.y) / Math.max(dt, 1e-3); m.x = nx; m.y = ny;
  }
  function collide(m) {
    var p = s.puck, dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
    if (d < MR + PR && d > 0) {
      var nx = dx / d, ny = dy / d; p.x = m.x + nx * (MR + PR); p.y = m.y + ny * (MR + PR);
      var rel = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny;
      if (rel < 0) { p.vx -= 1.9 * rel * nx; p.vy -= 1.9 * rel * ny; K.sfx("hit", 1.6); }
      var sp = Math.hypot(p.vx, p.vy); if (sp > 1500) { p.vx *= 1500 / sp; p.vy *= 1500 / sp; }
    }
  }
  var game = {
    title: "Air Hockey", size: [W, H], bg: "#0f2a44", accent: "#3ccfe0",
    how: "Drag your mallet. Two players: each takes one half.",
    modes: [{ id: "ai", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function (mode) {
      s = { mode: mode || "ai", me: { x: W / 2, y: H - 110, vx: 0, vy: 0 }, op: { x: W / 2, y: 110, vx: 0, vy: 0 }, ms: 0, os: 0, tx: W / 2, ty: H - 110, ox: W / 2, oy: 110, wait: 0 };
      servePuck(1);
    },
    update: function (dt) {
      var kx = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0), ky = (K.keys.arrowdown || K.keys.s ? 1 : 0) - (K.keys.arrowup || K.keys.w ? 1 : 0);
      if (kx || ky) { s.tx = s.me.x + kx * 60; s.ty = s.me.y + ky * 60; }
      mallet(s.me, s.tx, s.ty, dt, false);
      var p = s.puck;
      if (s.mode === "ai") {
        var lvl = Math.min(s.ms + s.os, 10), home = { x: W / 2, y: 90 };
        var tx = p.y < H / 2 + 40 ? p.x + K.clamp(p.vx * 0.08, -40, 40) : K.lerp(home.x, p.x, 0.4);
        var ty = p.y < H / 2 ? (p.vy < 120 ? p.y - 10 : Math.min(p.y - 50, H / 2 - MR)) : home.y;
        var spd = 0.55 + lvl * 0.04;
        mallet(s.op, s.op.x + (tx - s.op.x) * spd, s.op.y + (ty - s.op.y) * spd, dt, true);
      } else mallet(s.op, s.ox, s.oy, dt, true);
      if (s.wait > 0) { s.wait -= dt; return; }
      for (var st = 0; st < 4; st++) {
        var d = dt / 4;
        p.x += p.vx * d; p.y += p.vy * d;
        if (p.x < M + PR) { p.x = M + PR; p.vx = Math.abs(p.vx) * 0.92; K.sfx("tick"); }
        if (p.x > W - M - PR) { p.x = W - M - PR; p.vx = -Math.abs(p.vx) * 0.92; K.sfx("tick"); }
        var inGoal = Math.abs(p.x - W / 2) < GW / 2 - PR / 2;
        if (p.y < M + PR && !inGoal) { p.y = M + PR; p.vy = Math.abs(p.vy) * 0.92; K.sfx("tick"); }
        if (p.y > H - M - PR && !inGoal) { p.y = H - M - PR; p.vy = -Math.abs(p.vy) * 0.92; K.sfx("tick"); }
        collide(s.me); collide(s.op);
      }
      p.vx *= Math.pow(0.82, dt); p.vy *= Math.pow(0.82, dt);
      if (p.y < -PR || p.y > H + PR) {
        var meScored = p.y < 0;
        if (meScored) s.ms++; else s.os++;
        K.sfx(meScored || s.mode === "pvp" ? "win" : "bad"); K.shake(10); K.burst(p.x, meScored ? 20 : H - 20, "#ffd166", 30, 260, 4);
        if (s.ms >= 7 || s.os >= 7) {
          if (s.mode === "pvp") return K.over(Math.max(s.ms, s.os) * 100, { win: true, msg: (s.ms > s.os ? "Bottom" : "Top") + " player wins!" });
          return K.over(s.ms * 100 + (s.ms > s.os ? 500 : 0), { win: s.ms > s.os, msg: s.ms > s.os ? "You win " + s.ms + "–" + s.os : "Computer wins " + s.os + "–" + s.ms });
        }
        servePuck(meScored ? -1 : 1);
      }
    },
    draw: function (c) {
      if (!K.bgArt("table")) {
        K.rr(6, 6, W - 12, H - 12, 40, "#e9f4fb", "#2a5f8a", 12);
        K.line(M, H / 2, W - M, H / 2, "rgba(255,92,108,.6)", 4); K.circle(W / 2, H / 2, 70, null, "rgba(255,92,108,.6)", 4); K.circle(W / 2, H / 2, 8, "rgba(255,92,108,.6)");
        K.circle(W / 2, M, 110, null, "rgba(60,124,255,.4)", 4); K.circle(W / 2, H - M, 110, null, "rgba(60,124,255,.4)", 4);
        for (var hx = 50; hx < W; hx += 40) for (var hy = 50; hy < H; hy += 40) K.circle(hx, hy, 1.5, "rgba(42,95,138,.18)");
      }
      K.rr(W / 2 - GW / 2, 0, GW, M - 4, 6, "#10131c"); K.rr(W / 2 - GW / 2, H - M + 4, GW, M - 4, 6, "#10131c");
      var p = s.puck;
      if (!K.spr("puck", p.x, p.y, PR * 2.2, PR * 2.2)) { K.circle(p.x + 2, p.y + 3, PR, "rgba(0,0,0,.25)"); K.circle(p.x, p.y, PR, "#1b1f2a"); K.circle(p.x, p.y, PR * 0.6, null, "#ffd166", 3); }
      [[s.me, "#ff5c6c"], [s.op, "#3c7cff"]].forEach(function (m) {
        var o = m[0];
        if (K.spr("mallet", o.x, o.y, MR * 2.2, MR * 2.2)) { c.globalCompositeOperation = "multiply"; K.circle(o.x, o.y, MR, m[1]); c.globalCompositeOperation = "source-over"; return; }
        K.circle(o.x + 2, o.y + 4, MR, "rgba(0,0,0,.25)"); K.circle(o.x, o.y, MR, m[1]); K.circle(o.x, o.y, MR * 0.62, K.shade(m[1], -0.25)); K.circle(o.x, o.y, MR * 0.35, K.shade(m[1], 0.3));
      });
      K.text(String(s.os), W - 60, H / 2 - 40, { size: 44, weight: 900, color: "rgba(60,124,255,.7)", shadow: false });
      K.text(String(s.ms), W - 60, H / 2 + 44, { size: 44, weight: 900, color: "rgba(255,92,108,.7)", shadow: false });
    },
    down: function (x, y, e) { ptrs[e ? e.pointerId : 0] = y > H / 2 ? "me" : "op"; this.move(x, y, true, e); },
    move: function (x, y, d, e) {
      var who = ptrs[e ? e.pointerId : 0] || (y > H / 2 ? "me" : "op");
      if (!d && e && e.pointerType !== "mouse") return;
      if (who === "me" || s.mode === "ai") { s.tx = x; s.ty = y; } else { s.ox = x; s.oy = y; }
    },
    up: function (x, y, e) { delete ptrs[e ? e.pointerId : 0]; },
  };
  K.start(game);
})();
