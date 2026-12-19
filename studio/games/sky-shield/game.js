(function () {
  var W = 800, H = 600, GROUND = H - 60, s, stars = [];
  for (var i = 0; i < 80; i++) stars.push([Math.random() * W, Math.random() * (H - 140), Math.random() * 1.3 + 0.3]);
  var CITY_X = [110, 200, 290, 510, 600, 690], LX = W / 2;
  function wave() {
    s.wave++; s.toSpawn = 8 + s.wave * 3; s.spawnT = 1; s.ammo = 24 + s.wave * 2; s.between = 0;
  }
  function targets() { var t = []; s.cities.forEach(function (c, i) { if (c) t.push(CITY_X[i]); }); t.push(LX); return t; }
  function spawn(x0, y0) {
    var tx = K.pick(targets()) + K.rand(-20, 20), x = x0 == null ? K.rand(20, W - 20) : x0, y = y0 == null ? -10 : y0;
    var sp = 38 + s.wave * 7 + K.rand(0, 18), d = K.dist(x, y, tx, GROUND);
    s.meteors.push({ sx: x, sy: y, x: x, y: y, vx: ((tx - x) / d) * sp, vy: ((GROUND - y) / d) * sp, split: s.wave > 1 && Math.random() < 0.15 });
  }
  function fire(x, y) {
    if (s.ammo <= 0 || y > GROUND - 30) { K.sfx("bad"); return; }
    s.ammo--; var d = K.dist(LX, GROUND - 20, x, y);
    s.shots.push({ x: LX, y: GROUND - 20, tx: x, ty: y, t: 0, dur: d / 620 });
    K.sfx("shoot", 0.8);
  }
  var game = {
    title: "Sky Shield", size: [W, H], bg: ["#0b1030", "#2a1a3e"], accent: "#ffb347",
    how: "Click or tap the sky to launch interceptors.",
    init: function () {
      s = { cities: [1, 1, 1, 1, 1, 1], meteors: [], shots: [], blasts: [], score: 0, wave: 0, nextCity: 10000 };
      wave();
      if (K.thumb) { for (var i = 0; i < 6; i++) { spawn(); s.meteors[i].y = 80 + i * 40; s.meteors[i].x = s.meteors[i].sx + s.meteors[i].vx * 3; } s.blasts.push({ x: 300, y: 220, r: 40, t: 0.3 }); }
    },
    cont: function () { s.cities = s.cities.map(function (c, i) { return i === 2 || i === 3 ? 1 : c; }); s.meteors = []; s.ammo += 10; },
    update: function (dt) {
      if (s.toSpawn > 0) { s.spawnT -= dt; if (s.spawnT <= 0) { spawn(); s.toSpawn--; s.spawnT = Math.max(0.35, 1.6 - s.wave * 0.1) * K.rand(0.5, 1.3); } }
      for (var i = s.shots.length - 1; i >= 0; i--) {
        var sh = s.shots[i]; sh.t += dt / sh.dur;
        if (sh.t >= 1) { s.blasts.push({ x: sh.tx, y: sh.ty, r: 0, t: 0 }); s.shots.splice(i, 1); K.sfx("boom", 1.3); }
      }
      for (var b = s.blasts.length - 1; b >= 0; b--) { var bl = s.blasts[b]; bl.t += dt; bl.r = 52 * Math.sin(Math.min(1, bl.t / 1.1) * Math.PI); if (bl.t > 1.1) s.blasts.splice(b, 1); }
      for (var m = s.meteors.length - 1; m >= 0; m--) {
        var me = s.meteors[m]; me.x += me.vx * dt; me.y += me.vy * dt;
        var hit = s.blasts.some(function (q) { return K.dist(q.x, q.y, me.x, me.y) < q.r + 3; });
        if (hit) {
          s.meteors.splice(m, 1); s.score += 25 * s.wave; K.burst(me.x, me.y, "#ffb347", 8, 120, 2);
          s.blasts.push({ x: me.x, y: me.y, r: 0, t: 0.35 });
          continue;
        }
        if (me.split && me.y > 180 && me.y < 260) { me.split = false; for (var k = 0; k < 2; k++) spawn(me.x, me.y); }
        if (me.y >= GROUND - 6) {
          s.meteors.splice(m, 1); K.shake(8); K.burst(me.x, GROUND, "#ff5c6c", 20, 200, 3); K.sfx("boom");
          CITY_X.forEach(function (cx, ci) { if (s.cities[ci] && Math.abs(cx - me.x) < 40) { s.cities[ci] = 0; K.burst(cx, GROUND - 14, "#ffd166", 30, 240, 4); } });
          if (Math.abs(me.x - LX) < 34) { s.ammo = Math.max(0, s.ammo - 8); }
        }
      }
      if (!s.cities.some(Boolean)) return K.over(s.score, { msg: "The cities fell" });
      if (s.toSpawn <= 0 && !s.meteors.length && !s.shots.length) {
        s.between += dt;
        if (s.between > 0.2 && s.between < 0.2 + dt) {
          var alive = s.cities.filter(Boolean).length, bonus = alive * 100 + s.ammo * 5;
          s.score += bonus; K.pop("Wave clear +" + bonus, W / 2, H / 2 - 40, "#ffd166", 28); K.sfx("win");
          if (s.score >= s.nextCity) { var dead = s.cities.indexOf(0); if (dead >= 0) { s.cities[dead] = 1; K.pop("City rebuilt!", CITY_X[dead], GROUND - 60, "#5ee38b"); } s.nextCity += 10000; }
        }
        if (s.between > 2) wave();
      }
    },
    draw: function (c) {
      if (!K.bgArt()) stars.forEach(function (st) { K.circle(st[0], st[1], st[2], "rgba(255,255,255,.55)"); });
      K.rr(0, GROUND, W, H - GROUND, 0, K.grad(0, GROUND, 0, H, ["#3b2a4a", "#1d1428"]));
      s.cities.forEach(function (alive, i) {
        var x = CITY_X[i];
        if (!alive) { K.rr(x - 34, GROUND - 8, 68, 8, 3, "#4a3a3a"); return; }
        if (K.spr("city", x, GROUND - 22, 80, 40)) return;
        [[-30, 22, "#6f8cff"], [-14, 34, "#8ea2ff"], [2, 26, "#6f8cff"], [16, 40, "#a6b6ff"]].forEach(function (b) {
          K.rr(x + b[0], GROUND - b[1], 14, b[1], 2, b[2]);
          for (var wy = GROUND - b[1] + 5; wy < GROUND - 4; wy += 7) K.rr(x + b[0] + 4, wy, 6, 3, 1, "rgba(255,230,140,.8)");
        });
      });
      if (!K.spr("launcher", LX, GROUND - 18, 70, 48)) { K.circle(LX, GROUND, 30, "#5b4a6e", "#8c7aa3", 2); K.rr(LX - 4, GROUND - 40, 8, 24, 3, "#c9b6e3"); }
      K.text(String(s.ammo), LX, GROUND + 30, { size: 16, color: "#ffd166" });
      s.meteors.forEach(function (me) {
        c.strokeStyle = "rgba(255,120,80,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(me.sx, me.sy); c.lineTo(me.x, me.y); c.stroke();
        K.glow("#ff7a50", 10); K.circle(me.x, me.y, 4, "#ffd2a8"); K.noGlow();
      });
      s.shots.forEach(function (sh) {
        var x = K.lerp(sh.x, sh.tx, sh.t), y = K.lerp(sh.y, sh.ty, sh.t);
        K.line(sh.x, sh.y, x, y, "rgba(124,247,255,.5)", 2); K.circle(x, y, 3, "#fff");
        K.line(sh.tx - 6, sh.ty - 6, sh.tx + 6, sh.ty + 6, "#7cf7ff", 2); K.line(sh.tx + 6, sh.ty - 6, sh.tx - 6, sh.ty + 6, "#7cf7ff", 2);
      });
      s.blasts.forEach(function (bl) {
        var g = c.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, Math.max(1, bl.r));
        g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(255,209,102,.8)"); g.addColorStop(1, "rgba(255,92,108,0)");
        K.circle(bl.x, bl.y, bl.r, g);
      });
      K.text(String(s.score), 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("Wave " + s.wave, W / 2, 28, { size: 18, color: "rgba(255,255,255,.8)" });
    },
    down: function (x, y) { fire(x, y); },
  };
  K.start(game);
})();
