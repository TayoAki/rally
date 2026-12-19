(function () {
  var W = 720, H = 540, N = 9, R = 27, SQ = Math.sqrt(3), OX = (W - (N + (N - 1) / 2) * SQ * R) / 2 + SQ * R / 2, OY = 120, s;
  var COL = ["", "#ff5a4e", "#3c8cff"];
  var NB = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
  function pos(r, c) { return [OX + (c + r * 0.5) * SQ * R, OY + r * 1.5 * R]; }
  function connected(b, p) {
    // p=1 links top to bottom, p=2 links left to right
    var seen = new Uint8Array(N * N), stack = [];
    for (var i = 0; i < N; i++) { var k = p === 1 ? i : i * N; if (b[k] === p) { stack.push(k); seen[k] = 1; } }
    while (stack.length) {
      var q = stack.pop(), r = (q / N) | 0, c = q % N;
      if ((p === 1 && r === N - 1) || (p === 2 && c === N - 1)) return true;
      for (var j = 0; j < 6; j++) { var rr = r + NB[j][0], cc = c + NB[j][1]; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; var t = rr * N + cc; if (!seen[t] && b[t] === p) { seen[t] = 1; stack.push(t); } }
    }
    return false;
  }
  function path(b, p) {
    var prev = {}, stack = [];
    for (var i = 0; i < N; i++) { var k = p === 1 ? i : i * N; if (b[k] === p) { stack.push(k); prev[k] = -1; } }
    while (stack.length) {
      var q = stack.shift(), r = (q / N) | 0, c = q % N;
      if ((p === 1 && r === N - 1) || (p === 2 && c === N - 1)) { var out = []; while (q !== -1) { out.push(q); q = prev[q]; } return out; }
      for (var j = 0; j < 6; j++) { var rr = r + NB[j][0], cc = c + NB[j][1]; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; var t = rr * N + cc; if (prev[t] === undefined && b[t] === p) { prev[t] = q; stack.push(t); } }
    }
    return [];
  }
  function cpu() {
    var empty = []; for (var i = 0; i < N * N; i++) if (!s.b[i]) empty.push(i);
    if (s.moves === 1 && !s.b[40]) return 40;
    var wins = {}, plays = {}, total = Math.min(4000, 400 + empty.length * 30), buf = new Uint8Array(N * N);
    empty.forEach(function (e) { wins[e] = 0; plays[e] = 0; });
    for (var n = 0; n < total; n++) {
      buf.set(s.b); var order = K.shuffle(empty.slice());
      for (var k = 0; k < order.length; k++) buf[order[k]] = k % 2 === 0 ? 2 : 1;
      var w2 = connected(buf, 2);
      for (k = 0; k < order.length; k += 2) { plays[order[k]]++; if (w2) wins[order[k]]++; }
    }
    var best = empty[0], bv = -1; empty.forEach(function (e) { var v = wins[e] / Math.max(1, plays[e]); if (v > bv) { bv = v; best = e; } });
    return best;
  }
  function play(i) {
    s.b[i] = s.turn; s.last = i; s.moves++; K.sfx("place", s.turn === 1 ? 1 : 1.2);
    if (connected(s.b, s.turn)) { s.done = true; s.win = path(s.b, s.turn); var cpuMode = K.mode === "cpu", me = s.turn === 1; K.sfx(me || !cpuMode ? "win" : "lose");
      setTimeout(function () { K.over(cpuMode ? (me ? 900 + Math.max(0, 60 - s.moves) * 10 : 0) : 0, { win: cpuMode && me, final: true, msg: cpuMode ? (me ? "Linked — you win!" : "The computer linked its sides") : (me ? "Red" : "Blue") + " wins!" }); }, 1300); return; }
    s.turn = 3 - s.turn; if (K.mode === "cpu" && s.turn === 2) s.think = 0.3;
  }
  function hex(x, y, r, fill, stroke, lw) { var pts = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } K.poly(pts, fill, stroke, lw); }
  var game = {
    title: "Hex Link", size: [W, H], bg: ["#f4efe6", "#e4dccd"], accent: "#ff5a4e",
    how: "Red links top to bottom, blue links left to right. Someone always wins.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () { s = { b: new Uint8Array(N * N), turn: 1, done: false, think: 0, last: -1, moves: 0, win: null, hover: -1 }; if (K.thumb) [[40, 1], [31, 2], [49, 1], [41, 2], [22, 1], [39, 2]].forEach(function (m) { s.b[m[0]] = m[1]; }); },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpu()); } },
    draw: function (c) {
      var tl = pos(0, 0), tr = pos(0, N - 1), bl = pos(N - 1, 0), br = pos(N - 1, N - 1), e = R * 1.3;
      c.lineCap = "round";
      K.line(tl[0] - 10, tl[1] - e, tr[0] + 10, tr[1] - e, COL[1], 10); K.line(bl[0] - 10, bl[1] + e, br[0] + 10, br[1] + e, COL[1], 10);
      K.line(tl[0] - e, tl[1] - 6, bl[0] - e, bl[1] + 6, COL[2], 10); K.line(tr[0] + e, tr[1] - 6, br[0] + e, br[1] + 6, COL[2], 10);
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        var i = r * N + cc, p = pos(r, cc), v = s.b[i];
        hex(p[0], p[1], R - 1, v ? COL[v] : i === s.hover && !s.done ? K.shade(COL[s.turn], 0.7) : "#fbf8f2", "#b8ad98", 2);
        if (s.win && s.win.indexOf(i) >= 0) K.circle(p[0], p[1], 7, "#fff");
        if (i === s.last) K.circle(p[0], p[1], 5, "#ffd23d");
      }
      if (!s.done) K.text(K.mode === "cpu" ? (s.turn === 1 ? "Your move — link red top to bottom" : "Computer thinking…") : (s.turn === 1 ? "Red: top ↔ bottom" : "Blue: left ↔ right"), W / 2, 40, { size: 20, weight: 800, color: COL[s.turn], shadow: false });
    },
    move: function (x, y) { s.hover = pick(x, y); },
    down: function (x, y) { if (s.done || (K.mode === "cpu" && s.turn === 2)) return; var i = pick(x, y); if (i >= 0 && !s.b[i]) play(i); },
  };
  function pick(x, y) { var best = -1, bd = R; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var p = pos(r, c), d = K.dist(x, y, p[0], p[1]); if (d < bd) { bd = d; best = r * N + c; } } return best; }
  K.start(game);
})();
