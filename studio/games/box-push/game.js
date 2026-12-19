(function () {
  var W = 600, H = 720, LEVELS = 10, s, sw = null;
  var DIRS = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  function gen(level) {
    var n = level < 4 ? 7 : 8, k = Math.min(2 + Math.floor(level / 3), 4);
    for (var attempt = 0; attempt < 200; attempt++) {
      var wall = [];
      for (var y = 0; y < n; y++) { wall.push([]); for (var x = 0; x < n; x++) wall[y].push(x === 0 || y === 0 || x === n - 1 || y === n - 1); }
      for (var i = 0; i < 3 + level; i++) wall[K.ri(1, n - 2)][K.ri(1, n - 2)] = true;
      var floor = []; for (var y2 = 1; y2 < n - 1; y2++) for (var x2 = 1; x2 < n - 1; x2++) if (!wall[y2][x2]) floor.push([x2, y2]);
      // connectivity
      var seen = {}, q = [floor[0]]; seen[floor[0]] = 1;
      while (q.length) { var p = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = p[0] + d[0], ny = p[1] + d[1]; if (!wall[ny][nx] && !seen[[nx, ny]]) { seen[[nx, ny]] = 1; q.push([nx, ny]); } }); }
      if (Object.keys(seen).length !== floor.length) continue;
      K.shuffle(floor);
      var goals = floor.slice(0, k), boxes = goals.map(function (g) { return g.slice(); }), pl = floor[k].slice();
      var boxAt = function (x, y) { return boxes.findIndex(function (b) { return b[0] === x && b[1] === y; }); };
      for (var step = 0; step < 600; step++) {
        var dirs = K.shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        for (var di = 0; di < 4; di++) {
          var d = dirs[di], nx = pl[0] + d[0], ny = pl[1] + d[1];
          if (wall[ny][nx] || boxAt(nx, ny) >= 0) continue;
          var bi = boxAt(pl[0] - d[0], pl[1] - d[1]), pull = bi >= 0 && Math.random() < 0.8;
          if (pull) boxes[bi] = [pl[0], pl[1]];
          pl = [nx, ny]; break;
        }
      }
      var off = boxes.filter(function (b) { return !goals.some(function (g) { return g[0] === b[0] && g[1] === b[1]; }); }).length;
      if (off < k) continue;
      var dist = boxes.reduce(function (a, b, i) { return a + Math.abs(b[0] - goals[i][0]) + Math.abs(b[1] - goals[i][1]); }, 0);
      if (dist < k * 3) continue;
      return { n: n, wall: wall, goals: goals, boxes: boxes, pl: pl };
    }
    return gen(Math.max(0, level - 1));
  }
  function level() { var L = gen(s.level); s.L = L; s.boxes = L.boxes.map(function (b) { return b.slice(); }); s.pl = L.pl.slice(); s.undo = []; s.moves = 0; s.face = [0, 1]; }
  function onGoal(b) { return s.L.goals.some(function (g) { return g[0] === b[0] && g[1] === b[1]; }); }
  function move(d) {
    if (s.won) return;
    var L = s.L, nx = s.pl[0] + d[0], ny = s.pl[1] + d[1]; s.face = d;
    if (L.wall[ny][nx]) return;
    var bi = s.boxes.findIndex(function (b) { return b[0] === nx && b[1] === ny; });
    if (bi >= 0) {
      var bx = nx + d[0], by = ny + d[1];
      if (L.wall[by][bx] || s.boxes.some(function (b) { return b[0] === bx && b[1] === by; })) { K.sfx("tick"); return; }
      s.undo.push({ pl: s.pl.slice(), boxes: s.boxes.map(function (b) { return b.slice(); }) });
      s.boxes[bi] = [bx, by]; K.sfx(onGoal(s.boxes[bi]) ? "coin" : "place");
    } else { s.undo.push({ pl: s.pl.slice(), boxes: s.boxes.map(function (b) { return b.slice(); }) }); K.sfx("tick", 0.8); }
    s.pl = [nx, ny]; s.moves++;
    if (s.boxes.every(onGoal)) {
      s.won = true; var pts = 200 + s.L.goals.length * 50 + Math.max(0, 150 - s.moves); s.score += pts; K.sfx("win"); K.pop("+" + pts, W / 2, 110, "#5ee38b", 30);
      setTimeout(function () { s.won = false; s.level++; if (s.level >= LEVELS) return K.over(s.score, { win: true, msg: "Warehouse cleared!" }); level(); }, 900);
    }
  }
  function geo() { var cs = Math.floor(520 / s.L.n); return { cs: cs, x: (W - cs * s.L.n) / 2, y: 120 }; }
  var UNDO = { x: 40, y: H - 62, w: 150, h: 44 }, RESET = { x: 225, y: H - 62, w: 150, h: 44 }, QUIT = { x: 410, y: H - 62, w: 150, h: 44 };
  var game = {
    title: "Box Push", size: [W, H], bg: ["#3a2f28", "#1e1813"], accent: "#ffb347",
    how: "Push every crate onto a target. Arrows, WASD or swipe; U to undo.",
    init: function () { s = { level: 0, score: 0, won: false }; level(); },
    update: function () {},
    draw: function (c) {
      var g = geo(), L = s.L;
      for (var y = 0; y < L.n; y++) for (var x = 0; x < L.n; x++) {
        var px = g.x + x * g.cs, py = g.y + y * g.cs;
        if (L.wall[y][x]) { if (!K.spr("wall", px + g.cs / 2, py + g.cs / 2, g.cs, g.cs)) { K.rr(px, py, g.cs, g.cs, 4, "#6b5a4a"); K.rr(px + 3, py + 3, g.cs - 6, g.cs / 2 - 4, 3, "#7d6b5a"); } }
        else if (!K.spr("floor", px + g.cs / 2, py + g.cs / 2, g.cs, g.cs)) K.rr(px, py, g.cs, g.cs, 0, (x + y) % 2 ? "#cdb99a" : "#d6c3a4");
      }
      L.goals.forEach(function (gl) { var px = g.x + gl[0] * g.cs + g.cs / 2, py = g.y + gl[1] * g.cs + g.cs / 2; if (!K.spr("goal", px, py, g.cs, g.cs)) { K.circle(px, py, g.cs * 0.28, null, "#ff5c6c", 4); K.circle(px, py, g.cs * 0.1, "#ff5c6c"); } });
      s.boxes.forEach(function (b) {
        var px = g.x + b[0] * g.cs, py = g.y + b[1] * g.cs, ok = onGoal(b);
        if (!K.spr("box", px + g.cs / 2, py + g.cs / 2, g.cs * 0.9, g.cs * 0.9)) { K.rr(px + 4, py + 4, g.cs - 8, g.cs - 8, 6, ok ? "#5ee38b" : "#c48a55", ok ? "#2e8b57" : "#8a5a33", 3); K.line(px + 10, py + 10, px + g.cs - 10, py + g.cs - 10, ok ? "#2e8b57" : "#8a5a33", 3); K.line(px + g.cs - 10, py + 10, px + 10, py + g.cs - 10, ok ? "#2e8b57" : "#8a5a33", 3); }
        else if (ok) K.rr(px + 4, py + 4, g.cs - 8, g.cs - 8, 6, "rgba(94,227,139,.35)");
      });
      var px = g.x + s.pl[0] * g.cs + g.cs / 2, py = g.y + s.pl[1] * g.cs + g.cs / 2;
      if (!K.spr("worker", px, py, g.cs * 0.85, g.cs * 0.85)) { K.circle(px, py + 2, g.cs * 0.3, "#3c7cff", "#1b3f99", 2); K.circle(px, py - g.cs * 0.14, g.cs * 0.18, "#ffcf9e"); K.rr(px - g.cs * 0.18, py - g.cs * 0.34, g.cs * 0.36, g.cs * 0.12, 4, "#ffd166"); K.circle(px + s.face[0] * 5 - 4, py - g.cs * 0.14 + s.face[1] * 3, 2, "#10131c"); K.circle(px + s.face[0] * 5 + 4, py - g.cs * 0.14 + s.face[1] * 3, 2, "#10131c"); }
      K.text("Level " + (s.level + 1) + "/" + LEVELS, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(String(s.score), W - 70, 50, { size: 24, weight: 900, align: "right", color: "#ffd166" });
      K.text("Moves " + s.moves, W / 2, 90, { size: 16, color: "rgba(255,255,255,.75)" });
      K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { fill: "rgba(255,255,255,.14)", size: 16 });
      K.button("Restart", RESET.x, RESET.y, RESET.w, RESET.h, { fill: "rgba(255,255,255,.14)", size: 16 });
      K.button("Finish", QUIT.x, QUIT.y, QUIT.w, QUIT.h, { fill: "rgba(255,255,255,.14)", size: 16 });
    },
    down: function (x, y) {
      if (K.hit(UNDO, x, y)) { var u = s.undo.pop(); if (u) { s.pl = u.pl; s.boxes = u.boxes; s.moves++; K.sfx("click"); } return; }
      if (K.hit(RESET, x, y)) { s.boxes = s.L.boxes.map(function (b) { return b.slice(); }); s.pl = s.L.pl.slice(); s.undo = []; K.sfx("click"); return; }
      if (K.hit(QUIT, x, y)) return K.over(s.score, { msg: s.level + " levels cleared" });
      sw = { x: x, y: y };
    },
    move: function (x, y, d) { if (!d || !sw) return; var dx = x - sw.x, dy = y - sw.y; if (Math.hypot(dx, dy) > 40) { move(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); sw = { x: x, y: y }; } },
    up: function () { sw = null; },
    key: function (k, d) { if (!d) return; if (DIRS[k]) move(DIRS[k]); if (k === "u" || k === "z") { var u = s.undo.pop(); if (u) { s.pl = u.pl; s.boxes = u.boxes; } } },
    keyRepeat: true,
  };
  K.start(game);
})();
