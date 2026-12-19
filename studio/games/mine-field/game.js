(function () {
  var W = 600, H = 720, s, press = null;
  var MODES = { easy: [9, 10, 1200], medium: [12, 24, 2400], hard: [16, 48, 4000] };
  var NUMC = ["", "#2d5bd7", "#2e8b57", "#d6283a", "#6a3dbf", "#a0522d", "#1b8a9a", "#1b1f2a", "#6b7280"];
  function geo() { var n = s.n, cs = Math.floor(560 / n); return { n: n, cs: cs, x: (W - cs * n) / 2, y: 110 }; }
  function nb(i) { var n = s.n, r = Math.floor(i / n), c = i % n, out = []; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; var rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < n && cc < n) out.push(rr * n + cc); } return out; }
  function plant(safe) {
    var n = s.n, banned = nb(safe).concat([safe]), cells = [];
    for (var i = 0; i < n * n; i++) if (banned.indexOf(i) < 0) cells.push(i);
    K.shuffle(cells).slice(0, s.mines).forEach(function (i) { s.mine[i] = true; });
    for (var j = 0; j < n * n; j++) s.cnt[j] = nb(j).filter(function (k) { return s.mine[k]; }).length;
    s.planted = true;
  }
  function reveal(i) {
    if (s.open[i] || s.flag[i]) return;
    if (!s.planted) plant(i);
    if (s.mine[i]) { s.boom = i; s.open[i] = true; K.sfx("boom"); K.shake(14); var g = geo(); K.burst(g.x + (i % s.n) * g.cs + g.cs / 2, g.y + Math.floor(i / s.n) * g.cs + g.cs / 2, "#ff5c6c", 30, 280, 4); s.dead = 1; return; }
    var stack = [i], opened = 0;
    while (stack.length) { var k = stack.pop(); if (s.open[k] || s.flag[k]) continue; s.open[k] = true; opened++; if (!s.cnt[k]) nb(k).forEach(function (q) { if (!s.open[q]) stack.push(q); }); }
    K.sfx(opened > 5 ? "swish" : "click", 1.2);
    var safeLeft = 0; for (var q = 0; q < s.n * s.n; q++) if (!s.mine[q] && !s.open[q]) safeLeft++;
    if (!safeLeft) { K.sfx("win"); K.over(Math.max(100, MODES[s.mode][2] - Math.floor(s.time) * 8), { win: true, msg: "Cleared in " + Math.floor(s.time) + "s" }); }
  }
  function chord(i) {
    if (!s.open[i] || !s.cnt[i]) return;
    var f = nb(i).filter(function (k) { return s.flag[k]; }).length;
    if (f === s.cnt[i]) nb(i).forEach(function (k) { if (!s.open[k] && !s.flag[k]) reveal(k); });
  }
  function toggleFlag(i) { if (s.open[i]) return; s.flag[i] = !s.flag[i]; K.sfx("place"); K.vibrate(15); }
  function cellAt(x, y) { var g = geo(); if (x < g.x || y < g.y || x >= g.x + g.cs * g.n || y >= g.y + g.cs * g.n) return -1; return Math.floor((y - g.y) / g.cs) * g.n + Math.floor((x - g.x) / g.cs); }
  var FLAGBTN = { x: W / 2 - 90, y: 676, w: 180, h: 36 };
  var game = {
    title: "Mine Field", size: [W, H], bg: "#2a3a4f", accent: "#ff5c6c",
    how: "Tap to reveal, long-press or right-click to flag.",
    modes: [{ id: "easy", label: "Easy 9×9" }, { id: "medium", label: "Medium 12×12" }, { id: "hard", label: "Hard 16×16" }],
    init: function (mode) {
      s = { mode: mode || "easy", time: 0, flagMode: false, planted: false, dead: 0 };
      s.n = MODES[s.mode][0]; s.mines = MODES[s.mode][1];
      s.mine = []; s.cnt = []; s.open = []; s.flag = [];
      if (K.thumb) { plant(40); for (var i = 0; i < 81; i++) if (!s.mine[i] && Math.random() < 0.6) s.open[i] = true; }
    },
    update: function (dt) {
      if (s.dead) { s.dead += dt; if (s.dead > 1.4) { var g = s; for (var i = 0; i < g.n * g.n; i++) if (g.mine[i]) g.open[i] = true; return K.over(0, { msg: "Boom!" }); } return; }
      if (s.planted) s.time += dt;
      if (press && !press.done && K.t - press.t > 0.42) { press.done = true; var i2 = cellAt(press.x, press.y); if (i2 >= 0) toggleFlag(i2); }
    },
    draw: function (c) {
      var g = geo();
      for (var i = 0; i < g.n * g.n; i++) {
        var x = g.x + (i % g.n) * g.cs, y = g.y + Math.floor(i / g.n) * g.cs, cs = g.cs;
        if (s.open[i]) {
          K.rr(x + 1, y + 1, cs - 2, cs - 2, 4, s.boom === i ? "#ff5c6c" : "#e9edf3");
          if (s.mine[i]) { if (!K.spr("mine", x + cs / 2, y + cs / 2, cs * 0.7, cs * 0.7)) { K.circle(x + cs / 2, y + cs / 2, cs * 0.24, "#1b1f2a"); for (var a = 0; a < 4; a++) K.line(x + cs / 2 + Math.cos(a * 0.785) * cs * 0.32, y + cs / 2 + Math.sin(a * 0.785) * cs * 0.32, x + cs / 2 - Math.cos(a * 0.785) * cs * 0.32, y + cs / 2 - Math.sin(a * 0.785) * cs * 0.32, "#1b1f2a", 2); } }
          else if (s.cnt[i]) K.text(String(s.cnt[i]), x + cs / 2, y + cs / 2 + 1, { size: cs * 0.55, weight: 900, color: NUMC[s.cnt[i]], shadow: false });
        } else {
          K.rr(x + 1, y + 1, cs - 2, cs - 2, 5, K.grad(x, y, x, y + cs, ["#7fa8d6", "#5a85b8"]));
          K.rr(x + 3, y + 3, cs - 6, cs * 0.25, 3, "rgba(255,255,255,.25)");
          if (s.flag[i] && !K.spr("flag", x + cs / 2, y + cs / 2, cs * 0.7, cs * 0.7)) { K.line(x + cs * 0.4, y + cs * 0.22, x + cs * 0.4, y + cs * 0.78, "#1b1f2a", 2); K.poly([x + cs * 0.42, y + cs * 0.22, x + cs * 0.75, y + cs * 0.36, x + cs * 0.42, y + cs * 0.5], "#ff5c6c"); }
        }
      }
      var flags = s.flag.filter(Boolean).length;
      K.text("💣 " + (s.mines - flags), 30, 60, { size: 24, weight: 900, align: "left" });
      K.text(Math.floor(s.time) + "s", W / 2, 60, { size: 24, weight: 900 });
      K.rr(FLAGBTN.x, FLAGBTN.y, FLAGBTN.w, FLAGBTN.h, 18, s.flagMode ? "#ff5c6c" : "rgba(255,255,255,.15)");
      K.text(s.flagMode ? "Flag mode: ON" : "Flag mode: off", W / 2, FLAGBTN.y + 19, { size: 16, weight: 800 });
    },
    down: function (x, y, e) {
      if (s.dead) return;
      if (K.hit(FLAGBTN, x, y)) { s.flagMode = !s.flagMode; K.sfx("click"); return; }
      var i = cellAt(x, y); if (i < 0) return;
      if (e && e.button === 2) { toggleFlag(i); return; }
      press = { x: x, y: y, t: K.t, done: false };
    },
    up: function (x, y) {
      if (!press) return; var p = press; press = null;
      if (p.done || s.dead) return;
      var i = cellAt(p.x, p.y); if (i < 0) return;
      if (s.open[i]) chord(i); else if (s.flagMode) toggleFlag(i); else reveal(i);
    },
    move: function (x, y) { if (press && K.dist(x, y, press.x, press.y) > 14) press.done = true; },
  };
  K.start(game);
})();
