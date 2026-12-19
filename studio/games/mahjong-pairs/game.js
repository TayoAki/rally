(function () {
  var W = 720, H = 600, TW = 52, TH = 66, OX = 150, OY = 120, s;
  var COLS = ["#d6283a", "#2e8b57", "#2d5bd7"], SHAPES = ["circle", "square", "tri", "diamond", "star", "ring"];
  function layout() {
    var t = [];
    for (var y = 0; y < 5; y++) for (var x = 0; x < 8; x++) t.push({ l: 0, x: x * 2, y: y * 2 });
    for (var y1 = 0; y1 < 3; y1++) for (var x1 = 0; x1 < 6; x1++) t.push({ l: 1, x: 2 + x1 * 2, y: 2 + y1 * 2 });
    for (var y2 = 0; y2 < 2; y2++) for (var x2 = 0; x2 < 4; x2++) t.push({ l: 2, x: 4 + x2 * 2, y: 3 + y2 * 2 });
    t.push({ l: 3, x: 6, y: 4 }, { l: 3, x: 8, y: 4 });
    return t;
  }
  function freeIn(tile, list) {
    if (list.some(function (o) { return o !== tile && o.l > tile.l && Math.abs(o.x - tile.x) < 2 && Math.abs(o.y - tile.y) < 2; })) return false;
    var left = list.some(function (o) { return o !== tile && o.l === tile.l && Math.abs(o.y - tile.y) < 2 && o.x === tile.x - 2; });
    var right = list.some(function (o) { return o !== tile && o.l === tile.l && Math.abs(o.y - tile.y) < 2 && o.x === tile.x + 2; });
    return !left || !right;
  }
  function deal() {
    var tiles = layout(), pool = tiles.slice(), syms = [];
    for (var k = 0; k < tiles.length / 4; k++) syms.push(k, k);
    K.shuffle(syms);
    var si = 0;
    while (pool.length) {
      var free = pool.filter(function (t) { return freeIn(t, pool); });
      if (free.length < 2) return deal();
      K.shuffle(free);
      var a = free[0], b = free[1]; a.sym = b.sym = syms[si++];
      pool.splice(pool.indexOf(a), 1); pool.splice(pool.indexOf(b), 1);
    }
    return tiles;
  }
  function pos(t) { return { x: OX + t.x * (TW / 2) - t.l * 5, y: OY + t.y * (TH / 2) - t.l * 6 }; }
  function movesLeft() {
    var f = s.tiles.filter(function (t) { return freeIn(t, s.tiles); }), seen = {};
    for (var i = 0; i < f.length; i++) { if (seen[f[i].sym]) return [seen[f[i].sym], f[i]]; seen[f[i].sym] = f[i]; }
    return null;
  }
  function drawSym(sym, cx, cy, sz) {
    var col = COLS[sym % 3], sh = SHAPES[Math.floor(sym / 3) % 6], c = K.c, r = sz * 0.32;
    if (sh === "circle") K.circle(cx, cy, r, col);
    if (sh === "ring") { K.circle(cx, cy, r, null, col, 5); K.circle(cx, cy, r * 0.3, col); }
    if (sh === "square") K.rr(cx - r, cy - r, r * 2, r * 2, 4, col);
    if (sh === "tri") K.poly([cx, cy - r * 1.1, cx + r, cy + r * 0.8, cx - r, cy + r * 0.8], col);
    if (sh === "diamond") K.poly([cx, cy - r * 1.2, cx + r * 0.85, cy, cx, cy + r * 1.2, cx - r * 0.85, cy], col);
    if (sh === "star") { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r * 1.1; p.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } K.poly(p, col); }
    void c;
  }
  var HINT = { x: 20, y: H - 54, w: 120, h: 38 }, SHUF = { x: 150, y: H - 54, w: 130, h: 38 };
  var game = {
    title: "Tile Pairs", size: [W, H], bg: ["#1f5a3f", "#0d2e20"], accent: "#ffd166",
    how: "Tap two matching free tiles (nothing on top, one side open).",
    init: function () { s = { tiles: deal(), sel: null, score: 0, time: 0, hint: null, shuffles: 3 }; },
    update: function (dt) { s.time += dt; if (s.hintT) { s.hintT -= dt; if (s.hintT <= 0) s.hint = null; } },
    draw: function (c) {
      var order = s.tiles.slice().sort(function (a, b) { return a.l - b.l || a.y - b.y || b.x - a.x; });
      order.forEach(function (t) {
        var p = pos(t), free = freeIn(t, s.tiles), sel = s.sel === t, hint = s.hint && s.hint.indexOf(t) >= 0;
        K.rr(p.x + 5, p.y + 6, TW - 2, TH - 2, 8, "rgba(0,0,0,.35)");
        K.rr(p.x + 3, p.y + 3, TW - 2, TH - 2, 8, "#c9b88f");
        if (!K.spr("tile", p.x + TW / 2 - 1, p.y + TH / 2 - 1, TW - 2, TH - 2)) K.rr(p.x, p.y, TW - 2, TH - 2, 8, sel ? "#fff3b0" : hint ? "#c9f5d8" : "#fbf6ea", "#a8987a", 1.5);
        else if (sel || hint) K.rr(p.x, p.y, TW - 2, TH - 2, 8, sel ? "rgba(255,230,120,.5)" : "rgba(120,240,170,.45)");
        drawSym(t.sym, p.x + TW / 2 - 1, p.y + TH / 2 - 1, TW);
        if (!free) K.rr(p.x, p.y, TW - 2, TH - 2, 8, "rgba(40,30,10,.28)");
      });
      K.text(String(s.score), 24, 34, { size: 26, weight: 900, align: "left" });
      K.text(s.tiles.length + " tiles left", W / 2, 34, { size: 18 });
      K.text(Math.floor(s.time) + "s", W - 70, 34, { size: 18, align: "right" });
      K.button("Hint", HINT.x, HINT.y, HINT.w, HINT.h, { fill: "rgba(255,255,255,.15)", size: 16 });
      K.button("Shuffle (" + s.shuffles + ")", SHUF.x, SHUF.y, SHUF.w, SHUF.h, { fill: "rgba(255,255,255,.15)", size: 16 });
    },
    down: function (x, y) {
      if (K.hit(HINT, x, y)) { s.hint = movesLeft(); s.hintT = 2; s.score = Math.max(0, s.score - 20); K.sfx("click"); return; }
      if (K.hit(SHUF, x, y)) {
        if (s.shuffles <= 0) return K.sfx("bad");
        s.shuffles--; var syms = K.shuffle(s.tiles.map(function (t) { return t.sym; })); s.tiles.forEach(function (t, i) { t.sym = syms[i]; }); s.sel = null; K.sfx("swish"); return;
      }
      var order = s.tiles.slice().sort(function (a, b) { return b.l - a.l || b.y - a.y || a.x - b.x; });
      var hit = order.find(function (t) { var p = pos(t); return x >= p.x && x <= p.x + TW && y >= p.y && y <= p.y + TH; });
      if (!hit) return;
      if (!freeIn(hit, s.tiles)) { K.sfx("bad"); return; }
      if (!s.sel) { s.sel = hit; K.sfx("click"); return; }
      if (s.sel === hit) { s.sel = null; return; }
      if (s.sel.sym === hit.sym) {
        [s.sel, hit].forEach(function (t) { var p = pos(t); K.burst(p.x + TW / 2, p.y + TH / 2, "#ffd166", 8, 160, 3); s.tiles.splice(s.tiles.indexOf(t), 1); });
        s.sel = null; s.score += 20; K.sfx("coin");
        if (!s.tiles.length) { K.sfx("win"); return K.over(s.score + Math.max(0, 1500 - Math.floor(s.time) * 3), { win: true, msg: "Board cleared!" }); }
        if (!movesLeft()) { if (s.shuffles > 0) K.pop("No moves, shuffle!", W / 2, H / 2, "#fff", 26); else return K.over(s.score, { msg: "No moves left" }); }
      } else { s.sel = hit; K.sfx("tick"); }
    },
  };
  K.start(game);
})();
