(function () {
  var W = 600, H = 720, LEVELS = 8, s;
  function sizeFor(l) { return l < 3 ? 4 : l < 6 ? 5 : 6; }
  function press(i, quiet) {
    var n = s.n, r = Math.floor(i / n), c = i % n;
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && cc >= 0 && rr < n && cc < n) { var k = rr * n + cc; s.on[k] = !s.on[k]; s.flash[k] = 0.25; } });
    if (quiet) return;
    s.moves++; s.total++; K.sfx("blip", s.on[i] ? 1.2 : 0.8);
    if (s.on.every(function (v) { return !v; })) {
      var pts = 100 + Math.max(0, s.par - s.moves) * 20 + (s.moves <= s.par ? 50 : 0);
      s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 110, "#ffd166", 30);
      s.level++;
      if (s.level >= LEVELS) { s.done = 0.9; return; }
      setTimeout(level, 600);
    }
  }
  function level() {
    s.n = sizeFor(s.level); s.on = new Array(s.n * s.n).fill(false); s.flash = new Array(s.n * s.n).fill(0); s.moves = 0;
    var picks = K.shuffle(Array.from({ length: s.n * s.n }, function (_, i) { return i; })).slice(0, 3 + s.level * 2);
    picks.forEach(function (i) { press(i, true); });
    if (s.on.every(function (v) { return !v; })) return level();
    s.start = picks.slice(); s.par = picks.length;
    s.flash = s.flash.map(function () { return 0; });
  }
  function geo() { var cs = Math.floor(520 / s.n); return { cs: cs, x: (W - cs * s.n) / 2, y: 150 }; }
  var RESET = { x: 60, y: 660, w: 220, h: 44 }, QUIT = { x: 320, y: 660, w: 220, h: 44 };
  var game = {
    title: "Lights Out", size: [W, H], bg: ["#141a33", "#090c1a"], accent: "#ffd166",
    how: "Each tap flips a light and its neighbours. Switch them all off.",
    init: function () { s = { level: 0, score: 0, total: 0, done: 0 }; level(); },
    update: function (dt) {
      s.flash = s.flash.map(function (f) { return Math.max(0, f - dt); });
      if (s.done) { s.done -= dt; if (s.done <= 0) K.over(s.score, { win: true, msg: "All " + LEVELS + " boards cleared!" }); }
    },
    draw: function (c) {
      var g = geo();
      s.on.forEach(function (v, i) {
        var x = g.x + (i % s.n) * g.cs, y = g.y + Math.floor(i / s.n) * g.cs, p = 6, f = s.flash[i];
        if (K.spr(v ? "light-on" : "light-off", x + g.cs / 2, y + g.cs / 2, g.cs - p, g.cs - p)) return;
        if (v) { K.glow("#ffd166", 24); K.rr(x + p, y + p, g.cs - 2 * p, g.cs - 2 * p, 16, K.grad(x, y, x, y + g.cs, ["#fff2b3", "#ffd166"])); K.noGlow(); }
        else K.rr(x + p, y + p, g.cs - 2 * p, g.cs - 2 * p, 16, "#232a4a", "#323b66", 2);
        if (f > 0) K.rr(x + p, y + p, g.cs - 2 * p, g.cs - 2 * p, 16, "rgba(255,255,255," + f * 2 + ")");
      });
      K.text("Board " + Math.min(s.level + 1, LEVELS) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 24, weight: 900, align: "right", color: "#ffd166" });
      K.text("Moves " + s.moves + "   ·   Par " + s.par, W / 2, 110, { size: 18, color: "rgba(255,255,255,.8)" });
      K.button("Reset board", RESET.x, RESET.y, RESET.w, RESET.h, { fill: "rgba(255,255,255,.12)", size: 16 });
      K.button("Finish run", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { fill: "rgba(255,255,255,.12)", size: 16 });
    },
    down: function (x, y) {
      if (s.done) return;
      if (K.hit(RESET, x, y)) { s.on = s.on.map(function () { return false; }); s.start.forEach(function (i) { press(i, true); }); s.moves = 0; K.sfx("click"); return; }
      if (K.hit(QUIT, x, y)) return K.over(s.score, { msg: s.level + " boards cleared" });
      var g = geo(), c = Math.floor((x - g.x) / g.cs), r = Math.floor((y - g.y) / g.cs);
      if (r >= 0 && c >= 0 && r < s.n && c < s.n) press(r * s.n + c);
    },
  };
  K.start(game);
})();
