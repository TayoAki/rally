(function () {
  var W = 600, H = 720, LEVELS = 8, s;
  var D = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]]; // dr, dc, bit, opposite
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
  function level() {
    var n = Math.min(4 + Math.floor(s.level / 2), 8); s.n = n;
    var m = new Array(n * n).fill(0), seen = new Array(n * n).fill(false), src = Math.floor(n / 2) * n + Math.floor(n / 2), stack = [src]; seen[src] = true;
    while (stack.length) {
      var cur = stack[stack.length - 1], r = Math.floor(cur / n), c = cur % n, opts = D.filter(function (d) { var r2 = r + d[0], c2 = c + d[1]; return r2 >= 0 && c2 >= 0 && r2 < n && c2 < n && !seen[r2 * n + c2]; });
      if (!opts.length || (stack.length > 2 && Math.random() < 0.1)) { stack.pop(); continue; }
      var d = K.pick(opts), nx = (r + d[0]) * n + c + d[1]; m[cur] |= d[2]; m[nx] |= d[3]; seen[nx] = true; stack.push(nx);
    }
    s.src = src; s.sol = m.slice(); s.m = m.map(function (v) { var k = K.ri(0, 3); for (var i = 0; i < k; i++) v = rot(v); return v; });
    s.ang = s.m.map(function () { return 0; }); s.taps = 0; flow();
    if (s.wet.every(Boolean)) level();
  }
  function flow() {
    var n = s.n; s.wet = new Array(n * n).fill(false); var q = [s.src]; s.wet[s.src] = true;
    while (q.length) { var cur = q.pop(), r = Math.floor(cur / n), c = cur % n; D.forEach(function (d) { var r2 = r + d[0], c2 = c + d[1], k = r2 * n + c2; if (r2 >= 0 && c2 >= 0 && r2 < n && c2 < n && !s.wet[k] && (s.m[cur] & d[2]) && (s.m[k] & d[3])) { s.wet[k] = true; q.push(k); } }); }
  }
  function geo() { var cs = Math.floor(540 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 140 }; }
  var game = {
    title: "Pipe Twist", size: [W, H], bg: ["#253447", "#121a24"], accent: "#3ccfe0",
    how: "Tap a pipe to rotate it. Get water to every pipe.",
    init: function () { s = { level: 0, score: 0, done: 0 }; level(); },
    update: function (dt) {
      s.ang = s.ang.map(function (a) { return a * Math.pow(0.0001, dt); });
      if (s.done) { s.done -= dt; if (s.done <= 0) { s.done = 0; s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "All pipes flowing!" }); level(); } }
    },
    draw: function (c) {
      var g = geo(), n = s.n;
      for (var i = 0; i < n * n; i++) {
        var x = g.x + (i % n) * g.cs, y = g.y + Math.floor(i / n) * g.cs, cx = x + g.cs / 2, cy = y + g.cs / 2, wet = s.wet[i];
        K.rr(x + 2, y + 2, g.cs - 4, g.cs - 4, 8, "#1b2636");
        c.save(); c.translate(cx, cy); c.rotate(-s.ang[i]);
        var col = wet ? "#3ccfe0" : "#8a92a6", w = g.cs * 0.26;
        [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (v, k) { if (s.m[i] & (1 << k)) { K.line(0, 0, v[0] * g.cs * 0.5, v[1] * g.cs * 0.5, wet ? "#1a6f80" : "#4a5263", w + 6); K.line(0, 0, v[0] * g.cs * 0.5, v[1] * g.cs * 0.5, col, w); } });
        K.circle(0, 0, w * 0.75, col);
        c.restore();
        if (i === s.src) { K.circle(cx, cy, g.cs * 0.22, "#3c8cff", "#fff", 3); }
        else if ([1, 2, 4, 8].indexOf(s.m[i]) >= 0) K.circle(cx, cy, g.cs * 0.16, wet ? "#5ee38b" : "#4a5263", "#fff", 2);
      }
      var wetN = s.wet.filter(Boolean).length;
      K.text("Level " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 24, weight: 900, align: "right", color: "#ffd166" });
      K.rr(30, 90, W - 60, 12, 6, "rgba(255,255,255,.1)"); K.rr(30, 90, (W - 60) * wetN / (n * n), 12, 6, "#3ccfe0");
    },
    down: function (x, y) {
      if (s.done) return;
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r < 0 || c < 0 || r >= s.n || c >= s.n) return;
      var i = r * s.n + c; s.m[i] = rot(s.m[i]); s.ang[i] = Math.PI / 2; s.taps++; K.sfx("click", 1.2);
      flow();
      if (s.wet.every(Boolean)) { var pts = 100 + s.n * 30 + Math.max(0, s.n * s.n * 2 - s.taps) * 3; s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 110, "#5ee38b", 30); s.done = 1; }
    },
  };
  K.start(game);
})();
