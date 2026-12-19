(function () {
  var W = 640, H = 640, N = 15, CS = 38, GX = (W - (N - 1) * CS) / 2, GY = 86, s;
  var D = [[0, 1], [1, 0], [1, 1], [1, -1]];
  function line(b, r, c, p, d) {
    var n = 1, open = 0, rr = r + d[0], cc = c + d[1];
    while (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === p) { n++; rr += d[0]; cc += d[1]; }
    if (rr >= 0 && rr < N && cc >= 0 && cc < N && !b[rr][cc]) open++;
    rr = r - d[0]; cc = c - d[1];
    while (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === p) { n++; rr -= d[0]; cc -= d[1]; }
    if (rr >= 0 && rr < N && cc >= 0 && cc < N && !b[rr][cc]) open++;
    return [n, open];
  }
  function value(b, r, c, p) {
    var v = 0;
    D.forEach(function (d) { var x = line(b, r, c, p, d), n = x[0], o = x[1]; if (n >= 5) v += 1e7; else if (n === 4) v += o === 2 ? 2e5 : o === 1 ? 2e4 : 0; else if (n === 3) v += o === 2 ? 1e4 : o === 1 ? 600 : 0; else if (n === 2) v += o === 2 ? 300 : o === 1 ? 40 : 0; else v += o * 4; });
    return v;
  }
  function cpu() {
    var best = -1, pick = [7, 7];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      if (s.b[r][c]) continue;
      var near = false; for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) { var rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N && s.b[rr][cc]) { near = true; break; } }
      if (!near) continue;
      var v = value(s.b, r, c, 2) * 1.1 + value(s.b, r, c, 1) + Math.random() * 3;
      if (v > best) { best = v; pick = [r, c]; }
    }
    return pick;
  }
  function five(r, c, p) { for (var i = 0; i < 4; i++) { var d = D[i]; if (line(s.b, r, c, p, d)[0] >= 5) { var a = [r, c], b = [r, c]; while (s.b[a[0] + d[0]] && s.b[a[0] + d[0]][a[1] + d[1]] === p) a = [a[0] + d[0], a[1] + d[1]]; while (s.b[b[0] - d[0]] && s.b[b[0] - d[0]][b[1] - d[1]] === p) b = [b[0] - d[0], b[1] - d[1]]; return [a, b]; } } return null; }
  function play(r, c) {
    if (s.b[r][c] || s.done) return;
    s.b[r][c] = s.turn; s.last = [r, c]; s.moves++; K.sfx("place", s.turn === 1 ? 1 : 1.2);
    var w = five(r, c, s.turn);
    if (w) { s.done = true; s.line = w; var cpuMode = K.mode === "cpu", me = s.turn === 1; K.sfx(me || !cpuMode ? "win" : "lose");
      setTimeout(function () { K.over(cpuMode ? (me ? 800 + Math.max(0, 60 - s.moves) * 10 : 0) : 0, { win: cpuMode && me, final: true, msg: cpuMode ? (me ? "Five in a row — you win!" : "The computer wins") : (me ? "Black" : "White") + " wins!" }); }, 1300); return; }
    if (s.moves >= N * N) { s.done = true; setTimeout(function () { K.over(200, { final: true, msg: "Draw" }); }, 800); return; }
    s.turn = 3 - s.turn; if (K.mode === "cpu" && s.turn === 2) s.think = 0.4;
  }
  var game = {
    title: "Five in a Row", size: [W, H], bg: ["#e2b874", "#c9974e"], accent: "#2a2420",
    how: "Take turns placing stones. First to get five in a line wins.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () {
      s = { b: [], turn: 1, done: false, think: 0, last: null, moves: 0, line: null, hover: null };
      for (var r = 0; r < N; r++) { s.b.push([]); for (var c = 0; c < N; c++) s.b[r].push(0); }
      if (K.thumb) [[7, 7, 1], [7, 8, 2], [6, 6, 1], [8, 8, 1], [6, 8, 2], [5, 5, 1], [9, 9, 2]].forEach(function (m) { s.b[m[0]][m[1]] = m[2]; });
    },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) { var m = cpu(); play(m[0], m[1]); } } },
    draw: function (c) {
      K.rr(GX - 24, GY - 24, (N - 1) * CS + 48, (N - 1) * CS + 48, 10, "#ecc383", "#8a5f24", 3);
      for (var i = 0; i < N; i++) { K.line(GX + i * CS, GY, GX + i * CS, GY + (N - 1) * CS, "#5a3e18", 1.5); K.line(GX, GY + i * CS, GX + (N - 1) * CS, GY + i * CS, "#5a3e18", 1.5); }
      [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(function (p) { K.circle(GX + p[1] * CS, GY + p[0] * CS, 4, "#5a3e18"); });
      if (s.hover && !s.done && !s.b[s.hover[0]][s.hover[1]] && !(K.mode === "cpu" && s.turn === 2)) { c.globalAlpha = 0.45; stone(s.hover[0], s.hover[1], s.turn); c.globalAlpha = 1; }
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) if (s.b[r][cc]) stone(r, cc, s.b[r][cc]);
      if (s.last) K.circle(GX + s.last[1] * CS, GY + s.last[0] * CS, 4, "#ff4d5e");
      if (s.line) K.line(GX + s.line[0][1] * CS, GY + s.line[0][0] * CS, GX + s.line[1][1] * CS, GY + s.line[1][0] * CS, "#ff4d5e", 6);
      if (!s.done) K.text(K.mode === "cpu" ? (s.turn === 1 ? "Your move (black)" : "Computer…") : (s.turn === 1 ? "Black" : "White") + " to move", W / 2, 38, { size: 22, weight: 800, color: "#2a2420", shadow: false });
    },
    move: function (x, y) { var c = Math.round((x - GX) / CS), r = Math.round((y - GY) / CS); s.hover = r >= 0 && c >= 0 && r < N && c < N ? [r, c] : null; },
    down: function (x, y) { if (K.mode === "cpu" && s.turn === 2) return; var c = Math.round((x - GX) / CS), r = Math.round((y - GY) / CS); if (r >= 0 && c >= 0 && r < N && c < N) play(r, c); },
  };
  function stone(r, c, p) { var x = GX + c * CS, y = GY + r * CS; if (!K.spr(p === 1 ? "stone-black" : "stone-white", x, y, 34, 34)) K.ball(x, y, 16, p === 1 ? "#1d1d22" : "#f6f4ee"); }
  K.start(game);
})();
