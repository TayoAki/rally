(function () {
  var W = 600, H = 660, N = 15, CS = 40, TOP = 60, s, sw = null;
  var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function maze() {
    var g = [];
    for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(1); }
    var st = [[1, 1]]; g[1][1] = 0;
    while (st.length) {
      var cur = st[st.length - 1], opts = [];
      DIRS.forEach(function (d) { var nr = cur[1] + d[1] * 2, nc = cur[0] + d[0] * 2; if (nr > 0 && nr < N - 1 && nc > 0 && nc < N - 1 && g[nr][nc]) opts.push(d); });
      if (!opts.length) { st.pop(); continue; }
      var d = K.pick(opts); g[cur[1] + d[1]][cur[0] + d[0]] = 0; g[cur[1] + d[1] * 2][cur[0] + d[0] * 2] = 0; st.push([cur[0] + d[0] * 2, cur[1] + d[1] * 2]);
    }
    // Braid: knock out walls to add loops so the chase has escape routes.
    for (var i = 0; i < 60; i++) {
      var rr = K.ri(1, N - 2), cc = K.ri(1, N - 2);
      if (g[rr][cc] && ((g[rr - 1][cc] === 0 && g[rr + 1][cc] === 0 && g[rr][cc - 1] && g[rr][cc + 1]) || (g[rr][cc - 1] === 0 && g[rr][cc + 1] === 0 && g[rr - 1][cc] && g[rr + 1][cc]))) g[rr][cc] = 0;
    }
    var mid = (N - 1) / 2; for (var y = mid - 1; y <= mid + 1; y++) for (var x = mid - 1; x <= mid + 1; x++) g[y][x] = 0;
    return g;
  }
  function open(c, r) { return r >= 0 && r < N && c >= 0 && c < N && s.g[r][c] === 0; }
  function ent(c, r, sp) { return { c: c, r: r, fc: c, fr: r, t: 1, d: null, sp: sp }; }
  function pos(e) { var k = K.ease(Math.min(1, e.t)); return { x: (e.fc + (e.c - e.fc) * k) * CS + CS / 2, y: TOP + (e.fr + (e.r - e.fr) * k) * CS + CS / 2 }; }
  function level() {
    s.g = maze(); s.gems = {}; s.left = 0;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (s.g[r][c] === 0) { s.gems[c + "," + r] = 1; s.left++; }
    var corners = [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]];
    corners.forEach(function (p) { s.gems[p[0] + "," + p[1]] = 2; });
    resetPos();
  }
  function resetPos() {
    var m = (N - 1) / 2;
    s.p = ent(1, N - 2, 6.5); delete s.gems["1," + (N - 2)];
    s.bots = [];
    var n = Math.min(2 + s.lv, 5);
    for (var i = 0; i < n; i++) s.bots.push(Object.assign(ent(m + (i % 3) - 1, m, 3.6 + s.lv * 0.35), { col: ["#ff5c6c", "#ffb347", "#b47cff", "#3ccfe0", "#ff6fb5"][i], home: 1 + i * 1.2 }));
    s.power = 0; s.want = null;
  }
  function stepEnt(e, dt, choose) {
    e.t += dt * e.sp;
    if (e.t < 1) return;
    e.t = 1; e.fc = e.c; e.fr = e.r;
    var d = choose(e);
    if (d) { e.d = d; e.c += d[0]; e.r += d[1]; e.t = 0; }
  }
  var game = {
    title: "Gem Maze", size: [W, H], bg: ["#141238", "#0b0a1f"], accent: "#b47cff",
    how: "Arrows, WASD or swipe to steer. Grab a power cell to zap the robots.",
    init: function () { s = { lv: 1, score: 0, lives: 3, dead: 0 }; level(); },
    cont: function () { s.lives = 1; s.dead = 0; resetPos(); },
    update: function (dt) {
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) { if (s.lives <= 0) return K.over(s.score); resetPos(); } return; }
      s.power -= dt;
      var kd = K.keys.arrowleft || K.keys.a ? [-1, 0] : K.keys.arrowright || K.keys.d ? [1, 0] : K.keys.arrowup || K.keys.w ? [0, -1] : K.keys.arrowdown || K.keys.s ? [0, 1] : null;
      if (kd) s.want = kd;
      stepEnt(s.p, dt, function (e) {
        var k = e.c + "," + e.r;
        if (s.gems[k]) {
          if (s.gems[k] === 2) { s.power = 7; K.sfx("power"); s.score += 50; s.combo = 0; } else { s.score += 10; K.sfx("tick", 1.5); }
          delete s.gems[k]; s.left--;
        }
        if (s.want && open(e.c + s.want[0], e.r + s.want[1])) return s.want;
        if (e.d && open(e.c + e.d[0], e.r + e.d[1])) return e.d;
        return null;
      });
      var pp = pos(s.p);
      s.bots.forEach(function (b) {
        if (b.home > 0) { b.home -= dt; return; }
        b.sp = (s.power > 0 ? 2.6 : 3.6 + s.lv * 0.35);
        stepEnt(b, dt, function (e) {
          var opts = DIRS.filter(function (d) { return open(e.c + d[0], e.r + d[1]) && !(e.d && d[0] === -e.d[0] && d[1] === -e.d[1]); });
          if (!opts.length) opts = DIRS.filter(function (d) { return open(e.c + d[0], e.r + d[1]); });
          if (Math.random() < 0.2) return K.pick(opts);
          opts.sort(function (a, z) {
            var da = Math.hypot(e.c + a[0] - s.p.c, e.r + a[1] - s.p.r), dz = Math.hypot(e.c + z[0] - s.p.c, e.r + z[1] - s.p.r);
            return s.power > 0 ? dz - da : da - dz;
          });
          return opts[0];
        });
        var bp = pos(b);
        if (K.dist(bp.x, bp.y, pp.x, pp.y) < CS * 0.6) {
          if (s.power > 0) {
            s.combo = (s.combo || 0) + 1; var pts = 100 * Math.pow(2, s.combo - 1); s.score += pts; K.pop("+" + pts, bp.x, bp.y, "#7cf7ff"); K.sfx("coin");
            var m = (N - 1) / 2; Object.assign(b, ent(m, m, b.sp), { col: b.col, home: 3 });
          } else if (s.dead <= 0) {
            s.lives--; s.dead = 1.3; K.sfx("lose"); K.shake(12); K.burst(pp.x, pp.y, "#ffd166", 24);
          }
        }
      });
      if (s.left <= 0) { s.score += 500; s.lv++; K.sfx("win"); K.pop("Level " + s.lv, W / 2, H / 2, "#ffd166", 34); level(); }
    },
    draw: function (c) {
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        var x = cc * CS, y = TOP + r * CS;
        if (s.g[r][cc]) {
          if (!K.spr("wall-tile", x + CS / 2, y + CS / 2, CS, CS)) K.rr(x + 3, y + 3, CS - 6, CS - 6, 8, "#2b2470", "#5b4fd6", 2);
        } else {
          var gm = s.gems[cc + "," + r];
          if (gm === 1 && !K.spr("gem", x + CS / 2, y + CS / 2, 12, 12)) K.poly([x + CS / 2, y + CS / 2 - 6, x + CS / 2 + 5, y + CS / 2, x + CS / 2, y + CS / 2 + 6, x + CS / 2 - 5, y + CS / 2], "#7cf7ff");
          if (gm === 2 && !K.spr("power", x + CS / 2, y + CS / 2, 22, 22)) { var pulse = 9 + Math.sin(K.t * 6) * 2; K.glow("#ffd166", 14); K.circle(x + CS / 2, y + CS / 2, pulse, "#ffd166"); K.noGlow(); }
        }
      }
      s.bots.forEach(function (b) {
        var p = pos(b), scared = s.power > 0, blink = scared && s.power < 2 && Math.floor(K.t * 8) % 2;
        c.globalAlpha = b.home > 0 ? 0.5 : 1;
        if (!K.spr("robot", p.x, p.y, 32, 32, { alpha: 1 })) {
          var col = scared ? (blink ? "#fff" : "#3b5bdb") : b.col;
          K.rr(p.x - 14, p.y - 12, 28, 24, 7, col, "rgba(0,0,0,.3)");
          K.line(p.x, p.y - 12, p.x, p.y - 18, col, 2); K.circle(p.x, p.y - 19, 3, "#fff");
          K.rr(p.x - 9, p.y - 6, 18, 8, 3, "#10131c"); K.circle(p.x - 4, p.y - 2, 2, scared ? "#fff" : "#ff5c6c"); K.circle(p.x + 4, p.y - 2, 2, scared ? "#fff" : "#ff5c6c");
        } else if (scared) { K.circle(p.x, p.y, 18, "rgba(59,91,219,.45)"); }
        c.globalAlpha = 1;
      });
      if (s.dead <= 0 || Math.floor(K.t * 10) % 2) {
        var pp = pos(s.p), ang = s.p.d ? Math.atan2(s.p.d[1], s.p.d[0]) : 0;
        if (!K.spr("player", pp.x, pp.y, 32, 32, { rot: ang })) {
          c.save(); c.translate(pp.x, pp.y); c.rotate(ang);
          K.glow("#5ee38b", 10); K.rr(-14, -14, 28, 28, 10, "#5ee38b"); K.noGlow();
          K.circle(6, -5, 4, "#fff"); K.circle(7, -5, 2, "#10131c"); K.circle(6, 6, 4, "#fff"); K.circle(7, 6, 2, "#10131c");
          c.restore();
        }
      }
      K.text(String(s.score), 16, 30, { size: 24, align: "left", weight: 900 });
      K.text("Level " + s.lv, W / 2, 30, { size: 18, color: "rgba(255,255,255,.8)" });
      for (var l = 0; l < s.lives; l++) K.rr(W - 150 + l * 22, 22, 16, 16, 5, "#5ee38b");
    },
    down: function (x, y) { sw = { x: x, y: y }; },
    move: function (x, y, d) {
      if (!d || !sw) return;
      var dx = x - sw.x, dy = y - sw.y;
      if (Math.hypot(dx, dy) > 24) { s.want = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; sw = { x: x, y: y }; }
    },
    up: function () { sw = null; },
    key: function (k, d) {
      if (!d) return;
      var m = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
      if (m) s.want = m;
    },
  };
  K.start(game);
})();
