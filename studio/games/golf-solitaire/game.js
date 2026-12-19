(function () {
  var W = 800, H = 600, CW = 84, CH = 118, GAP = 20, X0 = (W - 7 * CW - 6 * GAP) / 2, TY = 50, OFF = 34, s;
  function px(i) { return X0 + i * (CW + GAP); }
  var STOCK = { x: 250, y: 440, w: CW, h: CH }, WASTE = { x: 370, y: 440, w: CW, h: CH };
  function playable(cd) { var t = s.waste[s.waste.length - 1]; if (!t) return false; var d = Math.abs(cd.r - t.r); return d === 1 || (K.mode === "wrap" && d === 12); }
  function left() { return s.cols.reduce(function (a, c) { return a + c.length; }, 0); }
  function anyMove() { return s.cols.some(function (c) { return c.length && playable(c[c.length - 1]); }); }
  function check() {
    if (!left()) { s.won = true; K.sfx("win"); setTimeout(function () { K.over(s.score + 300 + s.stock.length * 40, { win: true, msg: "Cleared with " + s.stock.length + " cards to spare!" }); }, 1100); return; }
    if (!s.stock.length && !anyMove()) { s.over = true; setTimeout(function () { K.over(s.score, { final: true, msg: left() + " cards left" }); }, 900); }
  }
  var game = {
    title: "Golf Solitaire", size: [W, H], bg: "#0d3d27", accent: "#ffd23d",
    how: "Play cards one higher or lower than the top of the pile. Clear all seven columns.",
    modes: [{ id: "classic", label: "Classic" }, { id: "wrap", label: "K–A wraps" }],
    init: function () {
      var d = Cards.deck(); d.forEach(function (c) { c.up = true; });
      s = { cols: [], stock: [], waste: [], score: 0, streak: 0, won: false, over: false, flash: null, anim: null };
      for (var i = 0; i < 7; i++) { s.cols.push([]); for (var k = 0; k < 5; k++) s.cols[i].push(d.pop()); }
      s.waste.push(d.pop()); s.stock = d;
    },
    update: function (dt) { if (s.anim) { s.anim.t += dt * 6; if (s.anim.t >= 1) s.anim = null; } },
    draw: function (c) {
      Cards.table();
      s.cols.forEach(function (col, i) { if (!col.length) Cards.empty(px(i), TY, CW, CH); col.forEach(function (cd, k) { Cards.draw(cd, px(i), TY + k * OFF, CW, CH, { dim: k < col.length - 1 ? false : !playable(cd) && !s.won ? false : false }); }); var top = col[col.length - 1]; if (top && playable(top)) K.rr(px(i) - 3, TY + (col.length - 1) * OFF - 3, CW + 6, CH + 6, 10, null, "#ffd23d", 3); });
      if (s.stock.length) { for (var i = 0; i < Math.min(5, Math.ceil(s.stock.length / 4)); i++) Cards.draw({ up: false }, STOCK.x - i * 3, STOCK.y - i * 3, CW, CH); K.text(String(s.stock.length), STOCK.x + CW / 2, STOCK.y + CH + 16, { size: 14, color: "#cfe" }); } else Cards.empty(STOCK.x, STOCK.y, CW, CH, "×");
      var top = s.waste[s.waste.length - 1];
      if (s.anim) { var a = s.anim; Cards.draw(a.cd, K.lerp(a.x, WASTE.x, K.ease(a.t)), K.lerp(a.y, WASTE.y, K.ease(a.t)), CW, CH, { lift: true }); if (s.waste.length > 1) Cards.draw(s.waste[s.waste.length - 2], WASTE.x, WASTE.y, CW, CH); }
      else if (top) Cards.draw(top, WASTE.x, WASTE.y, CW, CH);
      K.text("Score " + s.score, 540, 470, { size: 22, weight: 900, align: "left" });
      K.text(s.streak > 1 ? "Streak ×" + s.streak : " ", 540, 500, { size: 16, align: "left", color: "#ffd23d" });
      K.text(left() + " cards left", 540, 528, { size: 15, align: "left", color: "#cfe" });
      if (!s.won && !s.over) K.button("Give up", 540, 546, 110, 34, { size: 14, fill: "#7a2f2f" });
    },
    down: function (x, y) {
      if (s.won || s.over) return;
      if (K.hit({ x: 540, y: 546, w: 110, h: 34 }, x, y)) return K.over(s.score, { final: true, msg: left() + " cards left" });
      if (K.hit({ x: STOCK.x - 15, y: STOCK.y - 15, w: CW + 15, h: CH + 15 }, x, y) && s.stock.length) { var cd = s.stock.pop(); s.waste.push(cd); s.anim = { cd: cd, x: STOCK.x, y: STOCK.y, t: 0 }; s.streak = 0; K.sfx("swish"); return check(); }
      for (var i = 0; i < 7; i++) {
        var col = s.cols[i], k = col.length - 1; if (k < 0) continue;
        if (K.hit({ x: px(i), y: TY + k * OFF, w: CW, h: CH }, x, y)) {
          if (!playable(col[k])) { K.sfx("bad"); return; }
          var c2 = col.pop(); s.waste.push(c2); s.anim = { cd: c2, x: px(i), y: TY + k * OFF, t: 0 }; s.streak++; var p = 10 * s.streak; s.score += p; K.pop("+" + p, px(i) + CW / 2, TY + k * OFF, "#ffd23d", 20); K.sfx("coin", 1 + Math.min(1, s.streak * 0.06)); return check();
        }
      }
    },
  };
  K.start(game);
})();
