(function () {
  var W = 640, H = 640, LEVELS = 8, R = 15, s, drag = null;
  function cross(a, b, c, d) {
    if (a === c || a === d || b === c || b === d) return false;
    var o = function (p, q, r) { return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); };
    var d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }
  function level() {
    var n = Math.min(6 + s.level * 2, 22), pts = [];
    for (var i = 0; i < n; i++) pts.push({ x: K.rand(80, W - 80), y: K.rand(120, H - 80) });
    var pairs = [];
    for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) pairs.push([a, b, K.dist(pts[a].x, pts[a].y, pts[b].x, pts[b].y)]);
    pairs.sort(function (p, q) { return p[2] - q[2]; });
    var edges = [], deg = new Array(n).fill(0);
    pairs.forEach(function (p) {
      if (deg[p[0]] >= 4 || deg[p[1]] >= 4) return;
      if (edges.some(function (e) { return cross(pts[p[0]], pts[p[1]], pts[e[0]], pts[e[1]]); })) return;
      edges.push([p[0], p[1]]); deg[p[0]]++; deg[p[1]]++;
    });
    var order = K.shuffle(pts.map(function (_, i) { return i; }));
    s.p = pts.map(function () { return {}; });
    order.forEach(function (idx, k) { var a2 = (k / n) * Math.PI * 2; s.p[idx] = { x: W / 2 + Math.cos(a2) * 240, y: H / 2 + 30 + Math.sin(a2) * 240 }; });
    s.e = edges; s.t = 0;
    if (crossings() === 0) level();
  }
  function crossings() { var n = 0; for (var i = 0; i < s.e.length; i++) for (var j = i + 1; j < s.e.length; j++) if (cross(s.p[s.e[i][0]], s.p[s.e[i][1]], s.p[s.e[j][0]], s.p[s.e[j][1]])) n++; return n; }
  var game = {
    title: "Untangle", size: [W, H], bg: ["#1f2440", "#0e1122"], accent: "#5ee38b",
    how: "Drag the dots until no lines cross.",
    init: function () { s = { level: 0, score: 0, done: 0 }; level(); },
    update: function (dt) { s.t += dt; if (s.done) { s.done -= dt; if (s.done <= 0) { s.done = 0; s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "Everything untangled!" }); level(); } } },
    draw: function (c) {
      var bad = {};
      for (var i = 0; i < s.e.length; i++) for (var j = i + 1; j < s.e.length; j++) if (cross(s.p[s.e[i][0]], s.p[s.e[i][1]], s.p[s.e[j][0]], s.p[s.e[j][1]])) { bad[i] = 1; bad[j] = 1; }
      s.e.forEach(function (e, i) { K.line(s.p[e[0]].x, s.p[e[0]].y, s.p[e[1]].x, s.p[e[1]].y, s.done ? "#5ee38b" : bad[i] ? "#ff5c6c" : "#7fa8ff", 3); });
      s.p.forEach(function (p, i) { if (!K.spr("node", p.x, p.y, R * 2.4, R * 2.4)) { K.circle(p.x, p.y, R, drag && drag.i === i ? "#ffd166" : "#f4f4f4", "#1b1f2a", 3); } });
      var n = crossings();
      K.text("Level " + (s.level + 1) + "/" + LEVELS, 24, 34, { size: 20, weight: 900, align: "left" });
      K.text(n ? n + " crossings" : "Untangled!", W / 2, 34, { size: 20, weight: 900, color: n ? "#ff8a8a" : "#5ee38b" });
      K.text(String(s.score), W - 60, 34, { size: 20, weight: 900, align: "right", color: "#ffd166" });
    },
    down: function (x, y) {
      if (s.done) return;
      var best = -1, bd = 34; s.p.forEach(function (p, i) { var d = K.dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { drag = { i: best }; K.sfx("click"); }
    },
    move: function (x, y, d) { if (d && drag) { s.p[drag.i].x = K.clamp(x, R, W - R); s.p[drag.i].y = K.clamp(y, 60, H - R); } },
    up: function () {
      if (!drag) return; drag = null; K.sfx("place");
      if (crossings() === 0) { var pts = 100 + s.e.length * 10 + Math.max(0, 120 - Math.floor(s.t)) * 2; s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 80, "#5ee38b", 30); s.done = 1.1; }
    },
  };
  K.start(game);
})();
