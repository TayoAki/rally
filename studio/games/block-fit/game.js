(function () {
  var W = 540, H = 720, N = 10, CS = 48, GX = (W - N * CS) / 2, GY = 110, s, drag = null;
  var SHAPES = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
  ];
  var COLS = ["#ff5c6c", "#ffb347", "#ffd166", "#5ee38b", "#3ccfe0", "#3c8cff", "#b47cff", "#ff6fb5"];
  function newPieces() { s.hand = [0, 1, 2].map(function (i) { var sh = K.pick(SHAPES); return { sh: sh, col: K.pick(COLS), slot: i }; }); }
  function fits(sh, r, c) { return sh.every(function (p) { var rr = r + p[1], cc = c + p[0]; return rr >= 0 && cc >= 0 && rr < N && cc < N && !s.g[rr][cc]; }); }
  function anyFit() { return s.hand.some(function (pc) { if (!pc) return false; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (fits(pc.sh, r, c)) return true; return false; }); }
  function slotPos(i) { return { x: 70 + i * 160, y: 640 }; }
  function dropCell(px, py, sh) { var w = Math.max.apply(null, sh.map(function (p) { return p[0]; })) + 1, h = Math.max.apply(null, sh.map(function (p) { return p[1]; })) + 1; return { c: Math.round((px - GX) / CS - w / 2), r: Math.round((py - GY) / CS - h / 2) }; }
  function place(pc, r, c) {
    pc.sh.forEach(function (p) { s.g[r + p[1]][c + p[0]] = pc.col; });
    s.score += pc.sh.length; K.sfx("place");
    var rows = [], cols = [];
    for (var i = 0; i < N; i++) { if (s.g[i].every(Boolean)) rows.push(i); if (s.g.every(function (row) { return row[i]; })) cols.push(i); }
    rows.forEach(function (rr) { for (var cc = 0; cc < N; cc++) { s.fx.push({ r: rr, c: cc, col: s.g[rr][cc], t: 0.35 }); s.g[rr][cc] = null; } });
    cols.forEach(function (cc) { for (var rr = 0; rr < N; rr++) { if (s.g[rr][cc]) s.fx.push({ r: rr, c: cc, col: s.g[rr][cc], t: 0.35 }); s.g[rr][cc] = null; } });
    var lines = rows.length + cols.length;
    if (lines) { s.streak++; var pts = lines * 10 * lines + (s.streak > 1 ? s.streak * 10 : 0); s.score += pts; K.sfx("coin", 1 + lines * 0.1); K.pop((lines > 1 ? lines + " lines! " : "") + "+" + pts, W / 2, GY + N * CS / 2, "#ffd166", 28); }
    else s.streak = 0;
    s.hand[pc.slot] = null;
    if (s.hand.every(function (x) { return !x; })) newPieces();
    if (!anyFit()) setTimeout(function () { K.over(s.score, { msg: "No room left" }); }, 400);
  }
  var game = {
    title: "Block Fit", size: [W, H], bg: ["#22264a", "#11132a"], accent: "#ffb347",
    how: "Drag pieces onto the board. Fill a row or column to clear it.",
    init: function () {
      s = { score: 0, streak: 0, fx: [] }; s.g = []; for (var r = 0; r < N; r++) { s.g.push([]); for (var c = 0; c < N; c++) s.g[r].push(null); }
      newPieces();
      if (K.thumb) for (var k = 0; k < 40; k++) { var rr = K.ri(4, 9), cc = K.ri(0, 9); s.g[rr][cc] = K.pick(COLS); }
    },
    cont: function () { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if ((r >= 3 && r <= 6) || (c >= 3 && c <= 6)) s.g[r][c] = null; newPieces(); },
    update: function (dt) { s.fx.forEach(function (f) { f.t -= dt; }); s.fx = s.fx.filter(function (f) { return f.t > 0; }); },
    draw: function (c) {
      function cell(x, y, sz, col, a) {
        c.globalAlpha = a == null ? 1 : a;
        if (K.img("block")) { K.spr("block", x + sz / 2, y + sz / 2, sz - 2, sz - 2); c.globalCompositeOperation = "multiply"; K.rr(x + 1, y + 1, sz - 2, sz - 2, 6, col); c.globalCompositeOperation = "source-over"; }
        else { K.rr(x + 1, y + 1, sz - 2, sz - 2, 6, col); K.rr(x + 4, y + 4, sz - 8, (sz - 8) * 0.3, 4, "rgba(255,255,255,.28)"); }
        c.globalAlpha = 1;
      }
      K.rr(GX - 6, GY - 6, N * CS + 12, N * CS + 12, 14, "rgba(0,0,0,.3)");
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) { var col = s.g[r][cc]; if (col) cell(GX + cc * CS, GY + r * CS, CS, col); else K.rr(GX + cc * CS + 2, GY + r * CS + 2, CS - 4, CS - 4, 6, "rgba(255,255,255,.05)"); }
      s.fx.forEach(function (f) { var k = f.t / 0.35, sz = CS * (0.5 + k * 0.5); cell(GX + f.c * CS + (CS - sz) / 2, GY + f.r * CS + (CS - sz) / 2, sz, f.col, k); });
      if (drag) {
        var d = dropCell(drag.x, drag.y - 70, drag.pc.sh);
        if (fits(drag.pc.sh, d.r, d.c)) drag.pc.sh.forEach(function (p) { K.rr(GX + (d.c + p[0]) * CS + 2, GY + (d.r + p[1]) * CS + 2, CS - 4, CS - 4, 6, "rgba(255,255,255,.25)"); });
      }
      s.hand.forEach(function (pc, i) {
        if (!pc) return;
        var dragging = drag && drag.pc === pc, sz = dragging ? CS : 26, sp = slotPos(i);
        var w = Math.max.apply(null, pc.sh.map(function (p) { return p[0]; })) + 1, h = Math.max.apply(null, pc.sh.map(function (p) { return p[1]; })) + 1;
        var ox = dragging ? drag.x - (w * sz) / 2 : sp.x + 40 - (w * sz) / 2, oy = dragging ? drag.y - 70 - (h * sz) / 2 : sp.y - (h * sz) / 2;
        pc.sh.forEach(function (p) { cell(ox + p[0] * sz, oy + p[1] * sz, sz, pc.col); });
      });
      K.text(String(s.score), W / 2, 60, { size: 40, weight: 900 });
      K.text("Best " + K.best, W - 70, 60, { size: 14, align: "right", color: "rgba(255,255,255,.6)" });
    },
    down: function (x, y) {
      s.hand.forEach(function (pc, i) { var sp = slotPos(i); if (pc && Math.abs(x - (sp.x + 40)) < 75 && Math.abs(y - sp.y) < 70) { drag = { pc: pc, x: x, y: y }; K.sfx("click"); } });
    },
    move: function (x, y, d) { if (drag && d) { drag.x = x; drag.y = y; } },
    up: function (x, y) {
      if (!drag) return; var pc = drag.pc, dc = dropCell(x, y - 70, pc.sh); drag = null;
      if (fits(pc.sh, dc.r, dc.c)) place(pc, dc.r, dc.c); else K.sfx("tick");
    },
  };
  K.start(game);
})();
