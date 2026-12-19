(function () {
  var W = 540, H = 720, N = 8, CS = 62, GX = (W - N * CS) / 2, GY = 170, s, drag = null;
  var COL = ["#ff4d5e", "#ff9f45", "#ffd166", "#5ee38b", "#3c9cff", "#b47cff"];
  function gem(t) { return { t: t == null ? K.ri(0, 5) : t, sp: null, oy: 0, pop: 0 }; }
  function at(r, c) { return r >= 0 && c >= 0 && r < N && c < N ? s.g[r][c] : null; }
  function findMatches() {
    var hits = [], groups = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N;) { var t = s.g[r][c].t, e = c; while (e + 1 < N && s.g[r][e + 1].t === t) e++; if (e - c >= 2) groups.push({ cells: range(c, e).map(function (x) { return [r, x]; }), dir: "row" }); c = e + 1; }
    for (var c2 = 0; c2 < N; c2++) for (var r2 = 0; r2 < N;) { var t2 = s.g[r2][c2].t, e2 = r2; while (e2 + 1 < N && s.g[e2 + 1][c2].t === t2) e2++; if (e2 - r2 >= 2) groups.push({ cells: range(r2, e2).map(function (y) { return [y, c2]; }), dir: "col" }); r2 = e2 + 1; }
    groups.forEach(function (g) { g.cells.forEach(function (p) { hits.push(p); }); });
    return { groups: groups, hits: hits };
  }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function hasMove() {
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) for (var d = 0; d < 2; d++) {
      var r2 = r + (d ? 1 : 0), c2 = c + (d ? 0 : 1); if (r2 >= N || c2 >= N) continue;
      swapCells(r, c, r2, c2); var ok = findMatches().hits.length > 0 || s.g[r][c].sp === "bomb" || s.g[r2][c2].sp === "bomb"; swapCells(r, c, r2, c2); if (ok) return true;
    }
    return false;
  }
  function swapCells(r, c, r2, c2) { var t = s.g[r][c]; s.g[r][c] = s.g[r2][c2]; s.g[r2][c2] = t; }
  function fill() {
    s.g = [];
    for (var r = 0; r < N; r++) { s.g.push([]); for (var c = 0; c < N; c++) { var t; do { t = K.ri(0, 5); } while ((c >= 2 && s.g[r][c - 1].t === t && s.g[r][c - 2].t === t) || (r >= 2 && s.g[r - 1][c].t === t && s.g[r - 2][c].t === t)); s.g[r].push(gem(t)); } }
    if (!hasMove()) fill();
  }
  function trySwap(r, c, r2, c2) {
    if (s.busy || !at(r2, c2) || Math.abs(r - r2) + Math.abs(c - c2) !== 1 || s.moves <= 0) return;
    var A = s.g[r][c], B = s.g[r2][c2];
    swapCells(r, c, r2, c2); s.anim = { r: r, c: c, r2: r2, c2: c2, t: 0 };
    if (A.sp === "bomb" || B.sp === "bomb") {
      var color = A.sp === "bomb" ? B.t : A.t, kill = [];
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (s.g[y][x].t === color || s.g[y][x] === A || s.g[y][x] === B) kill.push([y, x]);
      s.moves--; s.combo = 1; K.sfx("power"); s.busy = true; s.pending = { kill: kill }; return;
    }
    var m = findMatches();
    if (!m.hits.length) { s.revert = true; K.sfx("bad"); s.busy = true; return; }
    s.moves--; s.combo = 1; s.busy = true; s.swapAt = [[r2, c2], [r, c]];
  }
  function resolve(killList) {
    var m = killList ? { groups: [], hits: killList } : findMatches();
    if (!m.hits.length) { s.busy = false; s.combo = 0; if (!hasMove()) { K.pop("Shuffle!", W / 2, H / 2, "#fff", 28); fill(); } afterMove(); return; }
    var kill = {}, specials = [];
    m.hits.forEach(function (p) { kill[p[0] + "," + p[1]] = true; });
    m.groups.forEach(function (g) {
      if (g.cells.length >= 4) {
        var spot = (s.swapAt || []).find(function (p) { return g.cells.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); }) || g.cells[Math.floor(g.cells.length / 2)];
        specials.push({ r: spot[0], c: spot[1], t: s.g[spot[0]][spot[1]].t, sp: g.cells.length >= 5 ? "bomb" : g.dir === "row" ? "col" : "row" });
      }
    });
    var again = true;
    while (again) {
      again = false;
      Object.keys(kill).forEach(function (k) {
        var p = k.split(",").map(Number), gm = s.g[p[0]][p[1]];
        if (gm.sp === "row" || gm.sp === "col") { gm.spUsed = gm.sp; gm.sp = null; for (var i = 0; i < N; i++) { var kk = gm.spUsed === "row" ? p[0] + "," + i : i + "," + p[1]; if (!kill[kk]) { kill[kk] = true; again = true; } } K.sfx("boom", 1.4); }
      });
    }
    var n = Object.keys(kill).length, pts = n * 10 * s.combo;
    s.score += pts; s.combo++;
    K.sfx("pop", 0.9 + s.combo * 0.08);
    Object.keys(kill).forEach(function (k) { var p = k.split(",").map(Number); K.burst(GX + p[1] * CS + CS / 2, GY + p[0] * CS + CS / 2, COL[s.g[p[0]][p[1]].t], 5, 150, 3); s.g[p[0]][p[1]] = null; });
    specials.forEach(function (sp) { var g2 = gem(sp.t); g2.sp = sp.sp; g2.lastR = sp.r; s.g[sp.r][sp.c] = g2; });
    if (s.combo > 2) K.pop("Combo x" + (s.combo - 1), W / 2, GY - 30, "#ffd166", 26);
    for (var c = 0; c < N; c++) {
      var col = [];
      for (var r = N - 1; r >= 0; r--) if (s.g[r][c]) col.push(s.g[r][c]);
      var k = col.length;
      for (var i = 0; i < N; i++) {
        var row = N - 1 - i, gg;
        if (i < k) { gg = col[i]; gg.oy = ((gg.lastR == null ? row : gg.lastR) - row) * CS; }
        else { gg = gem(); gg.oy = -(N - k) * CS; }
        gg.lastR = row; s.g[row][c] = gg;
      }
    }
    s.falling = true; s.swapAt = null;
  }
  function afterMove() {
    if (s.score >= s.target) { s.level++; K.sfx("win"); K.pop("Level " + s.level + "!", W / 2, H / 2, "#5ee38b", 34); s.target = Math.round(s.target + 1500 + s.level * 600); s.moves += 20; }
    else if (s.moves <= 0) K.over(s.score, { msg: "Out of moves" });
  }
  var game = {
    title: "Gem Swap", size: [W, H], bg: ["#2a1e4a", "#120c24"], accent: "#b47cff",
    how: "Drag a gem onto its neighbour to match three or more.",
    init: function () { s = { score: 0, moves: 25, target: 2000, level: 1, combo: 0, busy: false, sel: null }; fill(); for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) s.g[r][c].lastR = r; },
    cont: function () { s.moves = 6; },
    update: function (dt) {
      if (s.anim) { s.anim.t += dt / 0.16; if (s.anim.t >= 1) { var a = s.anim; s.anim = null; if (s.revert) { swapCells(a.r, a.c, a.r2, a.c2); s.revert = false; s.busy = false; } else if (s.pending) { var k = s.pending.kill; s.pending = null; resolve(k); } else resolve(); } return; }
      if (s.falling) {
        var moving = false;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var gm = s.g[r][c]; if (gm.oy < 0) { gm.oy = Math.min(0, gm.oy + 1100 * dt); moving = true; } }
        if (!moving) { s.falling = false; resolve(); }
      }
    },
    draw: function (c) {
      K.bgArt();
      K.rr(GX - 8, GY - 8, N * CS + 16, N * CS + 16, 16, "rgba(255,255,255,.06)");
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        if ((r + cc) % 2) K.rr(GX + cc * CS, GY + r * CS, CS, CS, 6, "rgba(255,255,255,.03)");
        var gm = s.g[r][cc]; if (!gm) continue;
        var x = GX + cc * CS + CS / 2, y = GY + r * CS + CS / 2 + gm.oy;
        if (s.anim) { var a = s.anim, t = K.ease(Math.min(1, a.t)); if (r === a.r && cc === a.c) { x = K.lerp(GX + a.c2 * CS + CS / 2, x, t); y = K.lerp(GY + a.r2 * CS + CS / 2, y, t); } if (r === a.r2 && cc === a.c2) { x = K.lerp(GX + a.c * CS + CS / 2, x, t); y = K.lerp(GY + a.r * CS + CS / 2, y, t); } if (s.revert) { var back = 1 - t; void back; } }
        if (y < GY - CS / 2) continue;
        var sel = s.sel && s.sel[0] === r && s.sel[1] === cc, sz = sel ? 1.12 : 1;
        if (gm.sp === "bomb") { K.glow("#fff", 16); K.circle(x, y, 24, K.grad(x - 24, y - 24, x + 24, y + 24, COL)); K.noGlow(); K.circle(x, y, 10, "#fff"); continue; }
        if (!K.spr("gem-" + (gm.t + 1), x, y, 52 * sz, 52 * sz)) {
          var col = COL[gm.t];
          c.save(); c.translate(x, y); c.scale(sz, sz);
          var shapes = [[0, -24, 22, -6, 14, 22, -14, 22, -22, -6], [0, -24, 24, 0, 0, 24, -24, 0], [-20, -20, 20, -20, 20, 20, -20, 20], [0, -25, 22, 12, -22, 12], [-12, -22, 12, -22, 24, 0, 12, 22, -12, 22, -24, 0], [0, -24, 7, -7, 24, 0, 7, 7, 0, 24, -7, 7, -24, 0, -7, -7]];
          K.poly(shapes[gm.t], K.grad(-20, -24, 20, 24, [K.shade(col, 0.45), col, K.shade(col, -0.35)]), K.shade(col, -0.45), 2);
          K.poly([-8, -14, 0, -18, 6, -10, -4, -6], "rgba(255,255,255,.55)");
          c.restore();
        }
        if (gm.sp === "row") { K.line(x - 22, y, x + 22, y, "#fff", 4); K.poly([x - 26, y, x - 18, y - 6, x - 18, y + 6], "#fff"); K.poly([x + 26, y, x + 18, y - 6, x + 18, y + 6], "#fff"); }
        if (gm.sp === "col") { K.line(x, y - 22, x, y + 22, "#fff", 4); K.poly([x, y - 26, x - 6, y - 18, x + 6, y - 18], "#fff"); K.poly([x, y + 26, x - 6, y + 18, x + 6, y + 18], "#fff"); }
      }
      K.rr(20, 20, W - 40, 110, 18, "rgba(0,0,0,.35)");
      K.text(String(s.score), 40, 60, { size: 34, weight: 900, align: "left" });
      K.text("Target " + s.target, 40, 100, { size: 16, align: "left", color: "rgba(255,255,255,.75)" });
      K.text(String(s.moves), W - 90, 60, { size: 34, weight: 900, color: s.moves <= 5 ? "#ff5c6c" : "#ffd166" });
      K.text("moves", W - 90, 100, { size: 14, color: "rgba(255,255,255,.75)" });
      K.text("Level " + s.level, W / 2, 80, { size: 18, color: "#b47cff" });
      K.rr(40, 118, W - 80, 6, 3, "rgba(255,255,255,.1)"); K.rr(40, 118, (W - 80) * Math.min(1, s.score / s.target), 6, 3, "#5ee38b");
    },
    down: function (x, y) {
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS);
      if (!at(r, c) || s.busy) return;
      if (s.sel && Math.abs(s.sel[0] - r) + Math.abs(s.sel[1] - c) === 1) { var p = s.sel; s.sel = null; return trySwap(p[0], p[1], r, c); }
      s.sel = [r, c]; drag = { x: x, y: y, r: r, c: c }; K.sfx("click");
    },
    move: function (x, y, d) {
      if (!d || !drag || s.busy) return;
      var dx = x - drag.x, dy = y - drag.y;
      if (Math.hypot(dx, dy) > CS * 0.45) { var r2 = drag.r + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0), c2 = drag.c + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0); var d0 = drag; drag = null; s.sel = null; trySwap(d0.r, d0.c, r2, c2); }
    },
    up: function () { drag = null; },
  };
  K.start(game);
})();
