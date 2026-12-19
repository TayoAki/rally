(function () {
  var W = 800, H = 600, CW = 88, CH = 123, GAP = 18, X0 = (W - 7 * CW - 6 * GAP) / 2, TOPY = 44, TY = 190, s;
  function px(i) { return X0 + i * (CW + GAP); }
  function canFound(cd, f) { var top = f[f.length - 1]; return top ? top.s === cd.s && cd.r === top.r + 1 : cd.r === 1; }
  function canTab(cd, pile) { var top = pile[pile.length - 1]; return top ? top.up && Cards.red(top) !== Cards.red(cd) && cd.r === top.r - 1 : cd.r === 13; }
  function offsets(pile) {
    var down = 14, up = 28, need = 0; pile.forEach(function (c, i) { if (i < pile.length - 1) need += c.up ? up : down; });
    var room = H - 14 - TY - CH; if (need > room) { var k = room / need; down *= k; up *= k; }
    var y = 0; return pile.map(function (c) { var o = y; y += c.up ? up : down; return o; });
  }
  function snapshot() { return JSON.stringify({ t: s.tab, f: s.found, st: s.stock, w: s.waste, sc: s.score }); }
  function save() { s.undo.push(snapshot()); if (s.undo.length > 60) s.undo.shift(); }
  function restore() { var u = s.undo.pop(); if (!u) return; var o = JSON.parse(u); s.tab = o.t; s.found = o.f; s.stock = o.st; s.waste = o.w; s.score = o.sc; s.moves++; }
  function flipTops() { s.tab.forEach(function (p) { var t = p[p.length - 1]; if (t && !t.up) { t.up = true; s.score += 5; } }); }
  function checkWin() {
    if (s.found.every(function (f) { return f.length === 13; })) { s.won = true; K.sfx("win"); var bonus = Math.max(0, 700 - Math.floor(s.time) * 2); setTimeout(function () { K.over(s.score + bonus, { win: true, msg: "Solved in " + fmt(s.time) + "!" }); }, 1500); }
  }
  function fmt(t) { t = Math.floor(t); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
  function dealStock() {
    save();
    if (!s.stock.length) { if (!s.waste.length) { s.undo.pop(); return; } s.stock = s.waste.reverse().map(function (c) { c.up = false; return c; }); s.waste = []; s.score = Math.max(0, s.score - (K.mode === "three" ? 0 : 50)); K.sfx("swish"); return; }
    var n = K.mode === "three" ? 3 : 1;
    for (var i = 0; i < n && s.stock.length; i++) { var c = s.stock.pop(); c.up = true; s.waste.push(c); }
    K.sfx("click");
  }
  function sources(x, y) {
    if (s.waste.length && K.hit({ x: px(1) + wasteOff(), y: TOPY, w: CW, h: CH }, x, y)) return { from: "w", cards: [s.waste[s.waste.length - 1]] };
    for (var f = 0; f < 4; f++) if (s.found[f].length && K.hit({ x: px(3 + f), y: TOPY, w: CW, h: CH }, x, y)) return { from: "f" + f, cards: [s.found[f][s.found[f].length - 1]] };
    for (var i = 0; i < 7; i++) {
      var p = s.tab[i], off = offsets(p);
      for (var k = p.length - 1; k >= 0; k--) if (p[k].up && K.hit({ x: px(i), y: TY + off[k], w: CW, h: k === p.length - 1 ? CH : off[k + 1] - off[k] }, x, y)) return { from: "t" + i, idx: k, cards: p.slice(k) };
    }
    return null;
  }
  function wasteOff() { return K.mode === "three" ? Math.min(2, s.waste.length - 1) * 18 : 0; }
  function take(src) { if (src.from === "w") s.waste.pop(); else if (src.from[0] === "f") s.found[+src.from[1]].pop(); else s.tab[+src.from[1]].splice(src.idx); }
  function tryMove(src, dest) {
    var cd = src.cards[0];
    if (dest[0] === "f") { var f = s.found[+dest[1]]; if (src.cards.length === 1 && canFound(cd, f)) { save(); take(src); f.push(cd); if (src.from[0] !== "f") s.score += 10; return true; } return false; }
    var p = s.tab[+dest[1]]; if (dest === src.from) return false;
    if (canTab(cd, p)) { save(); take(src); src.cards.forEach(function (c) { p.push(c); }); if (src.from === "w") s.score += 5; if (src.from[0] === "f") s.score = Math.max(0, s.score - 15); return true; }
    return false;
  }
  function after(ok) { if (ok) { s.moves++; K.sfx("place"); flipTops(); checkWin(); } else K.sfx("bad"); }
  function autoMove(src) {
    if (src.cards.length === 1) for (var f = 0; f < 4; f++) if (canFound(src.cards[0], s.found[f]) && src.from !== "f" + f) return after(tryMove(src, "f" + f));
    var order = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return "t" + i !== src.from; }).sort(function (a, b) { return (s.tab[b].length ? 1 : 0) - (s.tab[a].length ? 1 : 0); });
    for (var i = 0; i < order.length; i++) if (canTab(src.cards[0], s.tab[order[i]]) && !(src.cards[0].r === 13 && src.idx === 0)) return after(tryMove(src, "t" + order[i]));
    K.sfx("bad");
  }
  function canAuto() { return !s.stock.length && !s.waste.length && s.tab.every(function (p) { return p.every(function (c) { return c.up; }); }); }
  var UNDO = { x: 16, y: 6, w: 80, h: 30 }, AUTO = { x: W / 2 - 70, y: H - 46, w: 140, h: 36 }, QUIT = { x: 104, y: 6, w: 90, h: 30 };
  var game = {
    title: "Solitaire", size: [W, H], bg: "#0d3d27", accent: "#2ed3b7",
    how: "Build down in alternating colours and move every card to the four foundations, ace to king.",
    modes: [{ id: "one", label: "Draw 1" }, { id: "three", label: "Draw 3" }],
    init: function () {
      var d = Cards.deck(); s = { tab: [], found: [[], [], [], []], stock: [], waste: [], drag: null, score: 0, time: 0, moves: 0, undo: [], won: false, autoT: 0 };
      for (var i = 0; i < 7; i++) { s.tab.push([]); for (var k = 0; k <= i; k++) { var c = d.pop(); c.up = k === i; s.tab[i].push(c); } }
      s.stock = d;
      if (K.thumb) { s.waste = [s.stock.pop()]; s.waste[0].up = true; }
    },
    update: function (dt) {
      if (s.won) return; s.time += dt;
      if (s.autoT > 0) { s.autoT -= dt; if (s.autoT <= 0) { for (var f = 0; f < 4; f++) for (var i = 0; i < 7; i++) { var p = s.tab[i], c = p[p.length - 1]; if (c && canFound(c, s.found[f])) { p.pop(); s.found[f].push(c); s.score += 10; K.sfx("place", 1 + s.found[f].length * 0.03); checkWin(); if (!s.won) s.autoT = 0.07; return; } } } }
    },
    draw: function (c) {
      Cards.table();
      if (s.stock.length) Cards.draw(s.stock[0], px(0), TOPY, CW, CH); else { Cards.empty(px(0), TOPY, CW, CH, "↻"); }
      var wv = s.waste.slice(K.mode === "three" ? -3 : -1);
      wv.forEach(function (cd, i) { if (!(s.drag && s.drag.src.from === "w" && i === wv.length - 1)) Cards.draw(cd, px(1) + i * 18, TOPY, CW, CH); });
      for (var f = 0; f < 4; f++) { var fp = s.found[f], top = fp[fp.length - 1]; if (s.drag && s.drag.src.from === "f" + f) top = fp[fp.length - 2]; if (top) Cards.draw(top, px(3 + f), TOPY, CW, CH); else Cards.empty(px(3 + f), TOPY, CW, CH, "A"); }
      for (var i = 0; i < 7; i++) {
        var p = s.tab[i], off = offsets(p); if (!p.length) Cards.empty(px(i), TY, CW, CH, "K");
        p.forEach(function (cd, k) { if (s.drag && s.drag.src.from === "t" + i && k >= s.drag.src.idx) return; Cards.draw(cd, px(i), TY + off[k], CW, CH); });
      }
      if (s.drag && s.drag.moved) s.drag.src.cards.forEach(function (cd, k) { Cards.draw(cd, s.drag.x - s.drag.dx, s.drag.y - s.drag.dy + k * 28, CW, CH, { lift: true }); });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { size: 14 }); K.button("Give up", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { size: 14, fill: "#7a2f2f" });
      K.text("Score " + s.score + "   ·   " + fmt(s.time), W / 2 + 60, 21, { size: 16, weight: 800 });
      if (canAuto() && !s.won && s.autoT <= 0) K.button("Auto-finish", AUTO.x, AUTO.y, AUTO.w, AUTO.h, { size: 15 });
    },
    down: function (x, y) {
      if (s.won) return;
      if (K.hit(UNDO, x, y)) { restore(); K.sfx("swish"); return; }
      if (K.hit(QUIT, x, y)) return K.over(s.score, { final: true, msg: s.found.reduce(function (a, f) { return a + f.length; }, 0) + " cards home" });
      if (canAuto() && K.hit(AUTO, x, y)) { s.autoT = 0.05; return; }
      if (K.hit({ x: px(0), y: TOPY, w: CW, h: CH }, x, y)) return dealStock();
      var src = sources(x, y); if (!src) return;
      var bx = src.from === "w" ? px(1) + wasteOff() : src.from[0] === "f" ? px(3 + +src.from[1]) : px(+src.from[1]);
      var by = src.from[0] === "t" ? TY + offsets(s.tab[+src.from[1]])[src.idx] : TOPY;
      s.drag = { src: src, x: x, y: y, dx: x - bx, dy: y - by, sx: x, sy: y, moved: false };
    },
    move: function (x, y, d) { if (d && s.drag) { s.drag.x = x; s.drag.y = y; if (Math.abs(x - s.drag.sx) + Math.abs(y - s.drag.sy) > 8) s.drag.moved = true; } },
    up: function (x, y) {
      var dr = s.drag; s.drag = null; if (!dr) return;
      if (!dr.moved) return autoMove(dr.src);
      var cx = x - dr.dx + CW / 2, cy = y - dr.dy + CH / 2, best = null, bd = 1e9;
      for (var f = 0; f < 4; f++) { var d = K.dist(cx, cy, px(3 + f) + CW / 2, TOPY + CH / 2); if (d < bd) { bd = d; best = "f" + f; } }
      for (var i = 0; i < 7; i++) { var p = s.tab[i], off = offsets(p), ty = TY + (p.length ? off[p.length - 1] : 0); d = Math.abs(cx - (px(i) + CW / 2)) + Math.max(0, Math.abs(cy - (ty + CH / 2)) - 60) * 0.5; if (d < bd) { bd = d; best = "t" + i; } }
      if (bd < 120 && best) after(tryMove(dr.src, best)); else K.sfx("bad");
    },
    key: function (k, d) { if (d && (k === "z" || k === "u")) restore(); if (d && k === " ") dealStock(); },
  };
  K.start(game);
})();
