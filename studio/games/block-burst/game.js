(function () {
  var W = 540, H = 720, COLS = 10, ROWS = 12, CS = 50, GX = (W - COLS * CS) / 2, GY = 90, s;
  var COL = ["#ff4d5e", "#3c8cff", "#3fd46a", "#ffd23d", "#b47cff"];
  function group(c, r) {
    var t = s.g[c][r]; if (t == null) return [];
    var out = [[c, r]], seen = {}; seen[c + "," + r] = 1;
    for (var i = 0; i < out.length; i++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c2 = out[i][0] + d[0], r2 = out[i][1] + d[1]; if (s.g[c2] && s.g[c2][r2] === t && !seen[c2 + "," + r2]) { seen[c2 + "," + r2] = 1; out.push([c2, r2]); } });
    return out;
  }
  function anyMove() { for (var c = 0; c < s.g.length; c++) for (var r = 0; r < s.g[c].length; r++) if (group(c, r).length > 1) return true; return false; }
  function left() { return s.g.reduce(function (a, col) { return a + col.length; }, 0); }
  var game = {
    title: "Block Burst", size: [W, H], bg: ["#2a2350", "#130f28"], accent: "#ffd23d",
    how: "Tap groups of two or more matching blocks. Bigger groups score far more.",
    init: function () { s = { score: 0, hover: [] }; s.g = []; for (var c = 0; c < COLS; c++) { s.g.push([]); for (var r = 0; r < ROWS; r++) s.g[c].push(K.ri(0, 4)); } s.drop = {}; },
    update: function () {},
    draw: function (c) {
      K.rr(GX - 6, GY - 6, COLS * CS + 12, ROWS * CS + 12, 12, "rgba(0,0,0,.3)");
      var hov = {}; s.hover.forEach(function (p) { hov[p[0] + "," + p[1]] = 1; });
      s.g.forEach(function (col, ci) {
        col.forEach(function (t, ri) {
          var x = GX + ci * CS, y = GY + (ROWS - 1 - ri) * CS, on = hov[ci + "," + ri];
          if (K.img("block")) { K.spr("block", x + CS / 2, y + CS / 2, CS - 3, CS - 3); c.globalCompositeOperation = "multiply"; K.rr(x + 2, y + 2, CS - 4, CS - 4, 8, COL[t]); c.globalCompositeOperation = "source-over"; }
          else { K.rr(x + 2, y + 2, CS - 4, CS - 4, 9, on ? K.shade(COL[t], 0.3) : COL[t]); K.rr(x + 6, y + 6, CS - 12, (CS - 12) * 0.32, 5, "rgba(255,255,255,.3)"); }
          if (on) K.rr(x + 2, y + 2, CS - 4, CS - 4, 9, null, "#fff", 2.5);
        });
      });
      K.text(String(s.score), W / 2, 50, { size: 36, weight: 900 });
      if (s.hover.length > 1) K.text("+" + Math.pow(s.hover.length - 2, 2), W - 60, 50, { size: 20, weight: 900, color: "#ffd23d", align: "right" });
      K.text(left() + " left", 30, 50, { size: 16, align: "left", color: "rgba(255,255,255,.7)" });
    },
    move: function (x, y) {
      var c = Math.floor((x - GX) / CS), r = ROWS - 1 - Math.floor((y - GY) / CS);
      s.hover = s.g[c] && r >= 0 && r < s.g[c].length ? group(c, r) : []; if (s.hover.length < 2) s.hover = [];
    },
    down: function (x, y) {
      var c = Math.floor((x - GX) / CS), r = ROWS - 1 - Math.floor((y - GY) / CS);
      if (!s.g[c] || r < 0 || r >= s.g[c].length) return;
      var gr = group(c, r);
      if (gr.length < 2) { K.sfx("tick"); return; }
      var pts = Math.pow(gr.length - 2, 2); s.score += pts;
      K.sfx("pop", 0.7 + Math.min(gr.length, 20) * 0.04);
      gr.forEach(function (p) { K.burst(GX + p[0] * CS + CS / 2, GY + (ROWS - 1 - p[1]) * CS + CS / 2, COL[s.g[p[0]][p[1]]], 4, 140, 3); s.g[p[0]][p[1]] = null; });
      if (gr.length >= 8) K.pop("+" + pts, x, y - 30, "#ffd23d", 26);
      s.g = s.g.map(function (col) { return col.filter(function (v) { return v != null; }); }).filter(function (col) { return col.length; });
      s.hover = [];
      if (!anyMove()) {
        var n = left(), bonus = n === 0 ? 1000 : Math.max(0, 200 - n * 10);
        s.score += bonus; K.sfx(n === 0 ? "win" : "coin");
        setTimeout(function () { K.over(s.score, { win: n === 0, msg: n === 0 ? "Board cleared! +1000" : n + " blocks left" }); }, 500);
      }
    },
  };
  K.start(game);
})();
