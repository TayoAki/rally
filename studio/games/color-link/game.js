(function () {
  var W = 600, H = 720, LEVELS = 10, s, drawing = null;
  var COL = ["#ff4d5e", "#3c8cff", "#3fd46a", "#ffd23d", "#ff9f45", "#b47cff", "#3ccfe0", "#ff6fb5", "#a0522d", "#e6e6e6"];
  function hamPath(n) {
    var p = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) p.push([r, r % 2 ? n - 1 - c : c]);
    for (var it = 0; it < n * n * 30; it++) {
      if (Math.random() < 0.5) p.reverse();
      var end = p[p.length - 1], opts = [];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var r2 = end[0] + d[0], c2 = end[1] + d[1]; if (r2 >= 0 && c2 >= 0 && r2 < n && c2 < n) opts.push([r2, c2]); });
      var nb = K.pick(opts), idx = p.findIndex(function (q) { return q[0] === nb[0] && q[1] === nb[1]; });
      if (idx === p.length - 2) continue;
      var tail = p.splice(idx + 1); tail.reverse(); p = p.concat(tail);
    }
    return p;
  }
  function make(level) {
    var n = level < 2 ? 5 : level < 5 ? 6 : level < 8 ? 7 : 8, path = hamPath(n), colors = Math.min(COL.length, Math.round(n * 0.85) + (level % 2)), cuts = [];
    var minLen = 3, remaining = path.length, segs = [], i = 0;
    for (var k = 0; k < colors; k++) {
      var left = colors - k, avg = remaining / left, len = k === colors - 1 ? remaining : Math.max(minLen, Math.min(remaining - minLen * (left - 1), Math.round(avg * K.rand(0.6, 1.4))));
      segs.push(path.slice(i, i + len)); i += len; remaining -= len;
    }
    void cuts;
    return { n: n, pairs: segs.map(function (sg) { return [sg[0], sg[sg.length - 1]]; }) };
  }
  function level() {
    var p = make(s.level); s.n = p.n; s.pairs = p.pairs; s.paths = p.pairs.map(function () { return []; }); s.moves = 0;
    s.dot = {}; p.pairs.forEach(function (pr, ci) { pr.forEach(function (q) { s.dot[q[0] + "," + q[1]] = ci; }); });
  }
  function geo() { var cs = Math.floor(540 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 130 }; }
  function owner(r, c) { for (var i = 0; i < s.paths.length; i++) if (s.paths[i].some(function (q) { return q[0] === r && q[1] === c; })) return i; return -1; }
  function complete(ci) { var p = s.paths[ci], pr = s.pairs[ci]; if (p.length < 2) return false; var a = p[0], b = p[p.length - 1]; var isEnd = function (q) { return pr.some(function (e) { return e[0] === q[0] && e[1] === q[1]; }); }; return isEnd(a) && isEnd(b) && (a[0] !== b[0] || a[1] !== b[1]); }
  function checkWin() {
    if (!s.pairs.every(function (_, i) { return complete(i); })) return;
    var filled = 0; for (var r = 0; r < s.n; r++) for (var c = 0; c < s.n; c++) if (owner(r, c) >= 0) filled++;
    if (filled < s.n * s.n) { K.pop("Fill every square!", W / 2, 100, "#ffd166", 22); return; }
    var pts = 100 + s.n * 20 + Math.max(0, 50 - s.moves * 2); s.score += pts; s.level++; K.sfx("win"); K.pop("+" + pts, W / 2, 100, "#5ee38b", 30);
    if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "All " + LEVELS + " puzzles solved!" });
    setTimeout(level, 500);
  }
  var SKIP = { x: W / 2 - 80, y: H - 54, w: 160, h: 40 };
  var game = {
    title: "Color Link", size: [W, H], bg: ["#161a2e", "#0a0c17"], accent: "#3c8cff",
    how: "Drag from a dot to connect it to its partner. Fill the whole board.",
    init: function () { s = { level: 0, score: 0 }; level(); if (K.thumb) s.pairs.forEach(function (pr, i) { if (i % 2) s.paths[i] = []; }); },
    update: function () {},
    draw: function (c) {
      var g = geo();
      for (var r = 0; r < s.n; r++) for (var cc = 0; cc < s.n; cc++) {
        var o = owner(r, cc), x = g.x + cc * g.cs, y = g.y + r * g.cs;
        K.rr(x + 1, y + 1, g.cs - 2, g.cs - 2, 6, o >= 0 ? K.shade(COL[o], -0.65) : "#1c2136");
      }
      c.lineCap = "round"; c.lineJoin = "round";
      s.paths.forEach(function (p, ci) {
        if (p.length < 2) return;
        c.beginPath(); p.forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](g.x + q[1] * g.cs + g.cs / 2, g.y + q[0] * g.cs + g.cs / 2); });
        c.strokeStyle = COL[ci]; c.lineWidth = g.cs * 0.34; c.stroke();
      });
      s.pairs.forEach(function (pr, ci) { pr.forEach(function (q) { var x = g.x + q[1] * g.cs + g.cs / 2, y = g.y + q[0] * g.cs + g.cs / 2; K.circle(x, y, g.cs * 0.36, COL[ci]); if (complete(ci)) K.circle(x, y, g.cs * 0.14, "rgba(255,255,255,.6)"); }); });
      var done = s.pairs.filter(function (_, i) { return complete(i); }).length;
      K.text("Puzzle " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 24, weight: 900, align: "right", color: "#ffd166" });
      K.text(done + "/" + s.pairs.length + " linked", W / 2, 96, { size: 16, color: "rgba(255,255,255,.7)" });
      K.button("New puzzle", SKIP.x, SKIP.y, SKIP.w, SKIP.h, { fill: "rgba(255,255,255,.12)", size: 15 });
    },
    down: function (x, y) {
      if (K.hit(SKIP, x, y)) { K.sfx("click"); level(); return; }
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r < 0 || c < 0 || r >= s.n || c >= s.n) return;
      var key = r + "," + c;
      if (s.dot[key] != null) { var ci = s.dot[key]; s.paths[ci] = [[r, c]]; drawing = ci; s.moves++; K.sfx("click"); return; }
      var o = owner(r, c);
      if (o >= 0) { var p = s.paths[o], idx = p.findIndex(function (q) { return q[0] === r && q[1] === c; }); s.paths[o] = p.slice(0, idx + 1); drawing = o; }
    },
    move: function (x, y, d) {
      if (!d || drawing == null) return;
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r < 0 || c < 0 || r >= s.n || c >= s.n) return;
      var p = s.paths[drawing], last = p[p.length - 1];
      if (last[0] === r && last[1] === c) return;
      if (Math.abs(last[0] - r) + Math.abs(last[1] - c) !== 1) return;
      var back = p.findIndex(function (q) { return q[0] === r && q[1] === c; });
      if (back >= 0) { s.paths[drawing] = p.slice(0, back + 1); return; }
      if (complete(drawing)) return;
      var dk = s.dot[r + "," + c];
      if (dk != null && dk !== drawing) return;
      var o = owner(r, c);
      if (o >= 0 && o !== drawing) { var op = s.paths[o], oi = op.findIndex(function (q) { return q[0] === r && q[1] === c; }); s.paths[o] = op.slice(0, oi); }
      p.push([r, c]); K.sfx("tick", 1 + p.length * 0.02);
      if (dk === drawing && p.length > 1) { K.sfx("place"); checkWin(); }
    },
    up: function () { drawing = null; },
  };
  K.start(game);
})();
