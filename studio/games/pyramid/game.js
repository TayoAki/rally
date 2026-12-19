(function () {
  var W = 800, H = 600, CW = 72, CH = 100, SX = 80, SY = 46, TOP = 46, s;
  function pos(r, i) { return [W / 2 - (r * SX) / 2 + i * SX - CW / 2, TOP + r * SY]; }
  function free(r, i) { if (!s.pyr[r][i]) return false; if (r === 6) return true; return !s.pyr[r + 1][i] && !s.pyr[r + 1][i + 1]; }
  function val(cd) { return cd.r; }
  function left() { return s.pyr.reduce(function (a, row) { return a + row.filter(Boolean).length; }, 0); }
  var STOCK = { x: 230, y: 450, w: CW, h: CH }, WASTE = { x: 330, y: 450, w: CW, h: CH };
  function pickAt(x, y) {
    for (var r = 6; r >= 0; r--) for (var i = 0; i <= r; i++) { if (!s.pyr[r][i]) continue; var p = pos(r, i); if (K.hit({ x: p[0], y: p[1], w: CW, h: CH }, x, y)) return free(r, i) ? { t: "p", r: r, i: i, cd: s.pyr[r][i] } : { blocked: true }; }
    if (s.waste.length && K.hit(WASTE, x, y)) return { t: "w", cd: s.waste[s.waste.length - 1] };
    return null;
  }
  function remove(sel) { if (sel.t === "p") { s.pyr[sel.r][sel.i] = null; var p = pos(sel.r, sel.i); K.burst(p[0] + CW / 2, p[1] + CH / 2, "#ffd23d", 8, 120, 3); } else s.waste.pop(); s.score += 5; }
  function stuck() {
    if (s.stock.length || s.passes > 0) return false;
    var av = []; for (var r = 0; r < 7; r++) for (var i = 0; i <= r; i++) if (free(r, i)) av.push(s.pyr[r][i]);
    if (s.waste.length) av.push(s.waste[s.waste.length - 1]);
    for (var a = 0; a < av.length; a++) { if (av[a].r === 13) return false; for (var b = a + 1; b < av.length; b++) if (av[a].r + av[b].r === 13) return false; }
    return true;
  }
  function check() {
    if (!left()) { s.won = true; K.sfx("win"); var bonus = 500 + s.passes * 150 + s.stock.length * 5; setTimeout(function () { K.over(s.score + bonus, { win: true, msg: "Pyramid cleared!" }); }, 1200); return; }
    if (stuck()) { s.over = true; setTimeout(function () { K.over(s.score, { final: true, msg: "No moves left — " + (28 - left()) + " of 28 cleared" }); }, 1000); }
  }
  var game = {
    title: "Pyramid", size: [W, H], bg: "#0d3d27", accent: "#ffd23d",
    how: "Remove pairs of uncovered cards that add up to 13. Kings go alone. J=11, Q=12, K=13.",
    init: function () {
      var d = Cards.deck(); d.forEach(function (c) { c.up = true; });
      s = { pyr: [], stock: [], waste: [], sel: null, score: 0, passes: 2, won: false, over: false, flash: null };
      for (var r = 0; r < 7; r++) { s.pyr.push([]); for (var i = 0; i <= r; i++) s.pyr[r].push(d.pop()); }
      s.stock = d;
    },
    update: function (dt) { if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; } },
    draw: function (c) {
      Cards.table();
      for (var r = 0; r < 7; r++) for (var i = 0; i <= r; i++) { var cd = s.pyr[r][i]; if (!cd) continue; var p = pos(r, i); Cards.draw(cd, p[0], p[1], CW, CH, { dim: !free(r, i), sel: s.sel && s.sel.t === "p" && s.sel.r === r && s.sel.i === i }); }
      if (s.stock.length) { Cards.draw({ up: false }, STOCK.x, STOCK.y, CW, CH); K.text(String(s.stock.length), STOCK.x + CW / 2, STOCK.y - 12, { size: 13, color: "#cfe" }); } else Cards.empty(STOCK.x, STOCK.y, CW, CH, s.passes ? "↻" : "×");
      if (s.waste.length) Cards.draw(s.waste[s.waste.length - 1], WASTE.x, WASTE.y, CW, CH, { sel: s.sel && s.sel.t === "w" }); else Cards.empty(WASTE.x, WASTE.y, CW, CH);
      K.text("Score " + s.score, 560, 480, { size: 20, weight: 900, align: "left" });
      K.text("Redeals left: " + s.passes, 560, 510, { size: 15, align: "left", color: "#cfe" });
      K.text("Pairs add to 13 · K alone", 560, 536, { size: 13, align: "left", color: "#9cc" });
      if (!s.won && !s.over) K.button("Give up", 560, 550, 110, 34, { size: 14, fill: "#7a2f2f" });
      if (s.flash) K.text(s.flash.m, W / 2, 420, { size: 18, weight: 900, color: "#ffd23d" });
    },
    down: function (x, y) {
      if (s.won || s.over) return;
      if (K.hit({ x: 560, y: 550, w: 110, h: 34 }, x, y)) return K.over(s.score, { final: true, msg: (28 - left()) + " of 28 cleared" });
      if (K.hit(STOCK, x, y)) {
        s.sel = null;
        if (s.stock.length) { s.waste.push(s.stock.pop()); K.sfx("click"); }
        else if (s.passes > 0) { s.passes--; s.stock = s.waste.reverse(); s.waste = []; K.sfx("swish"); }
        check(); return;
      }
      var p = pickAt(x, y);
      if (!p) { s.sel = null; return; }
      if (p.blocked) { s.flash = { t: 0.8, m: "That card is covered" }; return K.sfx("bad"); }
      if (p.cd.r === 13) { remove(p); s.sel = null; K.sfx("coin"); return check(); }
      if (!s.sel) { s.sel = p; K.sfx("click"); return; }
      if (s.sel.cd === p.cd) { s.sel = null; return; }
      if (s.sel.cd.r + p.cd.r === 13) { remove(s.sel); remove(p); s.sel = null; K.sfx("coin"); check(); }
      else { s.sel = p; K.sfx("bad"); }
    },
  };
  K.start(game);
})();
