(function () {
  var W = 540, H = 720, N = 12, CS = 42, GX = (W - N * CS) / 2, GY = 80, s, drag = null;
  var DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  var HUES = [0, 30, 55, 120, 170, 200, 230, 270, 300, 330];
  function build() {
    var themes = Object.keys(WORDS.themes), theme = K.pick(themes), pool = K.shuffle(WORDS.themes[theme].filter(function (w) { return w.length >= 3 && w.length <= 10; }));
    var g = [], placed = [];
    for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(null); }
    pool.forEach(function (w) {
      if (placed.length >= 10) return;
      for (var t = 0; t < 120; t++) {
        var d = DIRS[K.ri(0, DIRS.length - 1)], r0 = K.ri(0, N - 1), c0 = K.ri(0, N - 1), ok = true;
        for (var i = 0; i < w.length; i++) { var rr = r0 + d[1] * i, cc = c0 + d[0] * i; if (rr < 0 || cc < 0 || rr >= N || cc >= N || (g[rr][cc] && g[rr][cc] !== w[i])) { ok = false; break; } }
        if (!ok) continue;
        for (var j = 0; j < w.length; j++) g[r0 + d[1] * j][c0 + d[0] * j] = w[j];
        placed.push({ w: w, r: r0, c: c0, d: d, found: false }); return;
      }
    });
    var abc = "eeeaaiioonrtlsudgbcmphfwyvk";
    for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) if (!g[r2][c2]) g[r2][c2] = abc[K.ri(0, abc.length - 1)];
    return { g: g, words: placed, theme: theme };
  }
  function cellAt(x, y) { var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); return r >= 0 && c >= 0 && r < N && c < N ? [r, c] : null; }
  function line(a, b) {
    var dr = b[0] - a[0], dc = b[1] - a[1], n = Math.max(Math.abs(dr), Math.abs(dc));
    if (n === 0) return [a];
    if (dr && dc && Math.abs(dr) !== Math.abs(dc)) { if (Math.abs(dr) > Math.abs(dc)) dc = 0; else dr = 0; n = Math.max(Math.abs(dr), Math.abs(dc)); }
    var out = []; for (var i = 0; i <= n; i++) out.push([a[0] + Math.sign(dr) * i, a[1] + Math.sign(dc) * i]); return out;
  }
  var GIVE = { x: W / 2 - 80, y: H - 50, w: 160, h: 38 };
  var game = {
    title: "Word Search", size: [W, H], bg: "#f4f1ea", accent: "#2d5bd7",
    how: "Drag across a word: across, down, diagonal, forwards or backwards.",
    init: function () { var b = build(); s = { g: b.g, words: b.words, theme: b.theme, time: 0, found: [] }; if (K.thumb) s.words.slice(0, 3).forEach(function (w) { w.found = true; s.found.push(w); }); },
    update: function (dt) { s.time += dt; },
    draw: function (c) {
      K.rr(GX - 8, GY - 8, N * CS + 16, N * CS + 16, 14, "#fffdf8", "#d8d2c4", 2);
      c.lineCap = "round";
      s.found.forEach(function (w, i) {
        var a = [w.r, w.c], b = [w.r + w.d[1] * (w.w.length - 1), w.c + w.d[0] * (w.w.length - 1)];
        c.strokeStyle = K.hsl(HUES[i % HUES.length], 80, 70, 0.55); c.lineWidth = CS * 0.78; c.beginPath(); c.moveTo(GX + a[1] * CS + CS / 2, GY + a[0] * CS + CS / 2); c.lineTo(GX + b[1] * CS + CS / 2, GY + b[0] * CS + CS / 2); c.stroke();
      });
      if (drag && drag.b) { var L = line(drag.a, drag.b), A = L[0], B = L[L.length - 1]; c.strokeStyle = "rgba(45,91,215,.35)"; c.lineWidth = CS * 0.78; c.beginPath(); c.moveTo(GX + A[1] * CS + CS / 2, GY + A[0] * CS + CS / 2); c.lineTo(GX + B[1] * CS + CS / 2, GY + B[0] * CS + CS / 2); c.stroke(); }
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) K.text(s.g[r][cc].toUpperCase(), GX + cc * CS + CS / 2, GY + r * CS + CS / 2 + 1, { size: 22, weight: 800, color: "#1b1f2a", shadow: false });
      K.text(s.theme, 24, 40, { size: 22, weight: 900, align: "left", color: "#1b1f2a", shadow: false });
      K.text(s.found.length + "/" + s.words.length + "  ·  " + Math.floor(s.time) + "s", W - 60, 40, { size: 16, align: "right", color: "#6b7280", shadow: false });
      var wy = GY + N * CS + 24;
      s.words.forEach(function (w, i) {
        var x = 30 + (i % 3) * 165, y = wy + Math.floor(i / 3) * 28;
        K.text(w.w.toUpperCase(), x, y, { size: 16, weight: 800, align: "left", color: w.found ? "#a8a29a" : "#1b1f2a", shadow: false });
        if (w.found) K.line(x, y, x + w.w.length * 12, y, "#a8a29a", 2);
      });
      K.button("Finish", GIVE.x, GIVE.y, GIVE.w, GIVE.h, { size: 16, fill: "#d8d2c4", color: "#1b1f2a" });
    },
    down: function (x, y) { if (K.hit(GIVE, x, y)) return K.over(s.found.length * 50, { msg: s.found.length + " words found" }); var cl = cellAt(x, y); if (cl) drag = { a: cl, b: cl }; },
    move: function (x, y, d) { if (d && drag) { var cl = cellAt(x, y); if (cl) drag.b = cl; } },
    up: function () {
      if (!drag) return; var L = line(drag.a, drag.b), word = L.map(function (p) { return s.g[p[0]][p[1]]; }).join(""); drag = null;
      var hit = s.words.find(function (w) { return !w.found && (w.w === word || w.w === word.split("").reverse().join("")) && L.length === w.w.length; });
      if (!hit) { if (L.length > 1) K.sfx("tick"); return; }
      var A = L[0], B = L[L.length - 1], wa = [hit.r, hit.c], wb = [hit.r + hit.d[1] * (hit.w.length - 1), hit.c + hit.d[0] * (hit.w.length - 1)];
      var same = (A[0] === wa[0] && A[1] === wa[1] && B[0] === wb[0] && B[1] === wb[1]) || (A[0] === wb[0] && A[1] === wb[1] && B[0] === wa[0] && B[1] === wa[1]);
      if (!same) return;
      hit.found = true; s.found.push(hit); K.sfx("coin", 1 + s.found.length * 0.04);
      if (s.found.length === s.words.length) { K.sfx("win"); setTimeout(function () { K.over(s.words.length * 50 + Math.max(0, 600 - Math.floor(s.time) * 3), { win: true, msg: "All words found!" }); }, 500); }
    },
  };
  K.start(game);
})();
