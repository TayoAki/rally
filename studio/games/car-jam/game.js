(function () {
  var W = 600, H = 720, N = 6, CS = 84, GX = (W - N * CS) / 2, GY = 140, EXITROW = 2, LEVELS = 10, s, drag = null;
  var COL = ["#3c8cff", "#3fd46a", "#ffd23d", "#b47cff", "#ff9f45", "#3ccfe0", "#ff6fb5", "#8a5a33", "#6b7280", "#2e8b57"];
  function occ(vs, skip) { var g = {}; vs.forEach(function (v, i) { if (i === skip) return; for (var k = 0; k < v.len; k++) g[(v.h ? v.x + k : v.x) + "," + (v.h ? v.y : v.y + k)] = i; }); return g; }
  function key(vs) { return vs.map(function (v) { return v.h ? v.x : v.y; }).join(","); }
  function neighbors(vs) {
    var out = [], g = occ(vs);
    vs.forEach(function (v, i) {
      [-1, 1].forEach(function (d) {
        var nx = v.h ? v.x + d : v.x, ny = v.h ? v.y : v.y + d, head = d < 0 ? (v.h ? nx + "," + ny : nx + "," + ny) : (v.h ? (v.x + v.len) + "," + v.y : v.x + "," + (v.y + v.len));
        var hx = Number(head.split(",")[0]), hy = Number(head.split(",")[1]);
        if (hx < 0 || hy < 0 || hx >= N || hy >= N || g[head] != null) return;
        var c = vs.map(function (q) { return { x: q.x, y: q.y, len: q.len, h: q.h }; }); c[i].x = nx; c[i].y = ny; out.push(c);
      });
    });
    return out;
  }
  function solveLen(vs) {
    var q = [[vs, 0]], seen = {}; seen[key(vs)] = 1;
    while (q.length) {
      var cur = q.shift(); if (cur[0][0].x === N - 2) return cur[1];
      if (cur[1] > 60 || Object.keys(seen).length > 40000) return -1;
      neighbors(cur[0]).forEach(function (nb) { var k = key(nb); if (!seen[k]) { seen[k] = 1; q.push([nb, cur[1] + 1]); } });
    }
    return -1;
  }
  function gen(level) {
    var want = Math.min(4 + level * 2, 20), t0 = Date.now(), best = null, bestL = -1;
    for (var t = 0; t < 120; t++) {
      if (best && Date.now() - t0 > 900) return best;
      var vs = [{ x: N - 2, y: EXITROW, len: 2, h: true }], tries = 0, count = 7 + Math.min(level, 6);
      while (vs.length < count && tries++ < 200) {
        var h = Math.random() < 0.5, len = Math.random() < 0.3 ? 3 : 2, x = K.ri(0, h ? N - len : N - 1), y = K.ri(0, h ? N - 1 : N - len);
        if (h && y === EXITROW) continue;
        var cand = { x: x, y: y, len: len, h: h }, g = occ(vs), ok = true;
        for (var k = 0; k < len; k++) if (g[(h ? x + k : x) + "," + (h ? y : y + k)] != null) ok = false;
        if (ok) vs.push(cand);
      }
      for (var m = 0; m < 400; m++) { var nb = neighbors(vs); vs = K.pick(nb); }
      if (vs[0].x >= N - 2) continue;
      var L = solveLen(vs);
      if (L > bestL) { bestL = L; best = vs; }
      if (L >= want) return vs;
    }
    return best || gen(Math.max(0, level - 1));
  }
  function level() { s.vs = gen(s.level); s.start = s.vs.map(function (v) { return Object.assign({}, v); }); s.moves = 0; s.exiting = 0; }
  var RESET = { x: W / 2 - 100, y: H - 66, w: 200, h: 46 };
  var game = {
    title: "Car Jam", size: [W, H], bg: ["#3d4252", "#20232d"], accent: "#ff4d5e",
    how: "Drag vehicles along their lanes to let the red car out.",
    init: function () { s = { level: 0, score: 0 }; level(); },
    update: function (dt) {
      if (s.exiting) { s.exiting += dt; s.vs[0].x += dt * 10; if (s.exiting > 0.6) { s.exiting = 0; s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "Car park cleared!" }); level(); } }
    },
    draw: function (c) {
      K.rr(GX - 12, GY - 12, N * CS + 24, N * CS + 24, 16, "#5b6070");
      K.rr(GX + N * CS, GY + EXITROW * CS, 24, CS, 0, "#5b6070"); K.poly([GX + N * CS + 4, GY + EXITROW * CS + 22, GX + N * CS + 20, GY + EXITROW * CS + CS / 2, GX + N * CS + 4, GY + EXITROW * CS + CS - 22], "#ffd23d");
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) K.rr(GX + cc * CS + 2, GY + r * CS + 2, CS - 4, CS - 4, 6, "#4a4f60");
      s.vs.forEach(function (v, i) {
        var x = GX + (drag && drag.i === i ? drag.px : v.x * CS), y = GY + (drag && drag.i === i ? drag.py : v.y * CS);
        if (drag && drag.i === i) { if (v.h) y = GY + v.y * CS; else x = GX + v.x * CS; }
        var w = v.h ? v.len * CS : CS, h = v.h ? CS : v.len * CS, key2 = i === 0 ? "hero-car" : v.len === 3 ? "truck" : "car";
        var rot = v.h ? 0 : Math.PI / 2;
        if (K.spr(key2, x + w / 2, y + h / 2, v.h ? w - 8 : h - 8, v.h ? h - 8 : w - 8, { rot: rot })) { if (i) { c.globalCompositeOperation = "multiply"; K.rr(x + 4, y + 4, w - 8, h - 8, 12, COL[i % COL.length]); c.globalCompositeOperation = "source-over"; } return; }
        var col = i === 0 ? "#ff4d5e" : COL[i % COL.length];
        K.rr(x + 5, y + 5, w - 10, h - 10, 14, col, K.shade(col, -0.35), 3);
        if (v.h) { K.rr(x + w - 34, y + 14, 18, h - 28, 5, "rgba(20,30,50,.7)"); K.rr(x + 14, y + 14, 12, h - 28, 4, "rgba(20,30,50,.5)"); }
        else { K.rr(x + 14, y + h - 34, w - 28, 18, 5, "rgba(20,30,50,.7)"); K.rr(x + 14, y + 14, w - 28, 12, 4, "rgba(20,30,50,.5)"); }
      });
      K.text("Puzzle " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 22, weight: 900, align: "right", color: "#ffd166" });
      K.text("Moves " + s.moves, W / 2, 100, { size: 16, color: "rgba(255,255,255,.75)" });
      K.button("Restart", RESET.x, RESET.y, RESET.w, RESET.h, { fill: "rgba(255,255,255,.14)", size: 18 });
    },
    down: function (x, y) {
      if (K.hit(RESET, x, y)) { s.vs = s.start.map(function (v) { return Object.assign({}, v); }); s.moves = 0; K.sfx("click"); return; }
      if (s.exiting) return;
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS), g = occ(s.vs), i = g[c + "," + r];
      if (i == null) return;
      var v = s.vs[i], free = occ(s.vs, i), lo = v.h ? v.x : v.y, hi = lo;
      while (lo - 1 >= 0 && free[(v.h ? lo - 1 : v.x) + "," + (v.h ? v.y : lo - 1)] == null) lo--;
      while (hi + v.len < N && free[(v.h ? hi + v.len : v.x) + "," + (v.h ? v.y : hi + v.len)] == null) hi++;
      drag = { i: i, sx: x, sy: y, ox: v.x * CS, oy: v.y * CS, px: v.x * CS, py: v.y * CS, lo: lo, hi: hi, start: v.h ? v.x : v.y };
      K.sfx("click");
    },
    move: function (x, y, d) {
      if (!d || !drag) return; var v = s.vs[drag.i];
      if (v.h) drag.px = K.clamp(drag.ox + x - drag.sx, drag.lo * CS, drag.hi * CS); else drag.py = K.clamp(drag.oy + y - drag.sy, drag.lo * CS, drag.hi * CS);
    },
    up: function () {
      if (!drag) return; var v = s.vs[drag.i];
      var pos = Math.round((v.h ? drag.px : drag.py) / CS); if (v.h) v.x = pos; else v.y = pos;
      if (pos !== drag.start) { s.moves++; K.sfx("place"); }
      drag = null;
      if (s.vs[0].x === N - 2) { var pts = 150 + s.level * 20 + Math.max(0, 40 - s.moves) * 3; s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 120, "#5ee38b", 30); s.exiting = 0.01; }
    },
  };
  K.start(game);
})();
