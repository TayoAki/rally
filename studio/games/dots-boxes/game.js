(function () {
  var W = 600, H = 640, N = 5, CS = 96, GX = (W - N * CS) / 2, GY = 110, s;
  var COL = ["", "#ff5a6a", "#3c8cff"];
  // edges: h[r][c] r 0..N, c 0..N-1 ; v[r][c] r 0..N-1, c 0..N
  function sides(r, c) { return (s.h[r][c] ? 1 : 0) + (s.h[r + 1][c] ? 1 : 0) + (s.v[r][c] ? 1 : 0) + (s.v[r][c + 1] ? 1 : 0); }
  function boxesOf(e) { var out = []; if (e.t === "h") { if (e.r > 0) out.push([e.r - 1, e.c]); if (e.r < N) out.push([e.r, e.c]); } else { if (e.c > 0) out.push([e.r, e.c - 1]); if (e.c < N) out.push([e.r, e.c]); } return out; }
  function free() { var out = []; for (var r = 0; r <= N; r++) for (var c = 0; c < N; c++) if (!s.h[r][c]) out.push({ t: "h", r: r, c: c }); for (r = 0; r < N; r++) for (c = 0; c <= N; c++) if (!s.v[r][c]) out.push({ t: "v", r: r, c: c }); return out; }
  function set(e, v) { (e.t === "h" ? s.h : s.v)[e.r][e.c] = v; }
  function play(e) {
    set(e, s.turn); s.last = e; K.sfx("click", 1.2); var got = 0;
    boxesOf(e).forEach(function (b) { if (sides(b[0], b[1]) === 4 && !s.box[b[0]][b[1]]) { s.box[b[0]][b[1]] = s.turn; s.score[s.turn]++; got++; K.burst(GX + b[1] * CS + CS / 2, GY + b[0] * CS + CS / 2, COL[s.turn], 10, 120, 3); } });
    if (got) K.sfx("coin", 1 + s.score[s.turn] * 0.03); else s.turn = 3 - s.turn;
    if (s.score[1] + s.score[2] === N * N) { s.done = true; var cpuMode = K.mode === "cpu", a = s.score[1], b = s.score[2]; K.sfx(a > b || !cpuMode ? "win" : "lose");
      setTimeout(function () { K.over(cpuMode ? (a > b ? 400 + a * 30 : a * 10) : 0, { win: cpuMode && a > b, final: true, msg: a === b ? "Draw" : (a > b ? (cpuMode ? "You win " : "Red wins ") : (cpuMode ? "Computer wins " : "Blue wins ")) + Math.max(a, b) + "–" + Math.min(a, b) }); }, 1000); return; }
    if (K.mode === "cpu" && s.turn === 2) s.think = 0.45;
  }
  function chainSize(e) {
    // Boxes given away if this edge is played: simulate greedy taking by the opponent.
    var saveH = s.h.map(function (r) { return r.slice(); }), saveV = s.v.map(function (r) { return r.slice(); }), n = 0;
    set(e, 9); var changed = true;
    while (changed) { changed = false; var fr = free(); for (var i = 0; i < fr.length; i++) { var f = fr[i]; if (boxesOf(f).some(function (b) { return sides(b[0], b[1]) === 3; })) { set(f, 9); n += boxesOf(f).filter(function (b) { return sides(b[0], b[1]) === 4; }).length; changed = true; break; } } }
    s.h = saveH; s.v = saveV; return n;
  }
  function cpu() {
    var fr = free();
    var take = fr.find(function (e) { return boxesOf(e).some(function (b) { return sides(b[0], b[1]) === 3; }); }); if (take) return take;
    var safe = fr.filter(function (e) { return boxesOf(e).every(function (b) { return sides(b[0], b[1]) < 2; }); }); if (safe.length) return K.pick(safe);
    var best = null, bn = 1e9; fr.forEach(function (e) { var n = chainSize(e) + Math.random() * 0.5; if (n < bn) { bn = n; best = e; } }); return best;
  }
  function nearest(x, y) {
    var best = null, bd = 26;
    function seg(x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1, t = K.clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy), 0.08, 0.92); return K.dist(x, y, x1 + dx * t, y1 + dy * t); }
    for (var r = 0; r <= N; r++) for (var c = 0; c < N; c++) { var d = seg(GX + c * CS, GY + r * CS, GX + (c + 1) * CS, GY + r * CS); if (d < bd) { bd = d; best = { t: "h", r: r, c: c }; } }
    for (r = 0; r < N; r++) for (c = 0; c <= N; c++) { d = seg(GX + c * CS, GY + r * CS, GX + c * CS, GY + (r + 1) * CS); if (d < bd) { bd = d; best = { t: "v", r: r, c: c }; } }
    return best;
  }
  var game = {
    title: "Dots & Boxes", size: [W, H], bg: ["#fdfaf2", "#efe8d8"], accent: "#ff5a6a",
    how: "Take turns drawing lines. Close a box to claim it and go again.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () {
      s = { h: [], v: [], box: [], turn: 1, score: [0, 0, 0], done: false, think: 0, hover: null, last: null };
      for (var r = 0; r <= N; r++) { s.h.push(new Array(N).fill(0)); if (r < N) { s.v.push(new Array(N + 1).fill(0)); s.box.push(new Array(N).fill(0)); } }
      if (K.thumb) { s.h[0][0] = s.h[1][0] = s.v[0][0] = s.v[0][1] = 1; s.box[0][0] = 1; s.h[2][2] = s.v[3][3] = 2; s.h[4][1] = 1; }
    },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpu()); } },
    draw: function (c) {
      K.text(K.mode === "cpu" ? "You" : "Red", 60, 40, { size: 18, color: COL[1], weight: 900, shadow: false }); K.text(String(s.score[1]), 60, 70, { size: 30, weight: 900, color: COL[1], shadow: false });
      K.text(K.mode === "cpu" ? "CPU" : "Blue", W - 60, 40, { size: 18, color: COL[2], weight: 900, shadow: false }); K.text(String(s.score[2]), W - 60, 70, { size: 30, weight: 900, color: COL[2], shadow: false });
      if (!s.done) { K.circle(W / 2 - 70, 54, 10, COL[s.turn]); K.text(K.mode === "cpu" && s.turn === 2 ? "Computer…" : "Your turn", W / 2 - 52, 54, { size: 20, weight: 800, align: "left", color: "#333", shadow: false }); }
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) if (s.box[r][cc]) { K.rr(GX + cc * CS + 6, GY + r * CS + 6, CS - 12, CS - 12, 8, K.shade(COL[s.box[r][cc]], 0.55)); K.text(s.box[r][cc] === 1 ? (K.mode === "cpu" ? "Y" : "R") : (K.mode === "cpu" ? "C" : "B"), GX + cc * CS + CS / 2, GY + r * CS + CS / 2, { size: 32, weight: 900, color: COL[s.box[r][cc]], shadow: false }); }
      function edge(e, col, w) { if (e.t === "h") K.line(GX + e.c * CS, GY + e.r * CS, GX + (e.c + 1) * CS, GY + e.r * CS, col, w); else K.line(GX + e.c * CS, GY + e.r * CS, GX + e.c * CS, GY + (e.r + 1) * CS, col, w); }
      c.lineCap = "round";
      for (r = 0; r <= N; r++) for (cc = 0; cc < N; cc++) edge({ t: "h", r: r, c: cc }, s.h[r][cc] ? COL[s.h[r][cc]] : "rgba(0,0,0,.06)", s.h[r][cc] ? 7 : 4);
      for (r = 0; r < N; r++) for (cc = 0; cc <= N; cc++) edge({ t: "v", r: r, c: cc }, s.v[r][cc] ? COL[s.v[r][cc]] : "rgba(0,0,0,.06)", s.v[r][cc] ? 7 : 4);
      if (s.hover && !s.done && !(s.hover.t === "h" ? s.h : s.v)[s.hover.r][s.hover.c]) edge(s.hover, K.shade(COL[s.turn], 0.4), 7);
      if (s.last) { var L = s.last; edge(L, "#ffd23d", 3); }
      for (r = 0; r <= N; r++) for (cc = 0; cc <= N; cc++) K.circle(GX + cc * CS, GY + r * CS, 7, "#2a2a33");
    },
    move: function (x, y) { s.hover = nearest(x, y); },
    down: function (x, y) { if (s.done || (K.mode === "cpu" && s.turn === 2)) return; var e = nearest(x, y); if (e && !(e.t === "h" ? s.h : s.v)[e.r][e.c]) play(e); },
  };
  K.start(game);
})();
