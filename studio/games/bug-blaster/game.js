(function () {
  var W = 540, H = 720, C = 30, COLS = 18, ROWS = 24, ZONE = 19, s;
  function key(c, r) { return c + "," + r; }
  function newBug() {
    s.segs = [];
    var n = 9 + Math.min(s.level, 5);
    for (var i = 0; i < n; i++) s.segs.push({ c: COLS - 1 - i, r: 1, dir: -1, down: 1 });
    // Make the chain enter from the right moving left.
    s.segs.forEach(function (sg, i) { sg.c = COLS + i; });
    s.step = Math.max(0.045, 0.11 - s.level * 0.008);
  }
  function stoneAt(c, r) { return s.stones[key(c, r)]; }
  function moveSeg(sg) {
    var nc = sg.c + sg.dir;
    var blocked = (nc < 0 && sg.c >= 0) || (nc >= COLS && sg.c < COLS) || (nc >= 0 && nc < COLS && stoneAt(nc, sg.r));
    if (!blocked) { sg.c = nc; return; }
    sg.dir *= -1;
    var nr = sg.r + sg.down;
    if (nr >= ROWS) { sg.down = -1; nr = sg.r - 1; }
    if (nr < ZONE - 1 && sg.down < 0) { sg.down = 1; nr = sg.r + 1; }
    if (stoneAt(sg.c, nr) && Math.random() < 0.6) delete s.stones[key(sg.c, nr)];
    sg.r = nr;
  }
  var game = {
    title: "Bug Blaster", size: [W, H], bg: ["#132a1a", "#0a160e"], accent: "#ffd166",
    how: "Move with arrows or drag. Space or hold to fire.",
    init: function () {
      s = { level: 1, score: 0, lives: 3, stones: {}, px: W / 2, py: H - 40, shot: null, spider: null, spT: 6, acc: 0, dead: 0, fire: false };
      for (var i = 0; i < 34; i++) { var c = K.ri(0, COLS - 1), r = K.ri(2, ZONE - 2); s.stones[key(c, r)] = 3; }
      newBug();
      if (K.thumb) for (var t = 0; t < 30; t++) { s.segs.forEach(moveSeg); }
    },
    cont: function () { s.lives = 1; s.dead = 0; s.segs.forEach(function (sg) { if (sg.r >= ZONE - 2) { sg.r = 2; sg.down = 1; } }); s.spider = null; },
    update: function (dt) {
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0 && s.lives <= 0) return K.over(s.score); return; }
      var mx = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0), my = (K.keys.arrowdown || K.keys.s ? 1 : 0) - (K.keys.arrowup || K.keys.w ? 1 : 0);
      if (s.tx != null) { mx = K.clamp((s.tx - s.px) / 40, -1, 1); my = K.clamp((s.ty - s.py) / 40, -1, 1); }
      s.px = K.clamp(s.px + mx * 340 * dt, 14, W - 14); s.py = K.clamp(s.py + my * 340 * dt, ZONE * C, H - 14);
      if ((K.keys[" "] || s.fire) && !s.shot) { s.shot = { x: s.px, y: s.py - 16 }; K.sfx("shoot", 1.5); }
      if (s.shot) {
        s.shot.y -= 1100 * dt;
        var sc = Math.floor(s.shot.x / C), sr = Math.floor(s.shot.y / C);
        if (s.shot.y < 0) s.shot = null;
        else if (stoneAt(sc, sr)) { if (--s.stones[key(sc, sr)] <= 0) { delete s.stones[key(sc, sr)]; s.score += 1; } s.shot = null; K.sfx("tick"); }
        else {
          for (var i = 0; i < s.segs.length; i++) {
            var sg = s.segs[i];
            if (sg.c === sc && sg.r === sr) {
              var head = !s.segs.some(function (o) { return o.r === sg.r && o.c === sg.c + sg.dir; });
              s.score += head ? 100 : 10; s.segs.splice(i, 1);
              if (sg.c >= 0 && sg.c < COLS) s.stones[key(sg.c, sg.r)] = 3;
              K.burst(sg.c * C + C / 2, sg.r * C + C / 2, "#5ee38b", 10, 160, 3); K.sfx("pop");
              s.shot = null; break;
            }
          }
          if (s.shot && s.spider && K.dist(s.shot.x, s.shot.y, s.spider.x, s.spider.y) < 22) {
            var pts = s.py - s.spider.y < 60 ? 900 : s.py - s.spider.y < 120 ? 600 : 300;
            s.score += pts; K.pop("+" + pts, s.spider.x, s.spider.y, "#ffd166"); K.burst(s.spider.x, s.spider.y, "#ff6fb5", 16); K.sfx("coin"); s.spider = null; s.shot = null;
          }
        }
      }
      s.acc += dt;
      while (s.acc >= s.step) { s.acc -= s.step; s.segs.forEach(moveSeg); }
      if (!s.segs.length) { s.level++; s.score += 500; K.sfx("win"); K.pop("Level " + s.level, W / 2, H / 2, "#ffd166", 32); newBug(); }
      s.spT -= dt;
      if (!s.spider && s.spT <= 0) { var left = Math.random() < 0.5; s.spider = { x: left ? -20 : W + 20, y: K.rand(ZONE * C, H - 20), vx: left ? 140 : -140, vy: 160 }; }
      if (s.spider) {
        var sp = s.spider; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        if (sp.y < ZONE * C - 40 || sp.y > H - 14) sp.vy *= -1;
        if (Math.random() < dt) sp.vy = K.rand(-200, 200);
        delete s.stones[key(Math.floor(sp.x / C), Math.floor(sp.y / C))];
        if (sp.x < -40 || sp.x > W + 40) { s.spider = null; s.spT = K.rand(4, 8); }
      }
      var hit = s.segs.some(function (sg) { return K.dist(sg.c * C + C / 2, sg.r * C + C / 2, s.px, s.py) < 22; }) || (s.spider && K.dist(s.spider.x, s.spider.y, s.px, s.py) < 24);
      if (hit) {
        s.lives--; s.dead = 1.4; K.sfx("boom"); K.shake(12); K.burst(s.px, s.py, "#ffd166", 30, 260, 4); s.spider = null;
        s.segs.forEach(function (sg) { if (sg.r >= ZONE - 1) { sg.r = 1 + (sg.r % 3); sg.down = 1; } });
      }
    },
    draw: function (c) {
      c.fillStyle = "rgba(255,255,255,.03)"; c.fillRect(0, ZONE * C, W, H - ZONE * C);
      for (var k in s.stones) {
        var p = k.split(","), x = +p[0] * C, y = +p[1] * C, hp = s.stones[k];
        if (!K.spr("stone", x + C / 2, y + C / 2, C - 2, C - 2)) K.rr(x + 3, y + 3 + (3 - hp) * 3, C - 6, C - 6 - (3 - hp) * 3, 7, ["", "#5a4a3a", "#7a6a55", "#9b8a6e"][hp], "rgba(0,0,0,.3)");
        else if (hp < 3) K.rr(x + 2, y + 2, C - 4, C - 4, 6, "rgba(0,0,0," + (3 - hp) * 0.2 + ")");
      }
      s.segs.forEach(function (sg) {
        if (sg.c < 0 || sg.c >= COLS) return;
        var x = sg.c * C + C / 2, y = sg.r * C + C / 2, head = !s.segs.some(function (o) { return o.r === sg.r && o.c === sg.c + sg.dir; });
        if (K.spr(head ? "head" : "segment", x, y, C, C, { flip: sg.dir < 0 })) return;
        K.ball(x, y, 13, head ? "#ff5c6c" : "#5ee38b");
        K.line(x - 6, y + 10, x - 9, y + 15, "#2a7a4f", 2); K.line(x + 6, y + 10, x + 9, y + 15, "#2a7a4f", 2);
        if (head) { K.circle(x + sg.dir * 5, y - 3, 3.5, "#fff"); K.circle(x + sg.dir * 6, y - 3, 1.8, "#10131c"); }
      });
      if (s.spider && !K.spr("spider", s.spider.x, s.spider.y, 40, 30)) {
        var sx = s.spider.x, sy = s.spider.y, wig = Math.sin(K.t * 20) * 3;
        for (var l = -1; l <= 1; l += 2) for (var m = 0; m < 3; m++) K.line(sx, sy, sx + l * (14 + m * 3), sy - 8 + m * 8 + wig * l, "#ff6fb5", 2);
        K.circle(sx, sy, 10, "#ff6fb5"); K.circle(sx - 3, sy - 3, 2, "#fff"); K.circle(sx + 3, sy - 3, 2, "#fff");
      }
      if (s.shot) K.rr(s.shot.x - 2, s.shot.y - 8, 4, 14, 2, "#fff27a");
      if (s.dead <= 0 && !K.spr("shooter", s.px, s.py, 32, 32)) { K.glow("#ffd166", 10); K.poly([s.px, s.py - 16, s.px + 13, s.py + 12, s.px - 13, s.py + 12], "#ffd166"); K.noGlow(); }
      K.text(String(s.score), 16, H - 18, { size: 20, align: "left", weight: 900, color: "rgba(255,255,255,.9)" });
      for (var lv = 0; lv < s.lives; lv++) K.poly([W - 80 + lv * 20, H - 12, W - 72 + lv * 20, H - 26, W - 64 + lv * 20, H - 12], "#ffd166");
    },
    down: function (x, y) { s.fire = true; s.tx = x; s.ty = Math.max(y - 60, ZONE * C); },
    move: function (x, y, d) { if (d) { s.tx = x; s.ty = Math.max(y - 60, ZONE * C); } },
    up: function () { s.fire = false; s.tx = s.ty = null; },
  };
  K.start(game);
})();
