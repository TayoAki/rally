(function () {
  var W = 800, H = 600, CW = 82, CH = 115, GAP = 14, X0 = (W - 8 * CW - 7 * GAP) / 2, TOPY = 44, TY = 184, s;
  function px(i) { return X0 + i * (CW + GAP); }
  function canFound(cd, f) { var t = f[f.length - 1]; return t ? t.s === cd.s && cd.r === t.r + 1 : cd.r === 1; }
  function fitsOn(cd, top) { return !top || (Cards.red(top) !== Cards.red(cd) && cd.r === top.r - 1); }
  function seqOK(cards) { for (var i = 1; i < cards.length; i++) if (!fitsOn(cards[i], cards[i - 1])) return false; return true; }
  function capacity(toEmpty) { var free = s.cells.filter(function (c) { return !c; }).length, empty = s.tab.filter(function (p) { return !p.length; }).length - (toEmpty ? 1 : 0); return (free + 1) * Math.pow(2, Math.max(0, empty)); }
  function offsets(p) { var step = 28, room = H - 14 - TY - CH; if ((p.length - 1) * step > room) step = room / (p.length - 1); return p.map(function (c, i) { return i * step; }); }
  function home() { return s.found.reduce(function (a, f) { return a + f.length; }, 0); }
  function fmt(t) { t = Math.floor(t); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
  function save() { s.undo.push(JSON.stringify({ t: s.tab, c: s.cells, f: s.found })); if (s.undo.length > 80) s.undo.shift(); }
  function restore() { var u = s.undo.pop(); if (!u) return; var o = JSON.parse(u); s.tab = o.t; s.cells = o.c; s.found = o.f; K.sfx("swish"); }
  function sources(x, y) {
    for (var i = 0; i < 4; i++) if (s.cells[i] && K.hit({ x: px(i), y: TOPY, w: CW, h: CH }, x, y)) return { from: "c" + i, cards: [s.cells[i]] };
    for (i = 0; i < 8; i++) {
      var p = s.tab[i], off = offsets(p);
      for (var k = p.length - 1; k >= 0; k--) if (K.hit({ x: px(i), y: TY + off[k], w: CW, h: k === p.length - 1 ? CH : off[k + 1] - off[k] }, x, y)) { var cards = p.slice(k); return seqOK(cards) ? { from: "t" + i, idx: k, cards: cards } : null; }
    }
    return null;
  }
  function take(src) { if (src.from[0] === "c") s.cells[+src.from[1]] = null; else s.tab[+src.from[1]].splice(src.idx); }
  function tryMove(src, dest) {
    var cd = src.cards[0], n = src.cards.length;
    if (dest === src.from) return false;
    if (dest[0] === "f") { var f = s.found[+dest[1]]; if (n === 1 && canFound(cd, f)) { save(); take(src); f.push(cd); return true; } return false; }
    if (dest[0] === "c") { var ci = +dest[1]; if (n === 1 && !s.cells[ci]) { save(); take(src); s.cells[ci] = cd; return true; } return false; }
    var p = s.tab[+dest[1]], top = p[p.length - 1];
    if (fitsOn(cd, top) && n <= capacity(!p.length)) { save(); take(src); src.cards.forEach(function (c) { p.push(c); }); return true; }
    return false;
  }
  function autoHome() {
    // send cards home when it is safe (both opposite-colour cards one rank lower are already home)
    var moved = true, any = false;
    while (moved) {
      moved = false;
      var minRed = Math.min(s.found[1].length, s.found[2].length), minBlack = Math.min(s.found[0].length, s.found[3].length);
      var cands = s.cells.map(function (c, i) { return c ? { from: "c" + i, cards: [c] } : null; }).concat(s.tab.map(function (p, i) { return p.length ? { from: "t" + i, idx: p.length - 1, cards: [p[p.length - 1]] } : null; })).filter(Boolean);
      for (var j = 0; j < cands.length && !moved; j++) {
        var cd = cands[j].cards[0], opp = Cards.red(cd) ? minBlack : minRed;
        if (cd.r <= opp + 2) for (var f = 0; f < 4; f++) if (canFound(cd, s.found[f])) { take(cands[j]); s.found[f].push(cd); moved = any = true; break; }
      }
    }
    if (any) K.sfx("place", 1.3);
  }
  function after(ok) {
    if (!ok) return K.sfx("bad");
    s.moves++; K.sfx("place"); autoHome();
    if (home() === 52) { s.won = true; K.sfx("win"); setTimeout(function () { K.over(520 + Math.max(0, 900 - Math.floor(s.time) * 2), { win: true, msg: "Solved in " + fmt(s.time) }); }, 1400); }
  }
  function autoMove(src) {
    if (src.cards.length === 1) for (var f = 0; f < 4; f++) if (canFound(src.cards[0], s.found[f])) return after(tryMove(src, "f" + f));
    for (var i = 0; i < 8; i++) if ("t" + i !== src.from && s.tab[i].length && fitsOn(src.cards[0], s.tab[i][s.tab[i].length - 1])) return after(tryMove(src, "t" + i));
    for (i = 0; i < 8; i++) if ("t" + i !== src.from && !s.tab[i].length && src.idx !== 0) return after(tryMove(src, "t" + i));
    if (src.cards.length === 1 && src.from[0] === "t") for (var c = 0; c < 4; c++) if (!s.cells[c]) return after(tryMove(src, "c" + c));
    K.sfx("bad");
  }
  var UNDO = { x: 16, y: 6, w: 80, h: 30 }, QUIT = { x: 104, y: 6, w: 90, h: 30 };
  var game = {
    title: "FreeCell", size: [W, H], bg: "#0d3d27", accent: "#2ed3b7",
    how: "Use the four free cells to move cards. Build down in alternating colours and send every card home.",
    init: function () {
      var d = Cards.deck(); d.forEach(function (c) { c.up = true; });
      s = { tab: [[], [], [], [], [], [], [], []], cells: [null, null, null, null], found: [[], [], [], []], drag: null, time: 0, moves: 0, undo: [], won: false };
      d.forEach(function (c, i) { s.tab[i % 8].push(c); });
    },
    update: function (dt) { if (!s.won) s.time += dt; },
    draw: function (c) {
      Cards.table();
      for (var i = 0; i < 4; i++) { if (s.cells[i] && !(s.drag && s.drag.moved && s.drag.src.from === "c" + i)) Cards.draw(s.cells[i], px(i), TOPY, CW, CH); else Cards.empty(px(i), TOPY, CW, CH); }
      for (var f = 0; f < 4; f++) { var fp = s.found[f]; if (fp.length) Cards.draw(fp[fp.length - 1], px(4 + f), TOPY, CW, CH); else Cards.empty(px(4 + f), TOPY, CW, CH, Cards.SUITS[f]); }
      for (i = 0; i < 8; i++) {
        var p = s.tab[i], off = offsets(p); if (!p.length) Cards.empty(px(i), TY, CW, CH);
        p.forEach(function (cd, k) { if (s.drag && s.drag.moved && s.drag.src.from === "t" + i && k >= s.drag.src.idx) return; Cards.draw(cd, px(i), TY + off[k], CW, CH); });
      }
      if (s.drag && s.drag.moved) s.drag.src.cards.forEach(function (cd, k) { Cards.draw(cd, s.drag.x - s.drag.dx, s.drag.y - s.drag.dy + k * 28, CW, CH, { lift: true }); });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { size: 14 }); K.button("Give up", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { size: 14, fill: "#7a2f2f" });
      K.text(home() + "/52 home   ·   " + fmt(s.time) + "   ·   can move " + capacity(false), W / 2 + 70, 21, { size: 15, weight: 800 });
    },
    down: function (x, y) {
      if (s.won) return;
      if (K.hit(UNDO, x, y)) return restore();
      if (K.hit(QUIT, x, y)) return K.over(home() * 10, { final: true, msg: home() + " cards home" });
      var src = sources(x, y); if (!src) return;
      var bx = src.from[0] === "c" ? px(+src.from[1]) : px(+src.from[1]), by = src.from[0] === "c" ? TOPY : TY + offsets(s.tab[+src.from[1]])[src.idx];
      s.drag = { src: src, x: x, y: y, dx: x - bx, dy: y - by, sx: x, sy: y, moved: false };
    },
    move: function (x, y, d) { if (d && s.drag) { s.drag.x = x; s.drag.y = y; if (Math.abs(x - s.drag.sx) + Math.abs(y - s.drag.sy) > 8) s.drag.moved = true; } },
    up: function (x, y) {
      var dr = s.drag; s.drag = null; if (!dr) return;
      if (!dr.moved) return autoMove(dr.src);
      var cx = x - dr.dx + CW / 2, cy = y - dr.dy + CH / 2, best = null, bd = 1e9, d;
      for (var i = 0; i < 8; i++) {
        if (cy < TY - 10) { d = K.dist(cx, cy, px(i) + CW / 2, TOPY + CH / 2); if (d < bd) { bd = d; best = i < 4 ? "c" + i : "f" + (i - 4); } }
        else { var p = s.tab[i], off = offsets(p); d = Math.abs(cx - (px(i) + CW / 2)); if (d < bd) { bd = d; best = "t" + i; } }
      }
      if (best && bd < 100) after(tryMove(dr.src, best)); else K.sfx("bad");
    },
    key: function (k, d) { if (d && (k === "z" || k === "u")) restore(); },
  };
  K.start(game);
})();
