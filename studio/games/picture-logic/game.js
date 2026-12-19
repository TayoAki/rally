(function () {
  var W = 600, H = 720, s, drag = null;
  var SIZES = { small: [5, 800], medium: [10, 2200], large: [15, 4200] };
  function runs(arr) { var out = [], n = 0; arr.forEach(function (v) { if (v) n++; else if (n) { out.push(n); n = 0; } }); if (n) out.push(n); return out.length ? out : [0]; }
  function picture(n) {
    var g = [];
    for (var r = 0; r < n; r++) { g.push([]); for (var c = 0; c < n; c++) g[r].push(Math.random() < 0.55 ? 1 : 0); }
    for (var it = 0; it < 2; it++) {
      var ng = g.map(function (row) { return row.slice(); });
      for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++) {
        var cnt = 0; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var rr = r2 + dr, cc = c2 + dc; if (rr >= 0 && cc >= 0 && rr < n && cc < n && g[rr][cc]) cnt++; }
        ng[r2][c2] = cnt >= 5 ? 1 : cnt <= 3 ? 0 : g[r2][c2];
      }
      g = ng;
    }
    var fill = g.flat().filter(Boolean).length;
    if (fill < n * n * 0.3 || fill > n * n * 0.75) return picture(n);
    return g;
  }
  function geo() {
    var n = s.n, clue = n <= 5 ? 110 : n <= 10 ? 130 : 150, cs = Math.floor(Math.min((W - 30 - clue) / n, (H - 150 - clue) / n));
    return { cs: cs, x: W - 15 - cs * n, y: 70 + clue, clue: clue };
  }
  function solved() {
    for (var r = 0; r < s.n; r++) if (runs(s.g[r].map(function (v) { return v === 1; })).join() !== s.rowC[r].join()) return false;
    for (var c = 0; c < s.n; c++) if (runs(s.g.map(function (row) { return row[c] === 1; })).join() !== s.colC[c].join()) return false;
    return true;
  }
  function apply(r, c) {
    if (r < 0 || c < 0 || r >= s.n || c >= s.n) return;
    var key = r + "," + c; if (drag.done[key]) return; drag.done[key] = 1;
    if (s.g[r][c] === drag.val) return;
    s.g[r][c] = drag.val; K.sfx(drag.val === 1 ? "place" : "tick", 1.2);
    if (solved()) { s.won = true; K.sfx("win"); K.burst(W / 2, H / 2, "#ffd166", 40, 300, 4); setTimeout(function () { K.over(Math.max(100, SIZES[s.mode][1] - Math.floor(s.time) * 3), { win: true, msg: "Picture complete!" }); }, 900); }
  }
  var game = {
    title: "Picture Logic", size: [W, H], bg: "#f4f1ea", accent: "#2d5bd7",
    how: "Tap to fill; tap again to mark empty. Drag to paint.",
    modes: [{ id: "small", label: "5 × 5" }, { id: "medium", label: "10 × 10" }, { id: "large", label: "15 × 15" }],
    init: function (mode) {
      s = { mode: mode || "small", time: 0, won: false };
      s.n = SIZES[s.mode][0]; s.sol = picture(s.n);
      s.g = s.sol.map(function (row) { return row.map(function () { return 0; }); });
      s.rowC = s.sol.map(function (row) { return runs(row); });
      s.colC = s.sol[0].map(function (_, c) { return runs(s.sol.map(function (row) { return row[c]; })); });
      if (K.thumb) s.g = s.sol.map(function (row) { return row.map(function (v) { return v && Math.random() < 0.7 ? 1 : 0; }); });
    },
    update: function (dt) { if (!s.won) s.time += dt; },
    draw: function (c) {
      var g = geo(), n = s.n, cs = g.cs;
      for (var r = 0; r < n; r++) {
        var rowDone = runs(s.g[r].map(function (v) { return v === 1; })).join() === s.rowC[r].join();
        K.rr(15, g.y + r * cs + 2, g.x - 20, cs - 4, 6, r % 2 ? "rgba(0,0,0,.04)" : "rgba(0,0,0,.07)");
        K.text(s.rowC[r].join("  "), g.x - 10, g.y + r * cs + cs / 2 + 1, { size: Math.min(20, cs * 0.5), weight: 800, align: "right", color: rowDone ? "#a8a29a" : "#1b1f2a", shadow: false });
      }
      for (var cc = 0; cc < n; cc++) {
        var colDone = runs(s.g.map(function (row) { return row[cc] === 1; })).join() === s.colC[cc].join();
        K.rr(g.x + cc * cs + 2, 70, cs - 4, g.clue - 6, 6, cc % 2 ? "rgba(0,0,0,.04)" : "rgba(0,0,0,.07)");
        s.colC[cc].slice().reverse().forEach(function (v, k) { K.text(String(v), g.x + cc * cs + cs / 2, g.y - 14 - k * Math.min(20, cs * 0.5), { size: Math.min(18, cs * 0.48), weight: 800, color: colDone ? "#a8a29a" : "#1b1f2a", shadow: false }); });
      }
      for (var i = 0; i < n * n; i++) {
        var rr = Math.floor(i / n), c2 = i % n, x = g.x + c2 * cs, y = g.y + rr * cs, v = s.g[rr][c2];
        K.rr(x + 1, y + 1, cs - 2, cs - 2, 3, v === 1 ? (s.won ? K.hsl((rr * 20 + c2 * 14) % 360, 70, 55) : "#2d5bd7") : "#fffdf8");
        if (v === 2) { K.line(x + cs * 0.3, y + cs * 0.3, x + cs * 0.7, y + cs * 0.7, "#b8b2a4", 2); K.line(x + cs * 0.7, y + cs * 0.3, x + cs * 0.3, y + cs * 0.7, "#b8b2a4", 2); }
      }
      c.strokeStyle = "#1b1f2a"; c.lineWidth = 2;
      for (var k5 = 0; k5 <= n; k5 += 5) { c.beginPath(); c.moveTo(g.x + k5 * cs, g.y); c.lineTo(g.x + k5 * cs, g.y + n * cs); c.stroke(); c.beginPath(); c.moveTo(g.x, g.y + k5 * cs); c.lineTo(g.x + n * cs, g.y + k5 * cs); c.stroke(); }
      K.text(Math.floor(s.time) + "s", 20, 36, { size: 22, weight: 900, align: "left", color: "#1b1f2a", shadow: false });
      K.text(n + " × " + n, W / 2, 36, { size: 20, weight: 800, color: "#1b1f2a", shadow: false });
    },
    down: function (x, y) {
      if (s.won) return;
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r < 0 || c < 0 || r >= s.n || c >= s.n) return;
      var cur = s.g[r][c];
      drag = { val: cur === 0 ? 1 : cur === 1 ? 2 : 0, done: {} };
      apply(r, c);
    },
    move: function (x, y, d) { if (!d || !drag || s.won) return; var g = geo(); apply(Math.floor((y - g.y) / g.cs), Math.floor((x - g.x) / g.cs)); },
    up: function () { drag = null; },
  };
  K.start(game);
})();
