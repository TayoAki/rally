(function () {
  var W = 600, H = 680, CS = 60, GX = (W - 9 * CS) / 2, GY = 110, s;
  var COL = ["", "#ff5a6a", "#3c8cff"], LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function newState() { return { cells: new Array(81).fill(0), big: new Array(9).fill(0), next: -1, turn: 1, winner: 0 }; }
  function clone(g) { return { cells: g.cells.slice(), big: g.big.slice(), next: g.next, turn: g.turn, winner: g.winner }; }
  function lineWin(a) { for (var i = 0; i < 8; i++) { var l = LINES[i]; if (a[l[0]] && a[l[0]] !== 3 && a[l[0]] === a[l[1]] && a[l[1]] === a[l[2]]) return a[l[0]]; } return 0; }
  function moves(g) {
    if (g.winner) return [];
    var out = [];
    for (var b = 0; b < 9; b++) { if (g.big[b] || (g.next >= 0 && g.next !== b)) continue; for (var i = 0; i < 9; i++) if (!g.cells[b * 9 + i]) out.push(b * 9 + i); }
    return out;
  }
  function apply(g, m) {
    var b = Math.floor(m / 9), i = m % 9; g.cells[m] = g.turn;
    var local = g.cells.slice(b * 9, b * 9 + 9), w = lineWin(local);
    if (w) g.big[b] = w; else if (local.every(function (v) { return v; })) g.big[b] = 3;
    var W2 = lineWin(g.big); if (W2) g.winner = W2; else if (g.big.every(function (v) { return v; })) g.winner = 3;
    g.next = g.big[i] ? -1 : i; g.turn = 3 - g.turn;
  }
  function playout(g) { var n = 0; while (!g.winner && n < 81) { var ms = moves(g); if (!ms.length) { g.winner = 3; break; } apply(g, ms[Math.floor(Math.random() * ms.length)]); n++; } return g.winner; }
  function cpu() {
    var ms = moves(s.g), stats = ms.map(function () { return 0; }), per = Math.max(30, Math.floor(3000 / ms.length));
    ms.forEach(function (m, k) {
      var g = clone(s.g); apply(g, m); if (g.winner === 2) { stats[k] = 1e9; return; }
      if (g.big[Math.floor(m / 9)] === 2) stats[k] += per * 0.3;
      for (var i = 0; i < per; i++) { var w = playout(clone(g)); stats[k] += w === 2 ? 1 : w === 1 ? -1 : 0.1; }
      stats[k] /= per;
    });
    var bi = 0; stats.forEach(function (v, k) { if (v > stats[bi]) bi = k; }); return ms[bi];
  }
  function play(m) {
    apply(s.g, m); s.last = m; K.sfx("place", s.g.turn === 1 ? 1.2 : 1);
    var b = Math.floor(m / 9); if (s.g.big[b] === 1 || s.g.big[b] === 2) { K.sfx("coin"); K.burst(GX + (b % 3) * CS * 3 + CS * 1.5, GY + Math.floor(b / 3) * CS * 3 + CS * 1.5, COL[s.g.big[b]], 20, 180, 4); }
    if (s.g.winner) { s.done = true; var w = s.g.winner, cpuMode = K.mode === "cpu"; K.sfx(w === 1 || !cpuMode ? "win" : w === 3 ? "place" : "lose");
      var mine = s.g.big.filter(function (v) { return v === 1; }).length;
      setTimeout(function () { K.over(cpuMode ? (w === 1 ? 800 + mine * 50 : w === 3 ? 250 : mine * 40) : 0, { win: cpuMode && w === 1, final: true, msg: w === 3 ? "It's a draw" : cpuMode ? (w === 1 ? "You win!" : "The computer wins") : (w === 1 ? "X" : "O") + " wins!" }); }, 1300); return; }
    if (K.mode === "cpu" && s.g.turn === 2) s.think = 0.4;
  }
  function mark(p, x, y, r, lw) { if (p === 1) { K.line(x - r, y - r, x + r, y + r, COL[1], lw); K.line(x + r, y - r, x - r, y + r, COL[1], lw); } else if (p === 2) K.circle(x, y, r, null, COL[2], lw); }
  var game = {
    title: "Ultimate Tic-Tac-Toe", size: [W, H], bg: ["#f7f4ee", "#e9e3d6"], accent: "#3c8cff",
    how: "Win small boards to claim squares on the big board. Your move sends your opponent to the matching board.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () { s = { g: newState(), done: false, think: 0, last: -1 }; if (K.thumb) [40, 36, 4, 37, 13, 41, 31].forEach(function (m) { apply(s.g, m); }); },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpu()); } },
    draw: function (c) {
      var g = s.g, ms = moves(g), allowed = {};
      ms.forEach(function (m) { allowed[Math.floor(m / 9)] = 1; });
      for (var b = 0; b < 9; b++) {
        var bx = GX + (b % 3) * CS * 3, by = GY + Math.floor(b / 3) * CS * 3;
        if (allowed[b] && !s.done && !(K.mode === "cpu" && g.turn === 2)) K.rr(bx + 3, by + 3, CS * 3 - 6, CS * 3 - 6, 10, K.shade(COL[g.turn], 0.8));
        for (var i = 1; i < 3; i++) { K.line(bx + i * CS, by + 8, bx + i * CS, by + CS * 3 - 8, "#b9b2a4", 2); K.line(bx + 8, by + i * CS, bx + CS * 3 - 8, by + i * CS, "#b9b2a4", 2); }
        for (i = 0; i < 9; i++) { var v = g.cells[b * 9 + i]; if (v) mark(v, bx + (i % 3) * CS + CS / 2, by + Math.floor(i / 3) * CS + CS / 2, 16, 5); }
        if (g.big[b] === 1 || g.big[b] === 2) { K.rr(bx + 4, by + 4, CS * 3 - 8, CS * 3 - 8, 10, "rgba(247,244,238,.8)"); mark(g.big[b], bx + CS * 1.5, by + CS * 1.5, 56, 14); }
      }
      for (i = 1; i < 3; i++) { K.line(GX + i * CS * 3, GY, GX + i * CS * 3, GY + 9 * CS, "#3a3a44", 5); K.line(GX, GY + i * CS * 3, GX + 9 * CS, GY + i * CS * 3, "#3a3a44", 5); }
      if (s.last >= 0) { var lb = Math.floor(s.last / 9), li = s.last % 9; K.circle(GX + (lb % 3) * CS * 3 + (li % 3) * CS + CS / 2, GY + Math.floor(lb / 3) * CS * 3 + Math.floor(li / 3) * CS + CS / 2, 26, null, "#ffd23d", 3); }
      if (!s.done) { mark(g.turn, W / 2 - 110, 52, 12, 4); K.text(K.mode === "cpu" ? (g.turn === 1 ? "Your move" : "Computer thinking…") : (g.turn === 1 ? "X" : "O") + " to move", W / 2 - 88, 52, { size: 22, weight: 800, align: "left", color: "#2a2a33", shadow: false }); }
      K.text(g.next >= 0 ? "Play in the highlighted board" : "Play in any open board", W / 2, GY + 9 * CS + 20, { size: 15, color: "#6b6660", shadow: false });
    },
    down: function (x, y) {
      if (s.done || (K.mode === "cpu" && s.g.turn === 2)) return;
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); if (r < 0 || c < 0 || r > 8 || c > 8) return;
      var m = (Math.floor(r / 3) * 3 + Math.floor(c / 3)) * 9 + (r % 3) * 3 + (c % 3);
      if (moves(s.g).indexOf(m) >= 0) play(m); else K.sfx("bad");
    },
  };
  K.start(game);
})();
