(function () {
  var W = 600, H = 720, s;
  var BASE = { 4: 900, 5: 1800, 6: 3000 };
  function latin(n) {
    var g = []; for (var r = 0; r < n; r++) { g.push([]); for (var c = 0; c < n; c++) g[r].push(((r + c) % n) + 1); }
    var rows = K.shuffle(g), cols = K.shuffle(Array.from({ length: n }, function (_, i) { return i; })), sym = K.shuffle(Array.from({ length: n }, function (_, i) { return i + 1; }));
    return rows.map(function (row) { return cols.map(function (c) { return sym[row[c] - 1]; }); });
  }
  function cages(n, sol) {
    var id = []; for (var r = 0; r < n; r++) id.push(new Array(n).fill(-1));
    var list = [], order = K.shuffle(Array.from({ length: n * n }, function (_, i) { return i; }));
    order.forEach(function (i) {
      var r = Math.floor(i / n), c = i % n; if (id[r][c] >= 0) return;
      var size = K.pick([1, 2, 2, 2, 3, 3, 3]), cells = [[r, c]]; id[r][c] = list.length;
      while (cells.length < size) {
        var opts = []; cells.forEach(function (p) { [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) { var r2 = p[0] + d[0], c2 = p[1] + d[1]; if (r2 >= 0 && c2 >= 0 && r2 < n && c2 < n && id[r2][c2] < 0) opts.push([r2, c2]); }); });
        if (!opts.length) break; var q = K.pick(opts); id[q[0]][q[1]] = list.length; cells.push(q);
      }
      var vals = cells.map(function (p) { return sol[p[0]][p[1]]; }), op, target;
      if (cells.length === 1) { op = ""; target = vals[0]; }
      else if (cells.length === 2) {
        var a = Math.max(vals[0], vals[1]), b = Math.min(vals[0], vals[1]), ops = ["+", "−", "×"]; if (a % b === 0) ops.push("÷", "÷");
        op = K.pick(ops); target = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
      } else { op = Math.random() < 0.5 ? "+" : "×"; target = op === "+" ? vals.reduce(function (x, y) { return x + y; }) : vals.reduce(function (x, y) { return x * y; }); }
      list.push({ cells: cells, op: op, target: target });
    });
    return { id: id, list: list };
  }
  function cageOk(cg) {
    var v = cg.cells.map(function (p) { return s.g[p[0]][p[1]]; });
    if (v.some(function (x) { return !x; })) return null;
    if (!cg.op) return v[0] === cg.target;
    if (cg.op === "+") return v.reduce(function (a, b) { return a + b; }) === cg.target;
    if (cg.op === "×") return v.reduce(function (a, b) { return a * b; }) === cg.target;
    var a = Math.max(v[0], v[1]), b = Math.min(v[0], v[1]);
    return cg.op === "−" ? a - b === cg.target : a / b === cg.target;
  }
  function dup(r, c) { var v = s.g[r][c]; if (!v) return false; for (var k = 0; k < s.n; k++) { if (k !== c && s.g[r][k] === v) return true; if (k !== r && s.g[k][c] === v) return true; } return false; }
  function checkWin() {
    for (var r = 0; r < s.n; r++) for (var c = 0; c < s.n; c++) if (!s.g[r][c] || dup(r, c)) return;
    if (!s.cg.list.every(function (cg) { return cageOk(cg); })) return;
    s.won = true; K.sfx("win"); setTimeout(function () { K.over(Math.max(100, BASE[s.n] - Math.floor(s.time) * 3), { win: true, msg: "Solved!" }); }, 700);
  }
  function geo() { var cs = Math.floor(520 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 90 }; }
  function pad() { var out = [], n = s.n, w = Math.min(80, (W - 40) / (n + 1) - 8); for (var i = 0; i <= n; i++) out.push({ v: i === n ? 0 : i + 1, x: 20 + i * (w + 8) + (W - 40 - (n + 1) * (w + 8) + 8) / 2, y: 640, w: w, h: 56 }); return out; }
  var game = {
    title: "Calc Grid", size: [W, H], bg: "#f4f1ea", accent: "#2d5bd7",
    how: "Each row and column has every number once; each cage hits its target.",
    modes: [{ id: 4, label: "4 × 4" }, { id: 5, label: "5 × 5" }, { id: 6, label: "6 × 6" }],
    init: function (mode) {
      s = { n: Number(mode) || 4, sel: [0, 0], time: 0, won: false };
      var sol = latin(s.n); s.sol = sol; s.cg = cages(s.n, sol); s.g = sol.map(function (row) { return row.map(function () { return 0; }); });
      if (K.thumb) s.g = sol.map(function (row) { return row.map(function (v) { return Math.random() < 0.5 ? v : 0; }); });
    },
    update: function (dt) { if (!s.won) s.time += dt; },
    draw: function (c) {
      var g = geo(), n = s.n;
      for (var r = 0; r < n; r++) for (var cc = 0; cc < n; cc++) {
        var x = g.x + cc * g.cs, y = g.y + r * g.cs, sel = s.sel[0] === r && s.sel[1] === cc;
        var cg = s.cg.list[s.cg.id[r][cc]], ok = cageOk(cg);
        K.rr(x, y, g.cs, g.cs, 0, sel ? "#c9dafc" : ok === false ? "#fde2e4" : ok ? "#e6f7ec" : "#fffdf8");
        if (s.g[r][cc]) K.text(String(s.g[r][cc]), x + g.cs / 2, y + g.cs / 2 + 6, { size: g.cs * 0.45, weight: 700, color: dup(r, cc) ? "#d6283a" : "#1b1f2a", shadow: false });
      }
      c.strokeStyle = "#cfc8b8"; c.lineWidth = 1;
      for (var k = 0; k <= n; k++) { c.beginPath(); c.moveTo(g.x + k * g.cs, g.y); c.lineTo(g.x + k * g.cs, g.y + n * g.cs); c.stroke(); c.beginPath(); c.moveTo(g.x, g.y + k * g.cs); c.lineTo(g.x + n * g.cs, g.y + k * g.cs); c.stroke(); }
      c.strokeStyle = "#1b1f2a"; c.lineWidth = 3.5; c.lineCap = "round";
      for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++) {
        var id = s.cg.id[r2][c2], x2 = g.x + c2 * g.cs, y2 = g.y + r2 * g.cs;
        if (c2 === n - 1 || s.cg.id[r2][c2 + 1] !== id) { c.beginPath(); c.moveTo(x2 + g.cs, y2); c.lineTo(x2 + g.cs, y2 + g.cs); c.stroke(); }
        if (r2 === n - 1 || s.cg.id[r2 + 1][c2] !== id) { c.beginPath(); c.moveTo(x2, y2 + g.cs); c.lineTo(x2 + g.cs, y2 + g.cs); c.stroke(); }
        if (c2 === 0) { c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2, y2 + g.cs); c.stroke(); }
        if (r2 === 0) { c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 + g.cs, y2); c.stroke(); }
      }
      s.cg.list.forEach(function (cg) {
        var first = cg.cells.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; })[0];
        K.text(cg.target + cg.op, g.x + first[1] * g.cs + 6, g.y + first[0] * g.cs + 15, { size: Math.max(13, g.cs * 0.2), weight: 800, align: "left", color: "#2d5bd7", shadow: false });
      });
      pad().forEach(function (b) { K.rr(b.x, b.y, b.w, b.h, 12, "#fff", "#d8d2c4", 2); K.text(b.v ? String(b.v) : "⌫", b.x + b.w / 2, b.y + b.h / 2 + 2, { size: 26, weight: 800, color: "#2d5bd7", shadow: false }); });
      K.text(Math.floor(s.time) + "s", 30, 50, { size: 20, weight: 900, align: "left", color: "#1b1f2a", shadow: false });
      K.text(n + " × " + n, W / 2, 50, { size: 20, weight: 800, color: "#1b1f2a", shadow: false });
    },
    down: function (x, y) {
      if (s.won) return;
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r >= 0 && c >= 0 && r < s.n && c < s.n) { s.sel = [r, c]; K.sfx("click"); return; }
      pad().forEach(function (b) { if (K.hit(b, x, y)) { s.g[s.sel[0]][s.sel[1]] = b.v; K.sfx(b.v ? "place" : "click"); checkWin(); } });
    },
    key: function (k, d) {
      if (!d || s.won) return;
      var n = Number(k); if (n >= 1 && n <= s.n) { s.g[s.sel[0]][s.sel[1]] = n; K.sfx("place"); checkWin(); }
      if (k === "backspace" || k === "0" || k === "delete") s.g[s.sel[0]][s.sel[1]] = 0;
      var mv = { arrowleft: [0, -1], arrowright: [0, 1], arrowup: [-1, 0], arrowdown: [1, 0] }[k];
      if (mv) s.sel = [K.clamp(s.sel[0] + mv[0], 0, s.n - 1), K.clamp(s.sel[1] + mv[1], 0, s.n - 1)];
    },
    keyRepeat: true,
  };
  K.start(game);
})();
