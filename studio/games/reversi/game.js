(function () {
  var W = 640, H = 640, N = 8, CS = 66, GX = (W - N * CS) / 2, GY = 92, s;
  var WT = [[100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5], [5, -2, 1, 0, 0, 1, -2, 5], [10, -2, 1, 1, 1, 1, -2, 10], [-20, -50, -2, -2, -2, -2, -50, -20], [100, -20, 10, 5, 5, 10, -20, 100]];
  var D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function flips(b, r, c, p) {
    if (b[r][c]) return [];
    var out = [];
    D.forEach(function (d) { var line = [], rr = r + d[0], cc = c + d[1]; while (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === 3 - p) { line.push([rr, cc]); rr += d[0]; cc += d[1]; } if (line.length && rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr][cc] === p) out = out.concat(line); });
    return out;
  }
  function moves(b, p) { var m = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var f = flips(b, r, c, p); if (f.length) m.push({ r: r, c: c, f: f }); } return m; }
  function apply(b, m, p) { b[m.r][m.c] = p; m.f.forEach(function (x) { b[x[0]][x[1]] = p; }); }
  function undo(b, m, p) { b[m.r][m.c] = 0; m.f.forEach(function (x) { b[x[0]][x[1]] = 3 - p; }); }
  function count(b) { var n = [0, 0, 0]; b.forEach(function (row) { row.forEach(function (v) { n[v]++; }); }); return n; }
  function score(b, p) { var sc = 0; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (b[r][c] === p) sc += WT[r][c]; else if (b[r][c]) sc -= WT[r][c]; return sc + (moves(b, p).length - moves(b, 3 - p).length) * 4; }
  function search(b, depth, a, bt, p) {
    var ms = moves(b, p);
    if (depth === 0) return score(b, p);
    if (!ms.length) { if (!moves(b, 3 - p).length) { var n = count(b); return (n[p] - n[3 - p]) * 1000; } return -search(b, depth - 1, -bt, -a, 3 - p); }
    var best = -1e9;
    for (var i = 0; i < ms.length; i++) { apply(b, ms[i], p); var v = -search(b, depth - 1, -bt, -a, 3 - p); undo(b, ms[i], p); if (v > best) best = v; if (v > a) a = v; if (a >= bt) break; }
    return best;
  }
  function cpu() { var ms = moves(s.b, 2), best = -1e9, pick = ms[0]; ms.forEach(function (m) { apply(s.b, m, 2); var v = -search(s.b, 3, -1e9, 1e9, 1) + K.rand(0, 2); undo(s.b, m, 2); if (v > best) { best = v; pick = m; } }); return pick; }
  function play(m) {
    apply(s.b, m, s.turn); s.last = m; K.sfx("place"); m.f.forEach(function (x, i) { s.flip[x[0] + "," + x[1]] = -i * 0.04; });
    var o = 3 - s.turn;
    if (moves(s.b, o).length) s.turn = o;
    else if (!moves(s.b, s.turn).length) return end();
    else { s.msg = { t: 1.5, m: (o === 1 ? (K.mode === "cpu" ? "You have" : "Black has") : (K.mode === "cpu" ? "Computer has" : "White has")) + " no moves — pass" }; }
    if (K.mode === "cpu" && s.turn === 2) s.think = 0.6;
  }
  function end() {
    s.done = true; var n = count(s.b), cpuMode = K.mode === "cpu";
    var msg = n[1] === n[2] ? "Draw " + n[1] + "–" + n[2] : (n[1] > n[2] ? (cpuMode ? "You win " : "Black wins ") : (cpuMode ? "Computer wins " : "White wins ")) + Math.max(n[1], n[2]) + "–" + Math.min(n[1], n[2]);
    K.sfx(n[1] >= n[2] || !cpuMode ? "win" : "lose");
    setTimeout(function () { K.over(cpuMode ? (n[1] > n[2] ? 500 + n[1] * 10 : n[1] === n[2] ? 200 : 0) : 0, { win: cpuMode && n[1] > n[2], final: true, msg: msg }); }, 1200);
  }
  var game = {
    title: "Reversi", size: [W, H], bg: ["#1d5a3a", "#0e3322"], accent: "#e9f5ec",
    how: "Trap your opponent's discs between yours to flip them. Most discs wins.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () {
      s = { b: [], turn: 1, done: false, flip: {}, think: 0, msg: null, last: null };
      for (var r = 0; r < N; r++) { s.b.push([]); for (var c = 0; c < N; c++) s.b[r].push(0); }
      s.b[3][3] = s.b[4][4] = 2; s.b[3][4] = s.b[4][3] = 1;
      if (K.thumb) { s.b[2][3] = s.b[2][4] = 1; s.b[5][4] = 2; s.b[2][2] = 2; }
    },
    update: function (dt) {
      for (var k in s.flip) { s.flip[k] += dt * 3; if (s.flip[k] >= 1) delete s.flip[k]; }
      if (s.msg) { s.msg.t -= dt; if (s.msg.t <= 0) s.msg = null; }
      if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) { var m = cpu(); if (m) play(m); } }
    },
    draw: function (c) {
      if (!K.spr("board", GX + N * CS / 2, GY + N * CS / 2, N * CS + 20, N * CS + 20)) { K.rr(GX - 10, GY - 10, N * CS + 20, N * CS + 20, 14, "#2f8f5b", "#13492d", 4); for (var i = 0; i <= N; i++) { K.line(GX + i * CS, GY, GX + i * CS, GY + N * CS, "#13492d", 2); K.line(GX, GY + i * CS, GX + N * CS, GY + i * CS, "#13492d", 2); } }
      var n = count(s.b), human = !(K.mode === "cpu" && s.turn === 2), ms = !s.done && human ? moves(s.b, s.turn) : [];
      ms.forEach(function (m) { K.circle(GX + m.c * CS + CS / 2, GY + m.r * CS + CS / 2, 8, "rgba(255,255,255,.35)"); });
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        var v = s.b[r][cc]; if (!v) continue;
        var f = s.flip[r + "," + cc], sx = f != null ? Math.abs(Math.cos(K.clamp(f, 0, 1) * Math.PI)) : 1, shown = f != null && f < 0.5 ? 3 - v : v;
        var x = GX + cc * CS + CS / 2, y = GY + r * CS + CS / 2;
        c.save(); c.translate(x, y); c.scale(Math.max(0.08, sx), 1);
        if (!K.spr("disc", 0, 0, 58, 58, { tint: shown === 1 ? "#2a2a2a" : "#ffffff" })) K.ball(0, 0, 27, shown === 1 ? "#1d1f24" : "#f4f4f0");
        c.restore();
      }
      if (s.last) K.circle(GX + s.last.c * CS + CS / 2, GY + s.last.r * CS + CS / 2, 5, "#ff4d5e");
      K.ball(60, 46, 16, "#1d1f24"); K.text(String(n[1]), 88, 46, { size: 26, weight: 900, align: "left" });
      K.ball(W - 110, 46, 16, "#f4f4f0"); K.text(String(n[2]), W - 88, 46, { size: 26, weight: 900, align: "left" });
      if (!s.done) K.text(K.mode === "cpu" ? (s.turn === 1 ? "Your move" : "Computer…") : (s.turn === 1 ? "Black" : "White") + " to move", W / 2, 46, { size: 20, weight: 800 });
      if (s.msg) K.text(s.msg.m, W / 2, GY + N * CS / 2, { size: 24, weight: 900, stroke: "#0e3322", lw: 6 });
    },
    down: function (x, y) {
      if (s.done || (K.mode === "cpu" && s.turn === 2)) return;
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); if (r < 0 || c < 0 || r >= N || c >= N) return;
      var f = flips(s.b, r, c, s.turn); if (f.length) play({ r: r, c: c, f: f });
    },
  };
  K.start(game);
})();
