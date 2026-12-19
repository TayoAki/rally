(function () {
  var W = 600, H = 720, CS = 68, OX = (W - 7 * CS) / 2, OY = 110, s;
  function valid(r, c) { return r >= 0 && c >= 0 && r < 7 && c < 7 && !((r < 2 || r > 4) && (c < 2 || c > 4)); }
  function moves() {
    var out = [];
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) if (s.p[r][c]) [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) { var r2 = r + d[0] * 2, c2 = c + d[1] * 2; if (valid(r2, c2) && !s.p[r2][c2] && s.p[r + d[0]][c + d[1]]) out.push([r, c, r2, c2]); });
    return out;
  }
  function count() { var n = 0; s.p.forEach(function (row) { row.forEach(function (v) { if (v) n++; }); }); return n; }
  function end() {
    var n = count(), center = n === 1 && s.p[3][3];
    var score = (32 - n) * 10 + (n === 1 ? 500 : 0) + (center ? 1000 : 0);
    K.over(score, { win: n === 1, msg: n === 1 ? (center ? "Perfect: one peg in the centre!" : "One peg left!") : n + " pegs left" });
  }
  var UNDO = { x: 60, y: H - 70, w: 200, h: 46 }, GIVE = { x: 340, y: H - 70, w: 200, h: 46 };
  var game = {
    title: "Peg Jump", size: [W, H], bg: ["#5a3a26", "#2e1c12"], accent: "#ffd166",
    how: "Tap a peg, then the empty hole two spaces away to jump it.",
    init: function () {
      s = { p: [], sel: null, undo: [] };
      for (var r = 0; r < 7; r++) { s.p.push([]); for (var c = 0; c < 7; c++) s.p[r].push(valid(r, c) && !(r === 3 && c === 3)); }
    },
    update: function () {},
    draw: function (c) {
      if (!K.spr("board", W / 2, OY + 3.5 * CS, 7 * CS + 30, 7 * CS + 30)) {
        K.poly([OX + 2 * CS - 14, OY - 14, OX + 5 * CS + 14, OY - 14, OX + 5 * CS + 14, OY + 2 * CS - 14, OX + 7 * CS + 14, OY + 2 * CS - 14, OX + 7 * CS + 14, OY + 5 * CS + 14, OX + 5 * CS + 14, OY + 5 * CS + 14, OX + 5 * CS + 14, OY + 7 * CS + 14, OX + 2 * CS - 14, OY + 7 * CS + 14, OX + 2 * CS - 14, OY + 5 * CS + 14, OX - 14, OY + 5 * CS + 14, OX - 14, OY + 2 * CS - 14, OX + 2 * CS - 14, OY + 2 * CS - 14], "#c48a55", "#8a5a33", 4);
      }
      var mv = s.sel ? moves().filter(function (m) { return m[0] === s.sel[0] && m[1] === s.sel[1]; }) : [];
      for (var r = 0; r < 7; r++) for (var cc = 0; cc < 7; cc++) {
        if (!valid(r, cc)) continue;
        var x = OX + cc * CS + CS / 2, y = OY + r * CS + CS / 2;
        K.circle(x, y, 13, "#5a3a22");
        if (mv.some(function (m) { return m[2] === r && m[3] === cc; })) K.circle(x, y, 18, null, "#5ee38b", 4);
        if (s.p[r][cc]) {
          var sel = s.sel && s.sel[0] === r && s.sel[1] === cc;
          if (!K.spr("peg", x, y - (sel ? 6 : 0), 40, 40)) { K.circle(x + 2, y + 4, 20, "rgba(0,0,0,.3)"); K.ball(x, y - (sel ? 6 : 0), 20, sel ? "#ffd166" : "#3c8cff"); }
        }
      }
      K.text(count() + " pegs", W / 2, 70, { size: 26, weight: 900 });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { fill: "rgba(255,255,255,.15)", size: 18 });
      K.button("Finish", GIVE.x, GIVE.y, GIVE.w, GIVE.h, { fill: "rgba(255,255,255,.15)", size: 18 });
    },
    down: function (x, y) {
      if (K.hit(UNDO, x, y)) { var u = s.undo.pop(); if (u) { s.p = u; s.sel = null; K.sfx("click"); } return; }
      if (K.hit(GIVE, x, y)) return end();
      var c = Math.floor((x - OX) / CS), r = Math.floor((y - OY) / CS);
      if (!valid(r, c)) { s.sel = null; return; }
      if (s.p[r][c]) { s.sel = [r, c]; K.sfx("click"); return; }
      if (s.sel) {
        var m = moves().find(function (q) { return q[0] === s.sel[0] && q[1] === s.sel[1] && q[2] === r && q[3] === c; });
        if (m) {
          s.undo.push(s.p.map(function (row) { return row.slice(); }));
          s.p[m[0]][m[1]] = false; s.p[(m[0] + m[2]) / 2][(m[1] + m[3]) / 2] = false; s.p[r][c] = true; s.sel = [r, c];
          K.sfx("place", 1.2); K.burst(OX + ((m[1] + m[3]) / 2) * CS + CS / 2, OY + ((m[0] + m[2]) / 2) * CS + CS / 2, "#3c8cff", 8, 140, 3);
          if (!moves().length) setTimeout(end, 500);
        } else K.sfx("bad");
      }
    },
  };
  K.start(game);
})();
