(function () {
  var W = 800, H = 600, s, joy = null;
  function spawnWave() {
    s.wave++; s.queue = 4 + s.wave * 3; s.spawnT = 0.5;
    K.pop("Wave " + s.wave, W / 2, H / 2 - 60, "#ffd166", 34);
  }
  function spawn() {
    var side = K.ri(0, 3), x = side === 0 ? -20 : side === 1 ? W + 20 : K.rand(0, W), y = side === 2 ? -20 : side === 3 ? H + 20 : K.rand(0, H);
    var shooter = s.wave > 1 && Math.random() < Math.min(0.15 + s.wave * 0.04, 0.4);
    s.foes.push({ x: x, y: y, hp: shooter ? 3 : 1 + Math.floor(s.wave / 4), shooter: shooter, cd: K.rand(1, 2), sp: shooter ? 70 : 110 + Math.min(s.wave * 6, 80), flash: 0 });
  }
  var game = {
    title: "Arena Blaster", size: [W, H], bg: "#1d2433", accent: "#5ee38b",
    how: "Move with WASD, arrows or drag. You fire automatically.",
    init: function () {
      s = { x: W / 2, y: H / 2, hp: 5, foes: [], shots: [], bolts: [], drops: [], score: 0, wave: 0, queue: 0, spawnT: 0, cd: 0, rate: 0.32, spread: 1, inv: 0, face: 0 };
      spawnWave();
      if (K.thumb) { for (var i = 0; i < 8; i++) spawn(); s.foes.forEach(function (f, i) { f.x = W / 2 + Math.cos(i) * 220; f.y = H / 2 + Math.sin(i) * 180; }); }
    },
    cont: function () { s.hp = 3; s.inv = 2; s.foes = s.foes.filter(function (f) { return K.dist(f.x, f.y, s.x, s.y) > 200; }); s.bolts = []; },
    update: function (dt) {
      var mx = (K.keys.d || K.keys.arrowright ? 1 : 0) - (K.keys.a || K.keys.arrowleft ? 1 : 0), my = (K.keys.s || K.keys.arrowdown ? 1 : 0) - (K.keys.w || K.keys.arrowup ? 1 : 0);
      if (joy && joy.dx != null) { var m = Math.hypot(joy.dx, joy.dy); if (m > 8) { mx = joy.dx / Math.max(m, 50); my = joy.dy / Math.max(m, 50); } }
      var ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
      s.x = K.clamp(s.x + mx * 260 * dt, 20, W - 20); s.y = K.clamp(s.y + my * 260 * dt, 20, H - 20);
      s.inv -= dt;
      if (s.queue > 0) { s.spawnT -= dt; if (s.spawnT <= 0) { spawn(); s.queue--; s.spawnT = Math.max(0.25, 1.1 - s.wave * 0.06); } }
      else if (!s.foes.length) { s.score += 100 * s.wave; K.sfx("win"); spawnWave(); }
      s.cd -= dt;
      var near = null, nd = 1e9;
      s.foes.forEach(function (f) { var d = K.dist(f.x, f.y, s.x, s.y); if (d < nd) { nd = d; near = f; } });
      if (near) s.face = Math.atan2(near.y - s.y, near.x - s.x);
      if (near && s.cd <= 0 && nd < 520) {
        s.cd = s.rate;
        for (var k = 0; k < s.spread; k++) { var a = s.face + (k - (s.spread - 1) / 2) * 0.16; s.shots.push({ x: s.x, y: s.y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, life: 1 }); }
        K.sfx("shoot", 1.3);
      }
      s.shots.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; });
      s.foes.forEach(function (f) {
        var a = Math.atan2(s.y - f.y, s.x - f.x), d = K.dist(f.x, f.y, s.x, s.y);
        var go = f.shooter ? (d > 260 ? 1 : d < 200 ? -1 : 0) : 1;
        f.x += Math.cos(a) * f.sp * go * dt; f.y += Math.sin(a) * f.sp * go * dt;
        f.flash -= dt;
        if (f.shooter) { f.cd -= dt; if (f.cd <= 0) { f.cd = K.rand(1.6, 2.6); s.bolts.push({ x: f.x, y: f.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240 }); K.sfx("blip", 0.6); } }
        if (d < 26 && s.inv <= 0) hurt();
      });
      for (var i = s.foes.length - 1; i >= 0; i--) for (var j = s.foes.length - 1; j > i; j--) {
        var A = s.foes[i], B = s.foes[j], dd = K.dist(A.x, A.y, B.x, B.y);
        if (dd < 34 && dd > 0) { var push = (34 - dd) / 2, nx = (A.x - B.x) / dd, ny = (A.y - B.y) / dd; A.x += nx * push; A.y += ny * push; B.x -= nx * push; B.y -= ny * push; }
      }
      for (var si = s.shots.length - 1; si >= 0; si--) {
        var b = s.shots[si], gone = b.life <= 0;
        for (var fi = s.foes.length - 1; fi >= 0 && !gone; fi--) {
          var f = s.foes[fi];
          if (K.dist(b.x, b.y, f.x, f.y) < 20) {
            gone = true; f.hp--; f.flash = 0.08;
            if (f.hp <= 0) {
              s.foes.splice(fi, 1); s.score += f.shooter ? 25 : 10; K.burst(f.x, f.y, f.shooter ? "#ff6fb5" : "#ffb347", 12, 200, 3); K.sfx("hit", 1.3);
              if (Math.random() < 0.07) s.drops.push({ x: f.x, y: f.y, t: K.pick(["rate", "spread", "heal"]), life: 9 });
            }
          }
        }
        if (gone) s.shots.splice(si, 1);
      }
      for (var bi = s.bolts.length - 1; bi >= 0; bi--) {
        var bo = s.bolts[bi]; bo.x += bo.vx * dt; bo.y += bo.vy * dt;
        if (bo.x < -10 || bo.x > W + 10 || bo.y < -10 || bo.y > H + 10) s.bolts.splice(bi, 1);
        else if (K.dist(bo.x, bo.y, s.x, s.y) < 16 && s.inv <= 0) { s.bolts.splice(bi, 1); hurt(); }
      }
      for (var di = s.drops.length - 1; di >= 0; di--) {
        var dr = s.drops[di]; dr.life -= dt;
        if (dr.life <= 0) s.drops.splice(di, 1);
        else if (K.dist(dr.x, dr.y, s.x, s.y) < 26) {
          s.drops.splice(di, 1); K.sfx("power");
          if (dr.t === "rate") { s.rate = Math.max(0.1, s.rate * 0.8); K.pop("Faster fire!", s.x, s.y - 30, "#7cf7ff"); }
          if (dr.t === "spread") { s.spread = Math.min(5, s.spread + 1); K.pop("Spread!", s.x, s.y - 30, "#ffd166"); }
          if (dr.t === "heal") { s.hp = Math.min(5, s.hp + 1); K.pop("+1 HP", s.x, s.y - 30, "#5ee38b"); }
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt("floor")) { c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 1; for (var x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (var y = 0; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
      s.drops.forEach(function (d) { var col = { rate: "#7cf7ff", spread: "#ffd166", heal: "#5ee38b" }[d.t]; K.glow(col, 12); K.rr(d.x - 12, d.y - 12, 24, 24, 6, col); K.noGlow(); K.text(d.t === "heal" ? "+" : d.t === "rate" ? "»" : "⁂", d.x, d.y + 1, { size: 16, color: "#10131c", shadow: false }); });
      s.foes.forEach(function (f) {
        var a = Math.atan2(s.y - f.y, s.x - f.x), key = f.shooter ? "shooter" : "chaser";
        if (K.spr(key, f.x, f.y, f.shooter ? 36 : 32, f.shooter ? 36 : 32, { rot: a })) return;
        c.save(); c.translate(f.x, f.y); c.rotate(a);
        var col = f.flash > 0 ? "#fff" : f.shooter ? "#ff6fb5" : "#ffb347";
        if (f.shooter) { K.rr(-15, -15, 30, 30, 8, col, "rgba(0,0,0,.35)", 2); K.rr(8, -4, 14, 8, 3, "#3a2a3a"); }
        else K.poly([18, 0, -12, -14, -6, 0, -12, 14], col, "rgba(0,0,0,.35)", 2);
        K.circle(2, 0, 4, "#10131c");
        c.restore();
      });
      s.bolts.forEach(function (b) { K.glow("#ff6fb5", 8); K.circle(b.x, b.y, 5, "#ffb3d9"); K.noGlow(); });
      s.shots.forEach(function (b) { K.circle(b.x, b.y, 3.5, "#c9ffd9"); });
      if (s.inv <= 0 || Math.floor(K.t * 12) % 2) {
        if (!K.spr("player", s.x, s.y, 40, 40, { rot: s.face })) {
          c.save(); c.translate(s.x, s.y); c.rotate(s.face);
          K.glow("#5ee38b", 12); K.circle(0, 0, 16, "#5ee38b"); K.noGlow(); K.rr(6, -5, 18, 10, 3, "#2a7a4f"); K.circle(0, 0, 7, "#c9ffd9");
          c.restore();
        }
      }
      if (joy && joy.dx != null) { K.circle(joy.x0, joy.y0, 40, "rgba(255,255,255,.08)", "rgba(255,255,255,.2)"); K.circle(joy.x0 + K.clamp(joy.dx, -40, 40), joy.y0 + K.clamp(joy.dy, -40, 40), 16, "rgba(255,255,255,.3)"); }
      K.text(String(s.score), 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("Wave " + s.wave, W / 2, 28, { size: 18, color: "rgba(255,255,255,.8)" });
      for (var h = 0; h < 5; h++) K.rr(16 + h * 20, 46, 16, 10, 3, h < s.hp ? "#5ee38b" : "rgba(255,255,255,.15)");
    },
    down: function (x, y) { joy = { x0: x, y0: y, dx: 0, dy: 0 }; },
    move: function (x, y, d) { if (d && joy) { joy.dx = x - joy.x0; joy.dy = y - joy.y0; } },
    up: function () { joy = null; },
  };
  function hurt() { s.hp--; s.inv = 1.2; K.sfx("bad"); K.shake(10); K.vibrate(40); if (s.hp <= 0) K.over(s.score); }
  K.start(game);
})();
