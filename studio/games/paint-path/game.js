(function () {
  var W = 600, H = 720, LEVELS = 10, s, sw = null;
  var D = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function walk(n, len) {
    for (var t = 0; t < 80; t++) {
      var start = [K.ri(0, n - 1), K.ri(0, n - 1)], path = [start], seen = {}; seen[start] = 1;
      while (path.length < len) {
        var cur = path[path.length - 1], opts = [];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = cur[0] + d[0], y = cur[1] + d[1]; if (x >= 0 && y >= 0 && x < n && y < n && !seen[[x, y]]) opts.push([x, y]); });
        if (!opts.length) break;
        opts.forEach(function (o) { o.deg = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) { var x = o[0] + d[0], y = o[1] + d[1]; return x >= 0 && y >= 0 && x < n && y < n && !seen[[x, y]]; }).length + Math.random() * 1.5; });
        opts.sort(function (a, b) { return a.deg - b.deg; });
        var nx = opts[0]; seen[nx] = 1; path.push([nx[0], nx[1]]);
      }
      if (path.length >= len * 0.9) return path;
    }
    return walk(n, len - 2);
  }
  function level() {
    var n = Math.min(4 + Math.floor(s.level / 2), 8), len = Math.floor(n * n * K.rand(0.6, 0.8));
    var path = walk(n, len); s.n = n; s.cells = {}; path.forEach(function (p) { s.cells[p] = 1; });
    s.total = path.length; s.pos = path[0].slice(); s.painted = {}; s.painted[s.pos] = 1; s.hist = [s.pos.slice()];
  }
  function move(k) {
    var d = D[k], x = s.pos[0] + d[0], y = s.pos[1] + d[1];
    if (!s.cells[[x, y]] || s.painted[[x, y]]) { K.sfx("tick", 0.6); return; }
    s.pos = [x, y]; s.painted[s.pos] = 1; s.hist.push(s.pos.slice()); K.sfx("place", 0.8 + Object.keys(s.painted).length / s.total * 0.6);
    if (Object.keys(s.painted).length === s.total) {
      var pts = 100 + s.n * 20 + (s.restarts ? 0 : 50); s.score += pts; s.restarts = 0; K.sfx("win"); K.pop("+" + pts, W / 2, 110, "#5ee38b", 30);
      s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "Every floor painted!" }); setTimeout(level, 600);
    }
  }
  function geo() { var cs = Math.floor(480 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 130 }; }
  var UNDO = { x: 60, y: H - 66, w: 200, h: 46 }, RESET = { x: 340, y: H - 66, w: 200, h: 46 };
  var game = {
    title: "Paint Path", size: [W, H], bg: ["#2b3550", "#151b2c"], accent: "#ff6fb5",
    how: "Swipe or use arrows to roll one square at a time. Paint every square.",
    init: function () { s = { level: 0, score: 0, restarts: 0 }; level(); },
    update: function () {},
    draw: function (c) {
      var g = geo();
      for (var key in s.cells) {
        var p = key.split(",").map(Number), x = g.x + p[0] * g.cs, y = g.y + p[1] * g.cs, on = s.painted[key];
        K.rr(x + 2, y + 2, g.cs - 4, g.cs - 4, 8, on ? K.hsl((s.level * 37 + 300) % 360, 75, 62) : "#e8e2d6");
      }
      c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
      s.hist.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](g.x + p[0] * g.cs + g.cs / 2, g.y + p[1] * g.cs + g.cs / 2); }); c.stroke();
      var px = g.x + s.pos[0] * g.cs + g.cs / 2, py = g.y + s.pos[1] * g.cs + g.cs / 2;
      if (!K.spr("roller", px, py, g.cs * 0.8, g.cs * 0.8)) { K.rr(px - g.cs * 0.3, py - g.cs * 0.18, g.cs * 0.6, g.cs * 0.36, 8, "#ff6fb5", "#fff", 3); K.line(px, py + g.cs * 0.18, px, py + g.cs * 0.38, "#fff", 4); }
      K.text("Floor " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 22, weight: 900, align: "right", color: "#ffd166" });
      K.text(Object.keys(s.painted).length + " / " + s.total, W / 2, 100, { size: 18, color: "rgba(255,255,255,.75)" });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { fill: "rgba(255,255,255,.14)", size: 18 });
      K.button("Restart", RESET.x, RESET.y, RESET.w, RESET.h, { fill: "rgba(255,255,255,.14)", size: 18 });
    },
    down: function (x, y) {
      if (K.hit(UNDO, x, y)) { if (s.hist.length > 1) { var last = s.hist.pop(); delete s.painted[last]; s.pos = s.hist[s.hist.length - 1].slice(); K.sfx("click"); } return; }
      if (K.hit(RESET, x, y)) { s.restarts++; s.pos = s.hist[0].slice(); s.hist = [s.pos.slice()]; s.painted = {}; s.painted[s.pos] = 1; K.sfx("click"); return; }
      sw = { x: x, y: y };
    },
    move: function (x, y, d) { if (!d || !sw) return; var dx = x - sw.x, dy = y - sw.y; if (Math.hypot(dx, dy) > 40) { move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u"); sw = { x: x, y: y }; } },
    up: function () { sw = null; },
    key: function (k, d) { if (!d) return; var m = { arrowup: "u", w: "u", arrowdown: "d", s: "d", arrowleft: "l", a: "l", arrowright: "r", d: "r" }[k]; if (m) move(m); if (k === "u" || k === "z") this.down(UNDO.x + 1, UNDO.y + 1); },
    keyRepeat: true,
  };
  K.start(game);
})();
