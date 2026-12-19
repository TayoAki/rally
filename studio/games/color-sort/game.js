(function () {
  var W = 540, H = 720, CAP = 4, LEVELS = 10, s;
  var COL = ["#ff4d5e", "#3c8cff", "#3fd46a", "#ffd23d", "#b47cff", "#ff9f45", "#3ccfe0", "#ff6fb5", "#8a5a33"];
  function canPour(a, b) { if (a === b || !a.length || b.length >= CAP) return false; return !b.length || b[b.length - 1] === a[a.length - 1]; }
  function pour(a, b) { var c = a[a.length - 1], n = 0; while (a.length && a[a.length - 1] === c && b.length < CAP) { b.push(a.pop()); n++; } return n; }
  function solved(t) { return t.every(function (x) { return !x.length || (x.length === CAP && x.every(function (v) { return v === x[0]; })); }); }
  function solvable(tubes) {
    var seen = new Set(), nodes = 0;
    function key(t) { return t.map(function (x) { return x.join(""); }).sort().join("|"); }
    function dfs(t) {
      if (solved(t)) return true; if (++nodes > 30000) return false;
      var k = key(t); if (seen.has(k)) return false; seen.add(k);
      for (var i = 0; i < t.length; i++) for (var j = 0; j < t.length; j++) {
        if (!canPour(t[i], t[j])) continue;
        if (t[i].every(function (v) { return v === t[i][0]; }) && !t[j].length) continue;
        var n2 = t.map(function (x) { return x.slice(); }); pour(n2[i], n2[j]);
        if (dfs(n2)) return true;
      }
      return false;
    }
    return dfs(tubes);
  }
  function level() {
    var k = Math.min(3 + s.level, 9), empties = k > 6 ? 2 : 2;
    for (var tries = 0; tries < 60; tries++) {
      var balls = []; for (var c = 0; c < k; c++) for (var i = 0; i < CAP; i++) balls.push(c);
      K.shuffle(balls);
      var t = []; for (var j = 0; j < k; j++) t.push(balls.slice(j * CAP, j * CAP + CAP));
      for (var e = 0; e < empties; e++) t.push([]);
      if (solved(t)) continue;
      if (solvable(t)) { s.tubes = t; s.start = t.map(function (x) { return x.slice(); }); s.sel = -1; s.moves = 0; s.undo = []; return; }
    }
    s.level = Math.max(0, s.level - 1); level();
  }
  function tubeRect(i) {
    var n = s.tubes.length, perRow = n > 6 ? Math.ceil(n / 2) : n, row = Math.floor(i / perRow), col = i % perRow, cnt = Math.min(perRow, n - row * perRow);
    var tw = 62, gap = Math.min(24, (W - perRow * tw) / (perRow + 1)), total = cnt * tw + (cnt - 1) * gap, th = 220;
    return { x: (W - total) / 2 + col * (tw + gap), y: (n > 6 ? 150 + row * 270 : 260), w: tw, h: th };
  }
  var UNDO = { x: 40, y: H - 64, w: 140, h: 44 }, RESET = { x: 200, y: H - 64, w: 140, h: 44 }, QUIT = { x: 360, y: H - 64, w: 140, h: 44 };
  var game = {
    title: "Color Sort", size: [W, H], bg: ["#20304a", "#0f1726"], accent: "#3ccfe0",
    how: "Tap a tube, then tap where to pour. Sort each colour into its own tube.",
    init: function () { s = { level: 0, score: 0, anim: null }; level(); },
    update: function (dt) { if (s.anim) { s.anim.t -= dt; if (s.anim.t <= 0) s.anim = null; } },
    draw: function (c) {
      s.tubes.forEach(function (t, i) {
        var r = tubeRect(i), lift = s.sel === i ? -24 : 0, lh = (r.h - 24) / CAP;
        t.forEach(function (v, k) { K.rr(r.x + 6, r.y + lift + r.h - 10 - (k + 1) * lh, r.w - 12, lh + (k === 0 ? 0 : 2), k === 0 ? 12 : 0, COL[v]); });
        if (!K.spr("tube", r.x + r.w / 2, r.y + lift + r.h / 2, r.w, r.h)) { K.rr(r.x, r.y + lift, r.w, r.h, 18, null, "rgba(255,255,255,.75)", 3); K.rr(r.x + 8, r.y + lift + 14, 6, r.h - 40, 3, "rgba(255,255,255,.18)"); }
        if (t.length === CAP && t.every(function (v) { return v === t[0]; })) K.text("✓", r.x + r.w / 2, r.y - 16 + lift, { size: 22, color: "#5ee38b" });
      });
      K.text("Level " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 24, weight: 900, align: "right", color: "#ffd166" });
      K.text("Moves " + s.moves, W / 2, 96, { size: 16, color: "rgba(255,255,255,.7)" });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { fill: "rgba(255,255,255,.14)", size: 16 });
      K.button("Restart", RESET.x, RESET.y, RESET.w, RESET.h, { fill: "rgba(255,255,255,.14)", size: 16 });
      K.button("Finish", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { fill: "rgba(255,255,255,.14)", size: 16 });
    },
    down: function (x, y) {
      if (K.hit(UNDO, x, y)) { var u = s.undo.pop(); if (u) { s.tubes = u; s.sel = -1; K.sfx("click"); } return; }
      if (K.hit(RESET, x, y)) { s.tubes = s.start.map(function (t) { return t.slice(); }); s.sel = -1; s.undo = []; K.sfx("click"); return; }
      if (K.hit(QUIT, x, y)) return K.over(s.score, { msg: s.level + " levels sorted" });
      for (var i = 0; i < s.tubes.length; i++) {
        var r = tubeRect(i);
        if (x > r.x - 8 && x < r.x + r.w + 8 && y > r.y - 30 && y < r.y + r.h + 10) {
          if (s.sel < 0) { if (s.tubes[i].length) { s.sel = i; K.sfx("click"); } return; }
          if (s.sel === i) { s.sel = -1; return; }
          var a = s.tubes[s.sel], b = s.tubes[i];
          if (canPour(a, b)) {
            s.undo.push(s.tubes.map(function (t) { return t.slice(); }));
            var n = pour(a, b); s.moves++; K.sfx("pop", 0.7 + n * 0.1); s.sel = -1;
            if (solved(s.tubes)) { var pts = 100 + (3 + s.level) * 25 + Math.max(0, 40 - s.moves) * 2; s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 130, "#5ee38b", 30); s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "Every tube sorted!" }); setTimeout(level, 700); }
          } else { K.sfx("bad"); s.sel = s.tubes[i].length ? i : -1; }
          return;
        }
      }
      s.sel = -1;
    },
  };
  K.start(game);
})();
