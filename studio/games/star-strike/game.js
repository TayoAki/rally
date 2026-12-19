(function () {
  var W = 540, H = 720, s, stars = [], drag = null;
  for (var i = 0; i < 90; i++) stars.push([Math.random() * W, Math.random() * H, Math.random() * 2 + 0.5]);
  function wave() {
    s.wave++;
    if (s.wave % 5 === 0) { s.boss = { x: W / 2, y: -100, hp: 140 + s.wave * 25, max: 140 + s.wave * 25, t: 0, cd: 1 }; K.pop("Boss incoming!", W / 2, H / 2, "#ff5c6c", 30); return; }
    var kind = s.wave % 3, n = 6 + Math.min(s.wave, 8);
    for (var i = 0; i < n; i++) {
      var heavy = s.wave > 2 && i % 4 === 3;
      s.foes.push({ t: -i * 0.35, path: kind, side: i % 2 ? 1 : -1, x: -100, y: -100, hp: heavy ? 8 : 2, heavy: heavy, cd: K.rand(1, 3), seed: Math.random() });
    }
  }
  function pathPos(f) {
    var t = f.t;
    if (f.path === 0) return { x: W / 2 + Math.sin(t * 1.5 + f.seed * 6) * 200, y: -40 + t * 110 };
    if (f.path === 1) return { x: f.side > 0 ? -40 + t * 160 : W + 40 - t * 160, y: 120 + Math.sin(t * 2) * 60 + f.seed * 140 };
    return { x: 60 + f.seed * (W - 120), y: -40 + t * 140 - Math.max(0, t - 2) * 0 };
  }
  function fireShots() {
    var lv = s.power, sp = 820;
    var add = function (dx, a) { s.shots.push({ x: s.x + dx, y: s.y - 26, vx: Math.sin(a) * sp, vy: -Math.cos(a) * sp, dmg: 1 }); };
    add(0, 0);
    if (lv >= 2) { add(-12, 0); add(12, 0); }
    if (lv >= 3) { add(-16, -0.15); add(16, 0.15); }
    if (lv >= 4) { add(-20, -0.3); add(20, 0.3); }
    if (lv >= 5) { add(-6, -0.07); add(6, 0.07); }
  }
  function hurtPlayer() {
    if (s.inv > 0) return;
    s.lives--; s.inv = 2; s.power = Math.max(1, s.power - 1); K.sfx("boom"); K.shake(14); K.burst(s.x, s.y, "#7cf7ff", 30, 260, 4); s.bullets = [];
    if (s.lives <= 0) K.over(s.score);
  }
  var game = {
    title: "Star Strike", size: [W, H], bg: ["#120a2e", "#04030d"], accent: "#7cf7ff",
    how: "Drag your ship or use the arrows. Firing is automatic.",
    init: function () {
      s = { x: W / 2, y: H - 100, foes: [], shots: [], bullets: [], drops: [], score: 0, lives: 3, power: 1, wave: 0, cd: 0, inv: 2, boss: null, gap: 1 };
      wave();
      if (K.thumb) { for (var k = 0; k < 40; k++) s.foes.forEach(function (f) { f.t += 0.05; }); s.power = 3; }
    },
    cont: function () { s.lives = 2; s.inv = 2.5; s.bullets = []; },
    update: function (dt) {
      var mx = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0), my = (K.keys.arrowdown || K.keys.s ? 1 : 0) - (K.keys.arrowup || K.keys.w ? 1 : 0);
      s.x = K.clamp(s.x + mx * 380 * dt, 20, W - 20); s.y = K.clamp(s.y + my * 380 * dt, 60, H - 30);
      s.inv -= dt; s.cd -= dt;
      if (s.cd <= 0) { s.cd = 0.12; fireShots(); K.sfx("tick", 0.6); }
      s.shots.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; });
      s.shots = s.shots.filter(function (b) { return b.y > -20 && b.x > -20 && b.x < W + 20; });
      s.foes.forEach(function (f) {
        f.t += dt; var p = pathPos(f); f.x = p.x; f.y = p.y;
        if (f.t > 0 && f.y > 0 && f.y < H * 0.7) { f.cd -= dt; if (f.cd <= 0) { f.cd = f.heavy ? 1.2 : K.rand(2.2, 4); var a = Math.atan2(s.y - f.y, s.x - f.x); s.bullets.push({ x: f.x, y: f.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210 }); } }
        if (f.t > 0 && K.dist(f.x, f.y, s.x, s.y) < 26) { f.hp = 0; hurtPlayer(); }
      });
      if (s.boss) {
        var b = s.boss; b.t += dt; b.y = Math.min(130, b.y + 80 * dt); b.x = W / 2 + Math.sin(b.t * 0.8) * 150; b.cd -= dt;
        if (b.cd <= 0 && b.y >= 130) {
          var phase = b.hp < b.max / 2 ? 2 : 1;
          b.cd = phase === 2 ? 0.55 : 0.9;
          var n = phase === 2 ? 12 : 7, base = b.t * 0.7;
          for (var i = 0; i < n; i++) { var a = base + (i / n) * Math.PI * 2; s.bullets.push({ x: b.x, y: b.y + 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170 + 40 }); }
          K.sfx("blip", 0.5);
        }
      }
      for (var si = s.shots.length - 1; si >= 0; si--) {
        var sh = s.shots[si], hit = false;
        for (var fi = 0; fi < s.foes.length && !hit; fi++) {
          var f = s.foes[fi];
          if (f.t > 0 && f.hp > 0 && Math.abs(sh.x - f.x) < (f.heavy ? 26 : 20) && Math.abs(sh.y - f.y) < (f.heavy ? 26 : 18)) { f.hp -= sh.dmg; hit = true; f.flash = 0.06; }
        }
        if (!hit && s.boss && Math.abs(sh.x - s.boss.x) < 80 && Math.abs(sh.y - s.boss.y) < 50) { s.boss.hp--; hit = true; s.boss.flash = 0.05; s.score += 1; }
        if (hit) s.shots.splice(si, 1);
      }
      for (var k = s.foes.length - 1; k >= 0; k--) {
        var fo = s.foes[k];
        if (fo.hp <= 0) {
          s.foes.splice(k, 1); s.score += fo.heavy ? 60 : 20; K.burst(fo.x, fo.y, fo.heavy ? "#ff6fb5" : "#ffb347", 14, 200, 3); K.sfx("hit", 1.4);
          if (Math.random() < (fo.heavy ? 0.5 : 0.06)) s.drops.push({ x: fo.x, y: fo.y });
        } else if (fo.t > 1 && (fo.y > H + 60 || fo.x < -120 || fo.x > W + 120)) s.foes.splice(k, 1);
      }
      if (s.boss && s.boss.hp <= 0) {
        s.score += 1000 + s.wave * 100; K.burst(s.boss.x, s.boss.y, "#ffd166", 60, 380, 6); K.burst(s.boss.x, s.boss.y, "#ff5c6c", 40, 300, 5); K.sfx("boom", 0.7); K.shake(20);
        s.drops.push({ x: s.boss.x, y: s.boss.y }, { x: s.boss.x + 30, y: s.boss.y }); s.boss = null;
      }
      for (var bi = s.bullets.length - 1; bi >= 0; bi--) {
        var bu = s.bullets[bi]; bu.x += bu.vx * dt; bu.y += bu.vy * dt;
        if (bu.x < -10 || bu.x > W + 10 || bu.y < -10 || bu.y > H + 10) s.bullets.splice(bi, 1);
        else if (K.dist(bu.x, bu.y, s.x, s.y) < 9) { s.bullets.splice(bi, 1); hurtPlayer(); }
      }
      for (var di = s.drops.length - 1; di >= 0; di--) {
        var dr = s.drops[di]; dr.y += 90 * dt;
        if (K.dist(dr.x, dr.y, s.x, s.y) < 30) { s.drops.splice(di, 1); if (s.power < 5) { s.power++; K.pop("Power " + s.power, s.x, s.y - 40, "#7cf7ff"); } else { s.score += 200; K.pop("+200", s.x, s.y - 40, "#ffd166"); } K.sfx("power"); }
        else if (dr.y > H + 20) s.drops.splice(di, 1);
      }
      if (!s.foes.length && !s.boss) { s.gap -= dt; if (s.gap <= 0) { s.gap = 1.2; wave(); } }
    },
    draw: function (c) {
      if (!K.bgArt()) stars.forEach(function (st) { K.circle(st[0], (st[1] + K.t * st[2] * 60) % H, st[2] * 0.8, "rgba(255,255,255," + st[2] / 3 + ")"); });
      s.drops.forEach(function (d) { if (!K.spr("powerup", d.x, d.y, 28, 28)) { K.glow("#7cf7ff", 12); K.rr(d.x - 12, d.y - 12, 24, 24, 7, "#7cf7ff"); K.noGlow(); K.text("P", d.x, d.y + 1, { size: 15, color: "#10131c", shadow: false }); } });
      s.foes.forEach(function (f) {
        if (f.t <= 0) return;
        var key = f.heavy ? "enemy-2" : "enemy-1", sz = f.heavy ? 52 : 38;
        if (K.spr(key, f.x, f.y, sz, sz)) return;
        var col = f.flash > 0 ? "#fff" : f.heavy ? "#ff6fb5" : "#ffb347";
        f.flash = (f.flash || 0) - 0.016;
        if (f.heavy) { K.poly([f.x, f.y + 26, f.x + 26, f.y - 6, f.x + 14, f.y - 22, f.x - 14, f.y - 22, f.x - 26, f.y - 6], col, "rgba(0,0,0,.3)", 2); K.circle(f.x, f.y - 4, 7, "#2a1030"); }
        else { K.poly([f.x, f.y + 18, f.x + 18, f.y - 12, f.x, f.y - 4, f.x - 18, f.y - 12], col, "rgba(0,0,0,.3)", 2); }
      });
      if (s.boss) {
        var b = s.boss;
        if (!K.spr("boss", b.x, b.y, 180, 126)) {
          var bc = b.flash > 0 ? "#fff" : "#8a5cff"; b.flash = (b.flash || 0) - 0.016;
          K.poly([b.x - 90, b.y - 20, b.x - 50, b.y - 50, b.x + 50, b.y - 50, b.x + 90, b.y - 20, b.x + 60, b.y + 40, b.x - 60, b.y + 40], bc, "#d4c2ff", 3);
          K.circle(b.x, b.y, 22, "#2a1050", "#ff5c6c", 3); K.circle(b.x, b.y, 8 + Math.sin(K.t * 8) * 3, "#ff5c6c");
        }
        K.rr(60, 50, W - 120, 8, 4, "rgba(255,255,255,.15)"); K.rr(60, 50, (W - 120) * Math.max(0, b.hp / b.max), 8, 4, "#ff5c6c");
      }
      s.shots.forEach(function (b) { K.rr(b.x - 2, b.y - 9, 4, 14, 2, "#c9fbff"); });
      s.bullets.forEach(function (b) { K.circle(b.x, b.y, 5, "#ff8ac8", "#fff", 1.5); });
      if (s.inv <= 0 || Math.floor(K.t * 12) % 2) {
        if (!K.spr("ship", s.x, s.y, 48, 48)) {
          K.glow("#7cf7ff", 12);
          K.poly([s.x, s.y - 26, s.x + 8, s.y - 6, s.x + 24, s.y + 14, s.x + 8, s.y + 12, s.x, s.y + 20, s.x - 8, s.y + 12, s.x - 24, s.y + 14, s.x - 8, s.y - 6], K.grad(s.x, s.y - 26, s.x, s.y + 20, ["#e8fdff", "#3ccfe0"]));
          K.noGlow(); K.circle(s.x, s.y - 4, 4, "#10131c");
          K.poly([s.x - 5, s.y + 18, s.x + 5, s.y + 18, s.x, s.y + 28 + Math.random() * 8], "#ffb347");
        }
        if (s.inv > 0) K.circle(s.x, s.y, 30, null, "rgba(124,247,255,.4)", 2);
      }
      K.text(String(s.score), 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("Wave " + s.wave, W / 2, 28, { size: 16, color: "rgba(255,255,255,.75)" });
      for (var l = 0; l < s.lives; l++) K.poly([18 + l * 22, 62, 26 + l * 22, 46, 34 + l * 22, 62], "#7cf7ff");
    },
    down: function (x, y) { drag = { x: x, y: y, sx: s.x, sy: s.y }; },
    move: function (x, y, d) { if (d && drag) { s.x = K.clamp(drag.sx + (x - drag.x) * 1.3, 20, W - 20); s.y = K.clamp(drag.sy + (y - drag.y) * 1.3, 60, H - 30); } },
    up: function () { drag = null; },
  };
  K.start(game);
})();
