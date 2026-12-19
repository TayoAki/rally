(function () {
  var W = 640, H = 640, C = 7, R = 6, CS = 80, GX = (W - C * CS) / 2, GY = 120, s;
  var COL = ["", "#ff4d5e", "#ffd23d"];
  function drop(b, c, p) { for (var r = R - 1; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; }
  function win(b, p) {
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (b[r][c] !== p) continue;
      var D = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (var d = 0; d < 4; d++) { var cells = [[r, c]]; for (var k = 1; k < 4; k++) { var rr = r + D[d][0] * k, cc = c + D[d][1] * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr][cc] !== p) break; cells.push([rr, cc]); } if (cells.length === 4) return cells; }
    }
    return null;
  }
  function full(b) { return b[0].every(function (v) { return v; }); }
  function evalWin(w, p) { var me = 0, op = 0; w.forEach(function (v) { if (v === p) me++; else if (v) op++; }); if (me && op) return 0; if (me === 3) return 50; if (me === 2) return 10; if (op === 3) return -80; if (op === 2) return -10; return 0; }
  function heur(b, p) {
    var sc = 0;
    for (var r = 0; r < R; r++) if (b[r][3] === p) sc += 6;
    for (r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (c + 3 < C) sc += evalWin([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]], p);
      if (r + 3 < R) sc += evalWin([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]], p);
      if (r + 3 < R && c + 3 < C) sc += evalWin([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]], p);
      if (r + 3 < R && c - 3 >= 0) sc += evalWin([b[r][c], b[r + 1][c - 1], b[r + 2][c - 2], b[r + 3][c - 3]], p);
    }
    return sc;
  }
  var ORDER = [3, 2, 4, 1, 5, 0, 6];
  function negamax(b, depth, a, bt, p) {
    var o = 3 - p;
    if (win(b, o)) return -100000 - depth;
    if (full(b)) return 0;
    if (depth === 0) return heur(b, p);
    var best = -1e9;
    for (var i = 0; i < 7; i++) { var c = ORDER[i], r = drop(b, c, p); if (r < 0) continue; var v = -negamax(b, depth - 1, -bt, -a, o); b[r][c] = 0; if (v > best) best = v; if (v > a) a = v; if (a >= bt) break; }
    return best;
  }
  function cpuMove() {
    var b = s.b, best = -1e9, pick = 3, depth = 6;
    ORDER.forEach(function (c) { var r = drop(b, c, 2); if (r < 0) return; var v = -negamax(b, depth - 1, -1e9, 1e9, 1) + K.rand(0, 3); b[r][c] = 0; if (v > best) { best = v; pick = c; } });
    return pick;
  }
  function play(c) {
    if (s.anim || s.done) return;
    var r = drop(s.b, c, s.turn); if (r < 0) return;
    s.b[r][c] = 0; s.anim = { c: c, r: r, y: GY - CS, p: s.turn, v: 0 }; K.sfx("swish", 1.2);
  }
  function land() {
    var a = s.anim; s.b[a.r][a.c] = a.p; s.anim = null; s.moves++; K.sfx("place");
    var w = win(s.b, a.p);
    if (w) { s.done = true; s.line = w; var cpu = K.mode === "cpu"; if (cpu && a.p === 2) { K.sfx("lose"); setTimeout(function () { K.over(0, { msg: "The computer wins" }); }, 1400); } else { K.sfx("win"); setTimeout(function () { K.over(cpu ? 1000 + Math.max(0, 42 - s.moves) * 20 : 0, { win: cpu, final: !cpu, msg: cpu ? "You win!" : (a.p === 1 ? "Red" : "Yellow") + " wins!" }); }, 1400); } return; }
    if (full(s.b)) { s.done = true; setTimeout(function () { K.over(K.mode === "cpu" ? 300 : 0, { final: true, msg: "It's a draw" }); }, 900); return; }
    s.turn = 3 - s.turn;
    if (K.mode === "cpu" && s.turn === 2) s.think = 0.45;
  }
  var game = {
    title: "Four in a Row", size: [W, H], bg: ["#2b4cc4", "#162a75"], accent: "#ffd23d",
    how: "Drop discs to line up four in a row: across, down or diagonal.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () {
      s = { b: [], turn: 1, anim: null, done: false, line: null, moves: 0, think: 0, hover: 3 };
      for (var r = 0; r < R; r++) { s.b.push([]); for (var c = 0; c < C; c++) s.b[r].push(0); }
      if (K.thumb) [[5, 3, 1], [5, 2, 2], [4, 3, 1], [5, 4, 2], [3, 3, 1], [4, 2, 2], [5, 1, 1]].forEach(function (m) { s.b[m[0]][m[1]] = m[2]; });
    },
    update: function (dt) {
      if (s.anim) { var a = s.anim; a.v += 2600 * dt; a.y += a.v * dt; var ty = GY + a.r * CS; if (a.y >= ty) { a.y = ty; land(); } }
      if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpuMove()); }
    },
    draw: function (c) {
      var t = s.turn, label = K.mode === "cpu" ? (t === 1 ? "Your turn" : "Computer thinking…") : (t === 1 ? "Red" : "Yellow") + "'s turn";
      if (!s.done) { K.circle(W / 2 - 110, 50, 14, COL[t]); K.text(label, W / 2 - 86, 50, { size: 24, weight: 800, align: "left" }); }
      if (!s.done && !s.anim && !(K.mode === "cpu" && t === 2)) { var hx = GX + s.hover * CS + CS / 2; c.globalAlpha = 0.6; disc(hx, GY - CS / 2 - 4, t); c.globalAlpha = 1; }
      for (var r = 0; r < R; r++) for (var cc = 0; cc < C; cc++) if (s.b[r][cc]) disc(GX + cc * CS + CS / 2, GY + r * CS + CS / 2, s.b[r][cc]);
      if (s.anim) disc(GX + s.anim.c * CS + CS / 2, s.anim.y + CS / 2, s.anim.p);
      c.save(); c.beginPath(); c.roundRect(GX - 12, GY - 12, C * CS + 24, R * CS + 24, 18);
      for (r = 0; r < R; r++) for (cc = 0; cc < C; cc++) { c.moveTo(GX + cc * CS + CS / 2 + 32, GY + r * CS + CS / 2); c.arc(GX + cc * CS + CS / 2, GY + r * CS + CS / 2, 32, 0, Math.PI * 2, true); }
      c.fillStyle = "#1e5bff"; c.fill(); c.strokeStyle = "#0e2f99"; c.lineWidth = 4; c.stroke(); c.restore();
      if (s.line) { var A = s.line[0], B = s.line[3]; K.line(GX + A[1] * CS + CS / 2, GY + A[0] * CS + CS / 2, GX + B[1] * CS + CS / 2, GY + B[0] * CS + CS / 2, "rgba(255,255,255,.9)", 8); }
    },
    move: function (x) { s.hover = K.clamp(Math.floor((x - GX) / CS), 0, C - 1); },
    down: function (x, y) { if (K.mode === "cpu" && s.turn === 2) return; var c = Math.floor((x - GX) / CS); if (c >= 0 && c < C) { s.hover = c; play(c); } },
    key: function (k, d) {
      if (!d || (K.mode === "cpu" && s.turn === 2)) return;
      if (/^[1-7]$/.test(k)) play(+k - 1); else if (k === "arrowleft") s.hover = Math.max(0, s.hover - 1); else if (k === "arrowright") s.hover = Math.min(C - 1, s.hover + 1); else if (k === " " || k === "arrowdown") play(s.hover);
    },
  };
  function disc(x, y, p) { if (!K.spr("disc", x, y, 68, 68, { tint: COL[p] })) { K.ball(x, y, 32, COL[p]); K.circle(x, y, 22, null, K.shade(COL[p], -0.2), 3); } }
  K.start(game);
})();
