(function () {
  var W = 600, H = 720, LEVELS = 10, s, sw = null;
  var DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function slide(rock, n, x, y, d, goal) {
    while (true) {
      var nx = x + d[0], ny = y + d[1];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n || rock[ny * n + nx]) return [x, y];
      x = nx; y = ny; if (x === goal[0] && y === goal[1]) return [x, y];
    }
  }
  function bfs(L) {
    var q = [[L.start[0], L.start[1], 0]], seen = {}; seen[L.start] = 1;
    while (q.length) {
      var c = q.shift(); if (c[0] === L.goal[0] && c[1] === L.goal[1]) return c[2];
      for (var k in DIRS) { var p = slide(L.rock, L.n, c[0], c[1], DIRS[k], L.goal); if (!seen[p]) { seen[p] = 1; q.push([p[0], p[1], c[2] + 1]); } }
    }
    return -1;
  }
  function gen(level) {
    var n = Math.min(7 + Math.floor(level / 2), 11), want = Math.min(3 + level, 12), best = null;
    for (var t = 0; t < 400; t++) {
      var rock = []; for (var i = 0; i < n * n; i++) rock.push(Math.random() < 0.14 + level * 0.005);
      var start = [K.ri(0, n - 1), K.ri(0, n - 1)], goal = [K.ri(0, n - 1), K.ri(0, n - 1)];
      rock[start[1] * n + start[0]] = false; rock[goal[1] * n + goal[0]] = false;
      var L = { n: n, rock: rock, start: start, goal: goal }, m = bfs(L);
      if (m < 2) continue; L.par = m;
      if (!best || Math.abs(m - want) < Math.abs(best.par - want)) best = L;
      if (m >= want) return L;
    }
    return best;
  }
  function level() { s.L = gen(s.level); s.pos = s.L.start.slice(); s.moves = 0; s.anim = null; }
  function go(k) {
    if (s.anim) return;
    var L = s.L, to = slide(L.rock, L.n, s.pos[0], s.pos[1], DIRS[k], L.goal);
    if (to[0] === s.pos[0] && to[1] === s.pos[1]) { K.sfx("tick"); return; }
    s.anim = { from: s.pos.slice(), to: to, t: 0, dur: Math.max(0.08, (Math.abs(to[0] - s.pos[0]) + Math.abs(to[1] - s.pos[1])) * 0.05) };
    s.moves++; K.sfx("swish", 1.4);
  }
  function geo() { var cs = Math.floor(500 / s.L.n); return { cs: cs, x: (W - cs * s.L.n) / 2, y: 120 }; }
  var RESET = { x: 60, y: H - 66, w: 200, h: 46 }, SKIP = { x: 340, y: H - 66, w: 200, h: 46 };
  var game = {
    title: "Ice Slide", size: [W, H], bg: ["#9fd8ff", "#dff3ff"], accent: "#3c8cff",
    how: "You slide until something stops you. Reach the goal in as few moves as you can.",
    init: function () { s = { level: 0, score: 0, skips: 2 }; level(); },
    update: function (dt) {
      if (!s.anim) return;
      s.anim.t += dt / s.anim.dur;
      if (s.anim.t >= 1) {
        s.pos = s.anim.to; s.anim = null; K.sfx("place", 0.8);
        if (s.pos[0] === s.L.goal[0] && s.pos[1] === s.L.goal[1]) {
          var pts = 100 + s.L.par * 15 + (s.moves <= s.L.par ? 100 : 0); s.score += pts; K.sfx("win"); K.pop(s.moves <= s.L.par ? "Perfect! +" + pts : "+" + pts, W / 2, 110, "#2e8b57", 30);
          s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "All ponds crossed!" }); setTimeout(level, 500);
        }
      }
    },
    draw: function (c) {
      var g = geo(), L = s.L;
      for (var i = 0; i < L.n * L.n; i++) {
        var x = g.x + (i % L.n) * g.cs, y = g.y + Math.floor(i / L.n) * g.cs;
        K.rr(x + 1, y + 1, g.cs - 2, g.cs - 2, 4, ((i % L.n) + Math.floor(i / L.n)) % 2 ? "#eaf7ff" : "#f6fcff");
        if (L.rock[i] && !K.spr("rock", x + g.cs / 2, y + g.cs / 2, g.cs * 0.9, g.cs * 0.9)) { K.circle(x + g.cs / 2, y + g.cs / 2 + 2, g.cs * 0.4, "#7a7f8f", "#4a4f5f", 2); K.circle(x + g.cs * 0.4, y + g.cs * 0.4, g.cs * 0.12, "rgba(255,255,255,.3)"); }
      }
      var gx = g.x + L.goal[0] * g.cs + g.cs / 2, gy = g.y + L.goal[1] * g.cs + g.cs / 2;
      if (!K.spr("goal", gx, gy, g.cs * 0.9, g.cs * 0.9)) { K.circle(gx, gy, g.cs * 0.36, "#1b3f99"); K.circle(gx, gy, g.cs * 0.22, "#2d5bd7"); }
      var p = s.pos; if (s.anim) { var t = K.ease(Math.min(1, s.anim.t)); p = [K.lerp(s.anim.from[0], s.anim.to[0], t), K.lerp(s.anim.from[1], s.anim.to[1], t)]; }
      var px = g.x + p[0] * g.cs + g.cs / 2, py = g.y + p[1] * g.cs + g.cs / 2;
      if (!K.spr("slider", px, py, g.cs * 0.85, g.cs * 0.85)) { K.circle(px, py + 2, g.cs * 0.34, "#1b1f2a"); K.circle(px, py + 6, g.cs * 0.22, "#fff"); K.circle(px - g.cs * 0.1, py - g.cs * 0.1, g.cs * 0.06, "#fff"); K.circle(px + g.cs * 0.1, py - g.cs * 0.1, g.cs * 0.06, "#fff"); K.poly([px - 5, py - 2, px + 5, py - 2, px, py + 5], "#ffb347"); }
      K.text("Pond " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left", color: "#1b3f99", shadow: false });
      K.text(String(s.score), W - 70, 50, { size: 22, weight: 900, align: "right", color: "#1b3f99", shadow: false });
      K.text("Moves " + s.moves + "  ·  Par " + L.par, W / 2, 100, { size: 16, color: "#1b3f99", shadow: false });
      K.button("Restart", RESET.x, RESET.y, RESET.w, RESET.h, { size: 18 });
      K.button("Skip (" + s.skips + ")", SKIP.x, SKIP.y, SKIP.w, SKIP.h, { size: 18, fill: s.skips ? null : "rgba(0,0,0,.2)" });
    },
    down: function (x, y) {
      if (K.hit(RESET, x, y)) { s.pos = s.L.start.slice(); s.moves = 0; s.anim = null; K.sfx("click"); return; }
      if (K.hit(SKIP, x, y)) { if (!s.skips) return; s.skips--; s.level++; if (s.level >= LEVELS) return K.over(s.score); level(); return; }
      sw = { x: x, y: y };
    },
    up: function (x, y) { if (!sw) return; var dx = x - sw.x, dy = y - sw.y; sw = null; if (Math.hypot(dx, dy) < 25) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u"); },
    key: function (k, d) { if (!d) return; var m = { arrowup: "u", w: "u", arrowdown: "d", s: "d", arrowleft: "l", a: "l", arrowright: "r", d: "r" }[k]; if (m) go(m); },
  };
  K.start(game);
})();
