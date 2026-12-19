(function () {
  var W = 600, H = 720, s, sw = null;
  function maze(n) {
    var cells = []; for (var i = 0; i < n * n; i++) cells.push({ n: true, e: true, s: true, w: true, v: false });
    var st = [0]; cells[0].v = true;
    while (st.length) {
      var cur = st[st.length - 1], r = Math.floor(cur / n), c = cur % n, opts = [];
      if (r > 0 && !cells[cur - n].v) opts.push(["n", cur - n, "s"]); if (r < n - 1 && !cells[cur + n].v) opts.push(["s", cur + n, "n"]);
      if (c > 0 && !cells[cur - 1].v) opts.push(["w", cur - 1, "e"]); if (c < n - 1 && !cells[cur + 1].v) opts.push(["e", cur + 1, "w"]);
      if (!opts.length) { st.pop(); continue; }
      var o = K.pick(opts); cells[cur][o[0]] = false; cells[o[1]][o[2]] = false; cells[o[1]].v = true; st.push(o[1]);
    }
    return cells;
  }
  function level() {
    s.n = Math.min(6 + s.level * 2, 24); s.m = maze(s.n); s.p = 0; s.exit = s.n * s.n - 1; s.trail = [0];
    s.left = Math.max(s.left, 0) + 12 + s.n * 1.6;
  }
  function geo() { var cs = Math.floor(540 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 130 }; }
  function go(d) {
    var n = s.n, cell = s.m[s.p], r = Math.floor(s.p / n), c = s.p % n, key = { u: "n", d: "s", l: "w", r: "e" }[d];
    if (cell[key]) return false;
    s.p = d === "u" ? s.p - n : d === "d" ? s.p + n : d === "l" ? s.p - 1 : s.p + 1;
    if (s.trail[s.trail.length - 2] === s.p) s.trail.pop(); else s.trail.push(s.p);
    K.sfx("tick", 1.2); void r; void c;
    if (s.p === s.exit) { var pts = 100 + Math.floor(s.left) * 2; s.score += pts; s.level++; K.sfx("win"); K.pop("Escaped! +" + pts, W / 2, 100, "#5ee38b", 28); level(); }
    return true;
  }
  function slideTo(d) { var moved = 0; while (go(d) && moved < 40) { moved++; var cell = s.m[s.p], open = ["n", "s", "e", "w"].filter(function (k) { return !cell[k]; }).length; if (open !== 2) break; } }
  var game = {
    title: "Maze Escape", size: [W, H], bg: ["#1d2b44", "#0d1522"], accent: "#5ee38b",
    how: "Arrows, WASD, swipe or drag to find the exit before time runs out.",
    init: function () { s = { level: 0, score: 0, left: 0 }; level(); },
    cont: function () { s.left = 20; },
    update: function (dt) { s.left -= dt; if (s.left <= 0) { s.left = 0; K.over(s.score, { msg: s.level + " mazes escaped" }); } },
    draw: function (c) {
      var g = geo(), n = s.n, cs = g.cs;
      K.rr(g.x - 6, g.y - 6, cs * n + 12, cs * n + 12, 10, "#0a101b");
      c.strokeStyle = "rgba(94,227,139,.25)"; c.lineWidth = Math.max(3, cs * 0.3); c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
      s.trail.forEach(function (i, k) { var x = g.x + (i % n) * cs + cs / 2, y = g.y + Math.floor(i / n) * cs + cs / 2; c[k ? "lineTo" : "moveTo"](x, y); }); c.stroke();
      c.strokeStyle = "#7fa8ff"; c.lineWidth = Math.max(2, cs * 0.12); c.lineCap = "square";
      s.m.forEach(function (cell, i) {
        var x = g.x + (i % n) * cs, y = g.y + Math.floor(i / n) * cs; c.beginPath();
        if (cell.n) { c.moveTo(x, y); c.lineTo(x + cs, y); } if (cell.w) { c.moveTo(x, y); c.lineTo(x, y + cs); }
        if (cell.s && Math.floor(i / n) === n - 1) { c.moveTo(x, y + cs); c.lineTo(x + cs, y + cs); } if (cell.e && i % n === n - 1) { c.moveTo(x + cs, y); c.lineTo(x + cs, y + cs); }
        if (cell.s) { c.moveTo(x, y + cs); c.lineTo(x + cs, y + cs); } if (cell.e) { c.moveTo(x + cs, y); c.lineTo(x + cs, y + cs); }
        c.stroke();
      });
      var ex = g.x + (s.exit % n) * cs + cs / 2, ey = g.y + Math.floor(s.exit / n) * cs + cs / 2;
      if (!K.spr("exit", ex, ey, cs * 0.8, cs * 0.8)) { K.glow("#ffd166", 14); K.rr(ex - cs * 0.3, ey - cs * 0.3, cs * 0.6, cs * 0.6, 4, "#ffd166"); K.noGlow(); }
      var px = g.x + (s.p % n) * cs + cs / 2, py = g.y + Math.floor(s.p / n) * cs + cs / 2;
      if (!K.spr("player", px, py, cs * 0.75, cs * 0.75)) { K.glow("#5ee38b", 12); K.circle(px, py, cs * 0.32, "#5ee38b"); K.noGlow(); }
      K.text("Maze " + (s.level + 1), 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(Math.ceil(s.left) + "s", W / 2, 50, { size: 28, weight: 900, color: s.left < 10 ? "#ff5c6c" : "#fff" });
      K.text(String(s.score), W - 70, 50, { size: 22, weight: 900, align: "right", color: "#ffd166" });
    },
    down: function (x, y) { sw = { x: x, y: y }; },
    move: function (x, y, d) {
      if (!d || !sw) return;
      var dx = x - sw.x, dy = y - sw.y, g = geo(), step = Math.max(18, g.cs * 0.7);
      if (Math.hypot(dx, dy) > step) { go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")); sw = { x: x, y: y }; }
    },
    up: function () { sw = null; },
    key: function (k, d) { if (!d) return; var m = { arrowup: "u", w: "u", arrowdown: "d", s: "d", arrowleft: "l", a: "l", arrowright: "r", d: "r" }[k]; if (m) go(m); },
    keyRepeat: true,
  };
  K.start(game);
})();
