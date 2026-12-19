(function () {
  var W = 800, H = 600, s, trail = [];
  var FRUIT = [{ key: "fruit-1", col: "#3fae5f", in: "#ff5c6c", r: 40 }, { key: "fruit-2", col: "#ff9f45", in: "#ffd08a", r: 30 }, { key: "fruit-3", col: "#ff4d5e", in: "#fff1c9", r: 30 }, { key: "fruit-4", col: "#ffcd3c", in: "#fff59a", r: 34 }];
  function toss() {
    var n = K.ri(1, Math.min(2 + Math.floor(s.time / 20), 5));
    for (var i = 0; i < n; i++) {
      var bomb = s.time > 6 && Math.random() < Math.min(0.12 + s.time / 400, 0.25);
      var f = bomb ? { key: "bomb", col: "#2b2f3a", r: 30 } : K.pick(FRUIT);
      var x = K.rand(120, W - 120);
      s.items.push({ x: x, y: H + 40, vx: (W / 2 - x) * K.rand(0.3, 0.8), vy: -K.rand(620, 760), rot: 0, vr: K.rand(-3, 3), f: f, bomb: bomb, cut: false });
    }
    K.sfx("swish", 0.6);
  }
  function segHits(ax, ay, bx, by, cx, cy, r) {
    var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? K.clamp(((cx - ax) * dx + (cy - ay) * dy) / l, 0, 1) : 0;
    return K.dist(ax + dx * t, ay + dy * t, cx, cy) < r;
  }
  var game = {
    title: "Slice It", size: [W, H], bg: ["#5a3a26", "#2e1c12"], accent: "#ff5c6c",
    how: "Swipe across the fruit. Never touch the bombs.",
    init: function () {
      s = { items: [], halves: [], splats: [], score: 0, lives: 3, time: 0, next: 0.6, swipe: null, combo: 0, comboT: 0 };
      if (K.thumb) { for (var i = 0; i < 5; i++) s.items.push({ x: 160 + i * 120, y: 200 + (i % 2) * 120, vx: 0, vy: 0, rot: i, vr: 0, f: i === 4 ? { key: "bomb", col: "#2b2f3a", r: 30 } : FRUIT[i % 4], bomb: i === 4 }); }
    },
    cont: function () { s.lives = 1; s.items = []; },
    update: function (dt) {
      s.time += dt; s.next -= dt;
      if (s.next <= 0) { toss(); s.next = Math.max(0.7, 1.9 - s.time / 60); }
      s.comboT -= dt;
      if (s.comboT <= 0 && s.combo >= 3) { var b = s.combo * 2; s.score += b; K.pop(s.combo + " fruit combo +" + b, W / 2, 120, "#ffd166", 30); s.combo = 0; }
      if (s.comboT <= 0) s.combo = 0;
      var g = 620;
      s.items.forEach(function (it) { it.vy += g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; });
      for (var i = s.items.length - 1; i >= 0; i--) {
        var it = s.items[i];
        if (it.y > H + 80 && it.vy > 0) {
          s.items.splice(i, 1);
          if (!it.bomb) { s.lives--; K.sfx("bad"); K.pop("✕", it.x, H - 40, "#ff5c6c", 34); if (s.lives <= 0) return K.over(s.score); }
        }
      }
      s.halves.forEach(function (h) { h.vy += g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; });
      s.halves = s.halves.filter(function (h) { return h.y < H + 100; });
      s.splats.forEach(function (sp) { sp.life -= dt * 0.4; });
      s.splats = s.splats.filter(function (sp) { return sp.life > 0; });
      for (var t = trail.length - 1; t >= 0; t--) { trail[t].life -= dt * 4; if (trail[t].life <= 0) trail.splice(t, 1); }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        for (var p = 0; p < 8; p++) { K.rr(0, p * 76, W, 72, 0, p % 2 ? "rgba(120,80,50,.35)" : "rgba(90,58,38,.35)"); K.line(0, p * 76 + 74, W, p * 76 + 74, "rgba(0,0,0,.25)", 3); }
      }
      s.splats.forEach(function (sp) { c.globalAlpha = sp.life * 0.6; K.circle(sp.x, sp.y, sp.r, sp.col); c.globalAlpha = 1; });
      function fruit(it, half) {
        c.save(); c.translate(it.x, it.y); c.rotate(it.rot);
        if (half) { c.beginPath(); c.rect(half < 0 ? -it.f.r - 2 : 0, -it.f.r - 2, it.f.r + 2, it.f.r * 2 + 4); c.clip(); }
        if (!K.spr(it.f.key, 0, 0, it.f.r * 2.1, it.f.r * 2.1)) {
          if (it.bomb) {
            K.ball(0, 0, it.f.r, "#3a3f4d", "#8a92a6"); K.rr(-6, -it.f.r - 8, 12, 10, 3, "#6b7280");
            K.line(0, -it.f.r - 8, 8, -it.f.r - 18, "#c9b08a", 3); K.circle(9, -it.f.r - 19, 4 + Math.sin(K.t * 30) * 2, "#ffd166");
            K.text("!", 0, 2, { size: 26, weight: 900, color: "#ff5c6c", shadow: false });
          } else {
            K.ball(0, 0, it.f.r, it.f.col);
            if (half) K.circle(0, 0, it.f.r * 0.82, it.f.in);
            if (it.f.key === "fruit-1") for (var k = -2; k <= 2; k++) K.line(k * 10, -it.f.r + 6, k * 12, it.f.r - 6, "rgba(20,80,30,.5)", 3);
            if (it.f.key === "fruit-3" || it.f.key === "fruit-4") { K.rr(-2, -it.f.r - 8, 4, 10, 2, "#6b4a2a"); K.poly([2, -it.f.r - 4, 14, -it.f.r - 12, 6, -it.f.r], "#5ee38b"); }
          }
        }
        c.restore();
      }
      s.halves.forEach(function (h) { fruit(h, h.side); });
      s.items.forEach(function (it) { fruit(it); });
      if (trail.length > 1) {
        c.lineCap = "round"; c.lineJoin = "round";
        for (var i = 1; i < trail.length; i++) { c.strokeStyle = "rgba(255,255,255," + trail[i].life + ")"; c.lineWidth = 2 + trail[i].life * 8; c.beginPath(); c.moveTo(trail[i - 1].x, trail[i - 1].y); c.lineTo(trail[i].x, trail[i].y); c.stroke(); }
      }
      K.text(String(s.score), 20, 34, { size: 32, align: "left", weight: 900, color: "#ffd166" });
      for (var l = 0; l < 3; l++) K.text("✕", W - 160 + l * 30, 30, { size: 26, weight: 900, color: l < 3 - s.lives ? "#ff5c6c" : "rgba(255,255,255,.25)" });
    },
    down: function (x, y) { s.swipe = { x: x, y: y }; trail.length = 0; trail.push({ x: x, y: y, life: 1 }); },
    move: function (x, y, d) {
      if (!d || !s.swipe) return;
      var a = s.swipe;
      trail.push({ x: x, y: y, life: 1 }); if (trail.length > 14) trail.shift();
      if (K.dist(a.x, a.y, x, y) < 4) return;
      for (var i = s.items.length - 1; i >= 0; i--) {
        var it = s.items[i];
        if (!segHits(a.x, a.y, x, y, it.x, it.y, it.f.r)) continue;
        s.items.splice(i, 1);
        if (it.bomb) {
          K.sfx("boom"); K.shake(20); K.burst(it.x, it.y, "#ffd166", 40, 320, 5); K.vibrate(80);
          s.lives = 0; return K.over(s.score, { final: true, msg: "Boom!" });
        }
        s.score++; s.combo++; s.comboT = 0.3; K.sfx("pop", 0.8 + Math.random() * 0.4);
        var ang = Math.atan2(y - a.y, x - a.x);
        [-1, 1].forEach(function (side) { s.halves.push({ x: it.x, y: it.y, vx: it.vx + Math.cos(ang + Math.PI / 2) * side * 120, vy: it.vy - 60, rot: ang, vr: side * 4, f: it.f, side: side }); });
        s.splats.push({ x: it.x, y: it.y, r: it.f.r * 1.2, col: it.f.in, life: 1 });
        K.burst(it.x, it.y, it.f.in, 12, 220, 4);
      }
      s.swipe = { x: x, y: y };
    },
    up: function () { s.swipe = null; },
  };
  K.start(game);
})();
