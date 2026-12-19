(function () {
  var W = 600, H = 720, N = 10, SIZES = [5, 4, 3, 3, 2], s;
  var BIG = { x: 100, y: 88, cs: 40 }, SMALL = { x: 200, y: 506, cs: 20 };
  function cellsOf(sh) { var out = []; for (var i = 0; i < sh.n; i++) out.push(sh.v ? [sh.r + i, sh.c] : [sh.r, sh.c + i]); return out; }
  function fits(fleet, sh, skip) {
    var cs = cellsOf(sh);
    if (cs.some(function (p) { return p[0] < 0 || p[1] < 0 || p[0] >= N || p[1] >= N; })) return false;
    return !fleet.some(function (o) { return o !== skip && o !== sh && cellsOf(o).some(function (q) { return cs.some(function (p) { return Math.abs(p[0] - q[0]) <= 0 && Math.abs(p[1] - q[1]) <= 0; }); }); });
  }
  function randomFleet() {
    var fleet = [];
    SIZES.forEach(function (n) { for (var t = 0; t < 500; t++) { var sh = { n: n, v: Math.random() < 0.5, r: K.ri(0, N - 1), c: K.ri(0, N - 1), hits: 0 }; if (fits(fleet, sh)) { fleet.push(sh); return; } } });
    return fleet;
  }
  function shipAt(fleet, r, c) { return fleet.find(function (sh) { return cellsOf(sh).some(function (p) { return p[0] === r && p[1] === c; }); }); }
  function grid() { var g = []; for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(0); } return g; }
  function fire(fleet, shots, r, c) {
    if (shots[r][c]) return null;
    var sh = shipAt(fleet, r, c);
    shots[r][c] = sh ? 2 : 1;
    if (sh) { sh.hits++; if (sh.hits === sh.n) { cellsOf(sh).forEach(function (p) { shots[p[0]][p[1]] = 3; }); return "sunk"; } return "hit"; }
    return "miss";
  }
  function cpuShot() {
    var sh = s.myShots;
    var hits = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (sh[r][c] === 2) hits.push([r, c]);
    var cands = [];
    if (hits.length) {
      hits.forEach(function (h) {
        [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
          var rr = h[0] + d[0], cc = h[1] + d[1]; if (rr < 0 || cc < 0 || rr >= N || cc >= N || sh[rr][cc]) return;
          var w = 1, br = h[0] - d[0], bc = h[1] - d[1]; if (br >= 0 && bc >= 0 && br < N && bc < N && sh[br][bc] === 2) w = 5;
          cands.push({ p: [rr, cc], w: w + Math.random() });
        });
      });
    }
    if (!cands.length) for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (!sh[r][c] && (r + c) % 2 === 0) cands.push({ p: [r, c], w: Math.random() + (r > 1 && r < 8 && c > 1 && c < 8 ? 0.3 : 0) });
    if (!cands.length) for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (!sh[r][c]) cands.push({ p: [r, c], w: Math.random() });
    cands.sort(function (a, b) { return b.w - a.w; });
    return cands[0].p;
  }
  function allSunk(fleet) { return fleet.every(function (sh) { return sh.hits >= sh.n; }); }
  function drawShip(sh, g, alpha) {
    var x = g.x + sh.c * g.cs, y = g.y + sh.r * g.cs, w = (sh.v ? 1 : sh.n) * g.cs, h = (sh.v ? sh.n : 1) * g.cs, c = K.ctx;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
    var cx = x + w / 2, cy = y + h / 2;
    if (!K.spr("ship-" + sh.n, cx, cy, sh.n * g.cs - 4, g.cs - 4, { rot: sh.v ? Math.PI / 2 : 0 })) {
      K.rr(x + 3, y + 3, w - 6, h - 6, g.cs / 2, sh.hits >= sh.n ? "#4a4f5c" : "#9aa7b8", "#56627a", 2);
      for (var i = 0; i < sh.n; i++) K.circle(sh.v ? cx : x + g.cs * (i + 0.5), sh.v ? y + g.cs * (i + 0.5) : cy, g.cs * 0.13, "#56627a");
    }
    c.restore();
  }
  function drawGrid(g, shots, fleet, showShips) {
    var cs = g.cs;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!K.spr("water", g.x + c * cs + cs / 2, g.y + r * cs + cs / 2, cs, cs)) K.rr(g.x + c * cs, g.y + r * cs, cs, cs, 0, (r + c) % 2 ? "#2d6fb3" : "#2a68a8");
    for (var i = 0; i <= N; i++) { K.line(g.x + i * cs, g.y, g.x + i * cs, g.y + N * cs, "rgba(255,255,255,.18)", 1); K.line(g.x, g.y + i * cs, g.x + N * cs, g.y + i * cs, "rgba(255,255,255,.18)", 1); }
    fleet.forEach(function (sh) { if (showShips || sh.hits >= sh.n) drawShip(sh, g); });
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      var v = shots[r][c], x = g.x + c * cs + cs / 2, y = g.y + r * cs + cs / 2;
      if (v === 1) K.circle(x, y, cs * 0.14, "rgba(255,255,255,.75)");
      else if (v >= 2) { K.circle(x, y, cs * 0.32, v === 3 ? "#7a1d1d" : "#ff4d3a"); K.circle(x, y, cs * 0.16, "#ffd23d"); }
    }
  }
  var START = { x: 320, y: 540, w: 200, h: 52 }, SHUF = { x: 80, y: 540, w: 200, h: 52 };
  var game = {
    title: "Fleet Strike", size: [W, H], bg: ["#0f2a4a", "#071526"], accent: "#ff4d3a",
    how: "Hide your fleet, then take turns firing at the enemy grid. Sink all five ships to win.",
    init: function () {
      s = { phase: "place", mine: randomFleet(), theirs: randomFleet(), myShots: grid(), theirShots: grid(), turn: 1, think: 0, drag: null, msg: null, shots: 0 };
      if (K.thumb) { s.phase = "battle"; for (var i = 0; i < 14; i++) fire(s.theirs, s.theirShots, K.ri(0, 9), K.ri(0, 9)); }
    },
    update: function (dt) {
      if (s.msg) { s.msg.t -= dt; if (s.msg.t <= 0) s.msg = null; }
      if (s.think > 0) { s.think -= dt; if (s.think <= 0 && s.phase === "battle") {
        var p = cpuShot(), res = fire(s.mine, s.myShots, p[0], p[1]); s.cpuLast = p;
        K.sfx(res === "miss" ? "pop" : "boom"); if (res !== "miss") K.shake(res === "sunk" ? 10 : 5);
        if (allSunk(s.mine)) { s.phase = "done"; K.sfx("lose"); setTimeout(function () { var left = s.theirs.filter(function (sh) { return sh.hits >= sh.n; }).length; K.over(left * 100, { final: true, msg: "Your fleet was sunk" }); }, 1200); return; }
        if (res !== "miss") s.think = 0.7; else s.turn = 1;
      } }
    },
    draw: function (c) {
      if (s.phase === "place") {
        K.text("Place your fleet", W / 2, 44, { size: 26, weight: 900 });
        K.text("Drag ships to move · tap to rotate", W / 2, 72, { size: 14, color: "#9cc3ea", shadow: false });
        drawGrid(BIG, grid(), s.mine, true);
        if (s.drag && s.drag.ghost) drawShip(s.drag.ghost, BIG, fits(s.mine, s.drag.ghost, s.drag.sh) ? 0.6 : 0.25);
        K.button("Shuffle", SHUF.x, SHUF.y, SHUF.w, SHUF.h, { size: 18, fill: "#2d6fb3" }); K.button("Start battle", START.x, START.y, START.w, START.h, { size: 18 });
        return;
      }
      K.text(s.turn === 1 ? "Your shot — fire at the enemy" : "Enemy firing…", W / 2, 44, { size: 22, weight: 800 });
      var left = s.theirs.filter(function (sh) { return sh.hits < sh.n; }).length;
      K.text("Enemy ships left: " + left, W / 2, 70, { size: 14, color: "#9cc3ea", shadow: false });
      drawGrid(BIG, s.theirShots, s.theirs, false);
      K.text("Your fleet", SMALL.x - 70, SMALL.y + 100, { size: 16, color: "#9cc3ea", shadow: false });
      drawGrid(SMALL, s.myShots, s.mine, true);
      if (s.cpuLast) K.rr(SMALL.x + s.cpuLast[1] * SMALL.cs, SMALL.y + s.cpuLast[0] * SMALL.cs, SMALL.cs, SMALL.cs, 3, null, "#ffd23d", 2);
      K.text("Shots: " + s.shots, W - 60, SMALL.y + 100, { size: 15, color: "#9cc3ea", shadow: false, align: "right" });
      if (s.msg) K.text(s.msg.m, W / 2, BIG.y + 220, { size: 34, weight: 900, color: s.msg.c, stroke: "#071526", lw: 6 });
    },
    down: function (x, y) {
      if (s.phase === "place") {
        if (K.hit(SHUF, x, y)) { s.mine = randomFleet(); K.sfx("swish"); return; }
        if (K.hit(START, x, y)) { s.phase = "battle"; s.mine.forEach(function (sh) { sh.hits = 0; }); K.sfx("power"); return; }
        var r = Math.floor((y - BIG.y) / BIG.cs), c = Math.floor((x - BIG.x) / BIG.cs), sh = shipAt(s.mine, r, c);
        if (sh) s.drag = { sh: sh, r0: r, c0: c, ghost: null, moved: false };
        return;
      }
      if (s.phase !== "battle" || s.turn !== 1) return;
      var rr = Math.floor((y - BIG.y) / BIG.cs), cc = Math.floor((x - BIG.x) / BIG.cs);
      if (rr < 0 || cc < 0 || rr >= N || cc >= N || s.theirShots[rr][cc]) return;
      var res = fire(s.theirs, s.theirShots, rr, cc); s.shots++;
      s.msg = { t: 0.8, m: res === "miss" ? "Miss" : res === "hit" ? "Hit!" : "Sunk!", c: res === "miss" ? "#cfe3ff" : "#ff6a4a" };
      K.sfx(res === "miss" ? "pop" : "boom"); if (res !== "miss") { K.burst(BIG.x + cc * BIG.cs + BIG.cs / 2, BIG.y + rr * BIG.cs + BIG.cs / 2, "#ff9a3a", 16, 160, 4); K.shake(res === "sunk" ? 10 : 4); }
      if (allSunk(s.theirs)) { s.phase = "done"; K.sfx("win"); var sc = Math.max(100, 1500 - (s.shots - 17) * 15); setTimeout(function () { K.over(sc, { win: true, msg: "Victory in " + s.shots + " shots" }); }, 1200); return; }
      if (res === "miss") { s.turn = 2; s.think = 0.8; }
    },
    move: function (x, y, d) {
      if (!d || !s.drag) return;
      var r = Math.floor((y - BIG.y) / BIG.cs), c = Math.floor((x - BIG.x) / BIG.cs), sh = s.drag.sh;
      if (r !== s.drag.r0 || c !== s.drag.c0) s.drag.moved = true;
      if (s.drag.moved) s.drag.ghost = { n: sh.n, v: sh.v, r: sh.r + r - s.drag.r0, c: sh.c + c - s.drag.c0, hits: 0 };
    },
    up: function () {
      var d = s.drag; s.drag = null; if (!d) return;
      if (!d.moved) { var rot = { n: d.sh.n, v: !d.sh.v, r: d.sh.r, c: d.sh.c }; if (fits(s.mine, rot, d.sh)) { d.sh.v = rot.v; K.sfx("click"); } else K.sfx("bad"); return; }
      if (d.ghost && fits(s.mine, d.ghost, d.sh)) { d.sh.r = d.ghost.r; d.sh.c = d.ghost.c; K.sfx("place"); } else K.sfx("bad");
    },
  };
  K.start(game);
})();
