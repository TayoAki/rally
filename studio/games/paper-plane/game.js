(function () {
  var W = 540, H = 720, GROUND = H - 70, s, clouds = [];
  for (var i = 0; i < 7; i++) clouds.push({ x: Math.random() * W, y: 60 + Math.random() * 380, r: 30 + Math.random() * 40, v: 10 + Math.random() * 20 });
  function addPillar(x) {
    var gap = Math.max(150, 200 - s.score * 2);
    var cy = K.rand(140 + gap / 2, GROUND - 60 - gap / 2);
    s.pillars.push({ x: x, top: cy - gap / 2, bot: cy + gap / 2, passed: false });
  }
  function flap() { if (s.dead) return; s.vy = -330; s.started = true; K.sfx("jump", 1.2); }
  var game = {
    title: "Paper Plane", size: [W, H], bg: ["#7ec8ff", "#d8f0ff"], accent: "#ff8a3d",
    how: "Tap, click or press Space to flap.",
    init: function () {
      s = { y: H * 0.42, vy: 0, pillars: [], score: 0, dead: false, started: false, t: 0 };
      for (var i = 0; i < 3; i++) addPillar(W + 120 + i * 230);
      if (K.thumb) { s.pillars.forEach(function (p) { p.x -= 260; }); s.y = H * 0.4; }
    },
    cont: function () {
      s.dead = false; s.vy = -200; s.started = false;
      var p = s.pillars.filter(function (q) { return q.x > 40; })[0];
      s.y = p ? (p.top + p.bot) / 2 : H * 0.42;
      s.pillars = s.pillars.filter(function (q) { return q.x > 140; });
    },
    update: function (dt) {
      s.t += dt;
      if (!s.started) { s.y = H * 0.42 + Math.sin(s.t * 3) * 8; return; }
      s.vy += 980 * dt; s.y += s.vy * dt;
      var sp = 170 + Math.min(s.score * 2.5, 90);
      if (!s.dead) {
        s.pillars.forEach(function (p) { p.x -= sp * dt; });
        if (s.pillars[0].x < -70) { s.pillars.shift(); addPillar(s.pillars[s.pillars.length - 1].x + 230); }
        s.pillars.forEach(function (p) {
          if (!p.passed && p.x + 35 < 120) { p.passed = true; s.score++; K.sfx("coin"); }
          if (120 + 18 > p.x - 35 && 120 - 18 < p.x + 35 && (s.y - 12 < p.top || s.y + 12 > p.bot)) die();
        });
        if (s.y < 10) { s.y = 10; s.vy = 0; }
      }
      if (s.y > GROUND - 14) { s.y = GROUND - 14; if (!s.dead) die(); K.over(s.score); }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        clouds.forEach(function (cl) {
          var x = (cl.x - K.t * cl.v) % (W + 200); if (x < -100) x += W + 200;
          c.globalAlpha = 0.85; K.circle(x, cl.y, cl.r, "#fff"); K.circle(x + cl.r * 0.8, cl.y + 8, cl.r * 0.7, "#fff"); K.circle(x - cl.r * 0.8, cl.y + 10, cl.r * 0.6, "#fff"); c.globalAlpha = 1;
        });
      }
      s.pillars.forEach(function (p) {
        var im = K.img("pillar");
        if (im) {
          c.save(); c.translate(p.x, p.top); c.scale(1, -1); c.drawImage(im, -35, 0, 70, 512); c.restore();
          c.drawImage(im, p.x - 35, p.bot, 70, 512);
        } else {
          var g = K.grad(p.x - 35, 0, p.x + 35, 0, ["#c98f5a", "#e8b884", "#a8703f"]);
          K.rr(p.x - 32, -20, 64, p.top + 20, 14, g); K.rr(p.x - 32, p.bot, 64, H, 14, g);
          c.strokeStyle = "rgba(90,50,20,.35)"; c.lineWidth = 2;
          for (var yy = p.top - 40; yy > -20; yy -= 40) { c.beginPath(); c.moveTo(p.x - 32, yy); c.lineTo(p.x + 32, yy); c.stroke(); }
          for (var y2 = p.bot + 40; y2 < H; y2 += 40) { c.beginPath(); c.moveTo(p.x - 32, y2); c.lineTo(p.x + 32, y2); c.stroke(); }
          K.circle(p.x, p.top - 12, 8, "rgba(255,255,255,.25)"); K.circle(p.x, p.bot + 12, 8, "rgba(255,255,255,.25)");
        }
      });
      K.rr(0, GROUND, W, H - GROUND, 0, "#e9d39b");
      c.fillStyle = "#cdb371";
      for (var x = -((K.t * 170) % 40); x < W; x += 40) c.fillRect(x, GROUND, 20, 8);
      var rot = K.clamp(s.vy / 600, -0.5, 1);
      if (!K.spr("plane", 120, s.y, 60, 42, { rot: rot })) {
        c.save(); c.translate(120, s.y); c.rotate(rot);
        K.poly([30, 0, -26, -16, -14, 0], "#ffffff", "#9aa7b8", 1.5);
        K.poly([30, 0, -14, 0, -22, 14], "#dfe7f2", "#9aa7b8", 1.5);
        K.poly([30, 0, -14, 0, -8, 5], "#ff8a3d");
        c.restore();
      }
      K.text(String(s.score), W / 2, 90, { size: 64, weight: 900, stroke: "#1b2a44", lw: 6 });
      if (K.state === "play" && !s.started) K.text("Tap to fly", W / 2, H * 0.6, { size: 22, color: "#1b2a44", shadow: false });
    },
    down: function () { flap(); },
    key: function (k, d) { if (d && (k === " " || k === "arrowup" || k === "w")) flap(); },
  };
  function die() { s.dead = true; s.vy = Math.max(s.vy, 0); K.sfx("hit"); K.shake(10); K.burst(120, s.y, "#ffffff", 16, 200, 3); }
  K.start(game);
})();
