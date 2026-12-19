(function () {
  var W = 800, H = 600, s, RAILS = [170, 300, 430];
  function spawn() {
    var r = Math.random();
    if (r < 0.45) {
      var row = K.ri(0, 2), left = Math.random() < 0.5;
      s.ts.push({ kind: "duck", x: left ? -40 : W + 40, y: RAILS[row] - 30, vx: (left ? 1 : -1) * K.rand(110, 170 + s.time * 2), r: 30, life: 99 });
    } else {
      s.ts.push({ kind: "target", x: K.rand(80, W - 80), y: K.rand(110, H - 150), r: K.rand(26, 40), life: K.rand(1.4, 2.4) - Math.min(s.time / 80, 0.6), t: 0, gold: Math.random() < 0.1 });
    }
  }
  var game = {
    title: "Target Range", size: [W, H], bg: ["#3a1f4f", "#1a0f2a"], accent: "#ff5c6c",
    how: "Click or tap the targets. Bullseyes score triple.",
    init: function () {
      s = { ts: [], score: 0, left: 60, time: 0, next: 0.3, hits: 0, shots: 0, holes: [], streak: 0 };
      if (K.thumb) for (var i = 0; i < 6; i++) { spawn(); s.ts[i].x = 120 + i * 110; if (s.ts[i].t != null) s.ts[i].t = 0.5; }
    },
    update: function (dt) {
      s.time += dt; s.left -= dt; s.next -= dt;
      if (s.left <= 0) return K.over(s.score, { msg: "Accuracy " + (s.shots ? Math.round((s.hits / s.shots) * 100) : 0) + "%" });
      if (s.next <= 0) { spawn(); s.next = Math.max(0.35, 0.95 - s.time * 0.01); }
      s.ts.forEach(function (t) { if (t.kind === "duck") t.x += t.vx * dt; else { t.t += dt; t.life -= dt; } });
      s.ts = s.ts.filter(function (t) { return t.kind === "duck" ? t.x > -60 && t.x < W + 60 : t.life > 0; });
      s.holes.forEach(function (h) { h.life -= dt; }); s.holes = s.holes.filter(function (h) { return h.life > 0; });
    },
    draw: function (c) {
      if (!K.bgArt()) {
        for (var i = 0; i < 10; i++) K.rr(i * 80, 0, 40, 60, 0, i % 2 ? "#ff5c6c" : "#fff4e0");
        K.rr(0, 56, W, 10, 0, "#c9a227");
        RAILS.forEach(function (y) { K.rr(0, y, W, 10, 3, "#6b4a2a"); K.rr(0, y + 10, W, 40, 0, "rgba(0,0,0,.15)"); });
        K.rr(0, H - 90, W, 90, 0, "#5a3a26"); K.rr(0, H - 90, W, 8, 0, "#c9a227");
      }
      s.ts.forEach(function (t) {
        if (t.kind === "duck") {
          if (!K.spr("duck", t.x, t.y, 70, 56, { flip: t.vx < 0 })) {
            c.save(); c.translate(t.x, t.y); c.scale(t.vx < 0 ? -1 : 1, 1);
            K.rr(-26, -6, 48, 30, 15, "#ffd166", "#b8860b", 2); K.circle(16, -16, 13, "#ffd166", "#b8860b", 2); K.poly([27, -18, 40, -14, 27, -10], "#ff8a3d"); K.circle(19, -19, 3, "#10131c");
            K.rr(-4, 24, 8, 16, 2, "#6b4a2a");
            c.restore();
          }
          return;
        }
        var sc = t.t < 0.15 ? t.t / 0.15 : t.life < 0.15 ? t.life / 0.15 : 1;
        c.save(); c.translate(t.x, t.y); c.scale(sc, 1);
        if (!K.spr("target", 0, 0, t.r * 2, t.r * 2)) {
          [1, 0.75, 0.5, 0.25].forEach(function (k, i) { K.circle(0, 0, t.r * k, t.gold ? (i % 2 ? "#fff6cc" : "#ffcf3c") : i % 2 ? "#fff" : "#ff5c6c"); });
        }
        c.restore();
      });
      s.holes.forEach(function (h) { c.globalAlpha = Math.min(1, h.life); K.circle(h.x, h.y, 4, "#10131c"); K.circle(h.x, h.y, 7, null, "rgba(255,255,255,.4)", 1); c.globalAlpha = 1; });
      if (K.state === "play") { var p = K.ptr; K.circle(p.x, p.y, 18, null, "#fff", 2); K.line(p.x - 26, p.y, p.x - 10, p.y, "#fff", 2); K.line(p.x + 10, p.y, p.x + 26, p.y, "#fff", 2); K.line(p.x, p.y - 26, p.x, p.y - 10, "#fff", 2); K.line(p.x, p.y + 10, p.x, p.y + 26, "#fff", 2); }
      K.text(String(s.score), 20, H - 45, { size: 34, align: "left", weight: 900, color: "#ffd166" });
      K.text(Math.ceil(Math.max(0, s.left)) + "s", W / 2, H - 45, { size: 30, weight: 900, color: s.left < 10 ? "#ff5c6c" : "#fff" });
      if (s.streak > 2) K.text("Streak x" + s.streak, W - 20, H - 45, { size: 20, align: "right", color: "#7cf7ff" });
    },
    down: function (x, y) {
      s.shots++; K.sfx("shoot", 0.7); s.holes.push({ x: x, y: y, life: 1.5 });
      for (var i = s.ts.length - 1; i >= 0; i--) {
        var t = s.ts[i], d = K.dist(x, y, t.x, t.y);
        if (d < t.r) {
          var ring = d < t.r * 0.25 ? 3 : d < t.r * 0.5 ? 2 : 1, base = t.kind === "duck" ? 30 : t.gold ? 50 : 10 + Math.round((40 - t.r) / 2);
          s.streak++;
          var pts = base * (t.kind === "duck" ? 1 : ring) + Math.min(s.streak, 10);
          s.score += pts; s.hits++; s.ts.splice(i, 1);
          K.sfx(ring === 3 ? "coin" : "hit", 1.3); K.pop(ring === 3 && t.kind !== "duck" ? "Bullseye +" + pts : "+" + pts, t.x, t.y - 20, ring === 3 ? "#ffd166" : "#fff");
          K.burst(t.x, t.y, t.kind === "duck" ? "#ffd166" : "#ff5c6c", 12, 200, 3);
          return;
        }
      }
      s.streak = 0; s.score = Math.max(0, s.score - 5);
    },
  };
  K.start(game);
})();
