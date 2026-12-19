(function () {
  var W = 540, H = 720, s, stars = [];
  for (var i = 0; i < 90; i++) stars.push([Math.random() * W, Math.random() * H, Math.random() * 1.4 + 0.3]);
  var KINDS = [{ key: "alien-c", col: "#ff6fb5", pts: 30 }, { key: "alien-b", col: "#ffd166", pts: 20 }, { key: "alien-a", col: "#5ee38b", pts: 10 }];
  function wave() {
    s.wave++; s.aliens = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 8; c++) s.aliens.push({ x: 60 + c * 54, y: 110 + r * 46 + Math.min(s.wave - 1, 4) * 12, kind: KINDS[r < 1 ? 0 : r < 3 ? 1 : 2], alive: true });
    s.dir = 1; s.step = 0; s.shields = [];
    for (var b = 0; b < 4; b++) for (var yy = 0; yy < 3; yy++) for (var xx = 0; xx < 6; xx++) {
      if (yy === 2 && (xx === 2 || xx === 3)) continue;
      s.shields.push({ x: 52 + b * 124 + xx * 9, y: H - 160 + yy * 9, hp: 3 });
    }
  }
  function alive() { return s.aliens.filter(function (a) { return a.alive; }); }
  function fire() {
    if (s.cool > 0 || s.dead > 0) return;
    s.cool = 0.38; s.shots.push({ x: s.px, y: H - 92 }); K.sfx("shoot");
  }
  function hitShield(x, y) {
    for (var i = 0; i < s.shields.length; i++) {
      var b = s.shields[i];
      if (x > b.x && x < b.x + 9 && y > b.y && y < b.y + 9) { if (--b.hp <= 0) s.shields.splice(i, 1); return true; }
    }
    return false;
  }
  var game = {
    title: "Galaxy Defender", size: [W, H], bg: ["#0b0f2b", "#04050d"], accent: "#5ee38b",
    how: "Move with arrows or drag. Space or tap to fire.",
    init: function () { s = { px: W / 2, shots: [], bombs: [], score: 0, lives: 3, wave: 0, cool: 0, dead: 0, ufo: null, ufoT: 12, fireHeld: false }; wave(); },
    cont: function () { s.lives = 1; s.dead = 0; s.bombs = []; },
    update: function (dt) {
      s.cool -= dt;
      var kd = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0);
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0 && s.lives <= 0) return K.over(s.score); }
      else {
        s.px = K.clamp(s.px + kd * 330 * dt, 30, W - 30);
        if (K.keys[" "] || s.fireHeld) fire();
      }
      var list = alive(), n = list.length, total = 40;
      var speed = (18 + (total - n) * 2.2 + s.wave * 6);
      var minX = Infinity, maxX = -Infinity, maxY = 0;
      list.forEach(function (a) { minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x); maxY = Math.max(maxY, a.y); });
      var drop = (s.dir > 0 && maxX > W - 30) || (s.dir < 0 && minX < 30);
      list.forEach(function (a) { if (drop) a.y += 18; else a.x += s.dir * speed * dt; });
      if (drop) s.dir *= -1;
      s.step += dt * speed / 20;
      if (maxY > H - 130) { s.lives = 0; s.dead = 0.01; K.sfx("lose"); return K.over(s.score, { final: true, msg: "They landed!" }); }
      if (Math.random() < dt * (0.8 + s.wave * 0.25) && n) {
        var cols = {};
        list.forEach(function (a) { var k = Math.round(a.x); if (!cols[k] || cols[k].y < a.y) cols[k] = a; });
        var shooters = Object.keys(cols).map(function (k) { return cols[k]; }), sh = K.pick(shooters);
        s.bombs.push({ x: sh.x, y: sh.y + 14, v: 200 + s.wave * 15 });
      }
      s.ufoT -= dt;
      if (s.ufoT <= 0 && !s.ufo) { s.ufo = { x: -40, v: 120 }; s.ufoT = K.rand(14, 22); }
      if (s.ufo) { s.ufo.x += s.ufo.v * dt; if (s.ufo.x > W + 50) s.ufo = null; }
      for (var i = s.shots.length - 1; i >= 0; i--) {
        var b = s.shots[i]; b.y -= 640 * dt;
        var gone = b.y < 40 || hitShield(b.x, b.y);
        if (!gone && s.ufo && Math.abs(b.x - s.ufo.x) < 30 && Math.abs(b.y - 70) < 16) {
          var bonus = K.pick([50, 100, 150, 300]); s.score += bonus; K.pop("+" + bonus, s.ufo.x, 70, "#ff5c6c"); K.burst(s.ufo.x, 70, "#ff5c6c", 20); K.sfx("coin"); s.ufo = null; gone = true;
        }
        for (var j = 0; j < s.aliens.length && !gone; j++) {
          var a = s.aliens[j];
          if (a.alive && Math.abs(b.x - a.x) < 20 && Math.abs(b.y - a.y) < 16) { a.alive = false; s.score += a.kind.pts; K.burst(a.x, a.y, a.kind.col, 12, 160, 3); K.sfx("hit", 1.4); gone = true; }
        }
        if (gone) s.shots.splice(i, 1);
      }
      for (var k = s.bombs.length - 1; k >= 0; k--) {
        var bm = s.bombs[k]; bm.y += bm.v * dt;
        var g = bm.y > H || hitShield(bm.x, bm.y);
        if (!g && s.dead <= 0 && Math.abs(bm.x - s.px) < 24 && bm.y > H - 96 && bm.y < H - 64) {
          g = true; s.lives--; s.dead = 1.2; K.burst(s.px, H - 80, "#5ee38b", 30, 240, 4); K.sfx("boom"); K.shake(12);
        }
        if (g) s.bombs.splice(k, 1);
      }
      if (!alive().length) { s.score += 200; K.pop("Wave " + (s.wave + 1), W / 2, H / 2, "#ffd166", 32); K.sfx("win"); wave(); s.bombs = []; }
    },
    draw: function (c) {
      if (!K.bgArt()) stars.forEach(function (st) { K.circle(st[0], (st[1] + K.t * st[2] * 6) % H, st[2], "rgba(255,255,255,.5)"); });
      var frame = Math.floor(s.step) % 2;
      s.aliens.forEach(function (a) {
        if (!a.alive) return;
        if (K.spr(a.kind.key, a.x, a.y, 34, 26)) return;
        c.save(); c.translate(a.x, a.y);
        var col = a.kind.col, wob = frame ? 3 : -3;
        for (var t = -1; t <= 1; t++) K.line(t * 8, 6, t * 10 + wob * (t === 0 ? 0 : t), 16, K.shade(col, -0.2), 4);
        K.circle(0, 0, 13, K.grad(0, -13, 0, 13, [K.shade(col, 0.3), col]));
        K.circle(0, -1, 7, "#fff"); K.circle(frame ? 1.5 : -1.5, 0, 3.5, "#10131c");
        K.rr(-5, 7, 10, 2, 1, "rgba(0,0,0,.35)");
        c.restore();
      });
      if (s.ufo && !K.spr("ufo", s.ufo.x, 70, 56, 26)) { K.rr(s.ufo.x - 28, 66, 56, 14, 7, "#ff5c6c"); K.rr(s.ufo.x - 12, 58, 24, 12, 6, "#ffb3bb"); }
      s.shields.forEach(function (b) { K.rr(b.x, b.y, 9, 9, 2, ["", "#2a7a4f", "#3fae6f", "#5ee38b"][b.hp]); });
      s.shots.forEach(function (b) { K.glow("#5ee38b", 8); K.rr(b.x - 2, b.y - 10, 4, 14, 2, "#c9ffd9"); K.noGlow(); });
      s.bombs.forEach(function (b) { K.poly([b.x, b.y + 8, b.x - 4, b.y, b.x, b.y - 8, b.x + 4, b.y], "#ff8a8a"); });
      if (s.dead <= 0 && !K.spr("player", s.px, H - 80, 52, 34)) {
        K.glow("#5ee38b", 10);
        K.poly([s.px - 26, H - 66, s.px + 26, H - 66, s.px + 20, H - 80, s.px + 4, H - 82, s.px, H - 96, s.px - 4, H - 82, s.px - 20, H - 80], "#5ee38b");
        K.noGlow();
      }
      K.line(0, H - 50, W, H - 50, "rgba(94,227,139,.4)", 2);
      K.text(String(s.score), 16, 26, { size: 24, align: "left", weight: 900 });
      K.text("Wave " + s.wave, W / 2, 26, { size: 18, color: "rgba(255,255,255,.8)" });
      for (var l = 0; l < s.lives; l++) K.poly([20 + l * 26, H - 22, 40 + l * 26, H - 22, s.px * 0 + 30 + l * 26, H - 36], "#5ee38b");
    },
    down: function (x) { s.px = K.clamp(x, 30, W - 30); s.fireHeld = true; fire(); },
    move: function (x, y, d) { if (d) s.px = K.clamp(x, 30, W - 30); },
    up: function () { s.fireHeld = false; },
    key: function (k, d) { if (d && k === " ") fire(); },
  };
  K.start(game);
})();
