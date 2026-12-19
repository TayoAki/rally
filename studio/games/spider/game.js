(function () {
  var W = 800, H = 600, CW = 70, CH = 98, GAP = 8, X0 = (W - 10 * CW - 9 * GAP) / 2, TY = 50, s;
  function px(i) { return X0 + i * (CW + GAP); }
  function seqOK(cards) { for (var i = 1; i < cards.length; i++) if (cards[i].s !== cards[0].s || cards[i].r !== cards[i - 1].r - 1) return false; return true; }
  function offsets(p) {
    var down = 10, up = 24, need = 0; p.forEach(function (c, i) { if (i < p.length - 1) need += c.up ? up : down; });
    var room = H - 130 - TY - CH; if (need > room) { var k = room / need; down *= k; up *= k; }
    var y = 0; return p.map(function (c) { var o = y; y += c.up ? up : down; return o; });
  }
  function fmt(t) { t = Math.floor(t); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
  function save() { s.undo.push(JSON.stringify({ t: s.tab, st: s.stock, d: s.done, sc: s.score })); if (s.undo.length > 60) s.undo.shift(); }
  function restore() { var u = s.undo.pop(); if (!u) return; var o = JSON.parse(u); s.tab = o.t; s.stock = o.st; s.done = o.d; s.score = o.sc - 1; K.sfx("swish"); }
  function flipTops() { s.tab.forEach(function (p) { var t = p[p.length - 1]; if (t && !t.up) t.up = true; }); }
  function clearRuns() {
    s.tab.forEach(function (p, i) {
      if (p.length < 13) return; var run = p.slice(-13);
      if (run[0].r === 13 && run.every(function (c) { return c.up; }) && seqOK(run)) { p.splice(-13); s.done.push(run[0].s); s.score += 100; K.sfx("win"); K.burst(px(i) + CW / 2, TY + 120, "#ffd23d", 30, 220, 4); flipTops(); }
    });
    if (s.done.length === 8) { s.won = true; setTimeout(function () { K.over(s.score + Math.max(0, 900 - Math.floor(s.time)), { win: true, msg: "All eight runs cleared in " + fmt(s.time) }); }, 1400); }
  }
  function deal() {
    if (!s.stock.length) return K.sfx("bad");
    if (s.tab.some(function (p) { return !p.length; })) { s.flash = { t: 1.4, m: "Fill every column before dealing" }; return K.sfx("bad"); }
    save(); for (var i = 0; i < 10; i++) { var c = s.stock.pop(); c.up = true; s.tab[i].push(c); }
    K.sfx("swish"); clearRuns();
  }
  function move(src, to) {
    var p = s.tab[to], top = p[p.length - 1], cd = src.cards[0];
    if (to === src.col || (top && top.r !== cd.r + 1)) return false;
    save(); s.tab[src.col].splice(src.idx); src.cards.forEach(function (c) { p.push(c); }); s.score = Math.max(0, s.score - 1); s.moves++; flipTops(); clearRuns(); return true;
  }
  function autoMove(src) {
    var best = -1, score = -1;
    for (var i = 0; i < 10; i++) {
      if (i === src.col) continue; var p = s.tab[i], top = p[p.length - 1];
      if (top && top.r === src.cards[0].r + 1) { var v = top.s === src.cards[0].s ? 3 : 2; if (v > score) { score = v; best = i; } }
      else if (!top && src.idx > 0 && score < 1) { score = 1; best = i; }
    }
    if (best >= 0 && move(src, best)) K.sfx("place"); else K.sfx("bad");
  }
  function sources(x, y) {
    for (var i = 0; i < 10; i++) {
      var p = s.tab[i], off = offsets(p);
      for (var k = p.length - 1; k >= 0; k--) if (p[k].up && K.hit({ x: px(i), y: TY + off[k], w: CW, h: k === p.length - 1 ? CH : off[k + 1] - off[k] }, x, y)) { var cards = p.slice(k); return seqOK(cards) ? { col: i, idx: k, cards: cards } : null; }
    }
    return null;
  }
  var STOCK = { x: W - 110, y: H - 116, w: CW + 30, h: CH }, UNDO = { x: 16, y: 8, w: 80, h: 30 }, QUIT = { x: 104, y: 8, w: 90, h: 30 };
  var game = {
    title: "Spider", size: [W, H], bg: "#0d3d27", accent: "#2ed3b7",
    how: "Build runs from king down to ace in one suit to clear them. Clear all eight to win.",
    modes: [{ id: "1", label: "1 suit" }, { id: "2", label: "2 suits" }, { id: "4", label: "4 suits" }],
    init: function (mode) {
      var n = +(mode || K.mode || 1), suits = n === 1 ? [0] : n === 2 ? [0, 1] : [0, 1, 2, 3], d = [], id = 0;
      for (var k = 0; k < 104 / (13 * suits.length); k++) suits.forEach(function (st) { for (var r = 1; r <= 13; r++) d.push({ s: st, r: r, up: false, id: id++ }); });
      d = K.shuffle(d);
      s = { tab: [], stock: [], done: [], score: 500, time: 0, moves: 0, undo: [], drag: null, won: false, flash: null };
      for (var i = 0; i < 10; i++) { s.tab.push([]); for (var j = 0; j < (i < 4 ? 6 : 5); j++) s.tab[i].push(d.pop()); }
      flipTops(); s.stock = d;
    },
    update: function (dt) { if (!s.won) s.time += dt; if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; } },
    draw: function (c) {
      Cards.table();
      for (var i = 0; i < 10; i++) {
        var p = s.tab[i], off = offsets(p); if (!p.length) Cards.empty(px(i), TY, CW, CH);
        p.forEach(function (cd, k) { if (s.drag && s.drag.moved && s.drag.src.col === i && k >= s.drag.src.idx) return; Cards.draw(cd, px(i), TY + off[k], CW, CH); });
      }
      var deals = Math.ceil(s.stock.length / 10);
      for (i = 0; i < deals; i++) Cards.draw({ up: false }, STOCK.x + i * 7, STOCK.y, CW, CH);
      if (deals) K.text("Deal (" + deals + ")", STOCK.x + 40, STOCK.y - 12, { size: 13, color: "#cfe" });
      s.done.forEach(function (st, k) { Cards.draw({ s: st, r: 13, up: true }, 20 + k * 22, H - 116, CW, CH, { small: true }); });
      if (s.drag && s.drag.moved) s.drag.src.cards.forEach(function (cd, k) { Cards.draw(cd, s.drag.x - s.drag.dx, s.drag.y - s.drag.dy + k * 24, CW, CH, { lift: true }); });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { size: 14 }); K.button("Give up", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { size: 14, fill: "#7a2f2f" });
      K.text("Score " + s.score + "  ·  " + fmt(s.time) + "  ·  runs " + s.done.length + "/8", W / 2 + 60, 23, { size: 15, weight: 800 });
      if (s.flash) K.text(s.flash.m, W / 2, H - 60, { size: 18, weight: 900, color: "#ffd23d" });
    },
    down: function (x, y) {
      if (s.won) return;
      if (K.hit(UNDO, x, y)) return restore();
      if (K.hit(QUIT, x, y)) return K.over(s.done.length * 100, { final: true, msg: s.done.length + " runs cleared" });
      if (K.hit({ x: STOCK.x, y: STOCK.y, w: STOCK.w + 30, h: STOCK.h }, x, y)) return deal();
      var src = sources(x, y); if (!src) return;
      s.drag = { src: src, x: x, y: y, dx: x - px(src.col), dy: y - (TY + offsets(s.tab[src.col])[src.idx]), sx: x, sy: y, moved: false };
    },
    move: function (x, y, d) { if (d && s.drag) { s.drag.x = x; s.drag.y = y; if (Math.abs(x - s.drag.sx) + Math.abs(y - s.drag.sy) > 8) s.drag.moved = true; } },
    up: function (x) {
      var dr = s.drag; s.drag = null; if (!dr) return;
      if (!dr.moved) return autoMove(dr.src);
      var cx = x - dr.dx + CW / 2, col = Math.round((cx - X0 - CW / 2) / (CW + GAP));
      if (col >= 0 && col < 10 && move(dr.src, col)) K.sfx("place"); else K.sfx("bad");
    },
    key: function (k, d) { if (d && (k === "z" || k === "u")) restore(); if (d && k === "d") deal(); },
  };
  K.start(game);
})();
