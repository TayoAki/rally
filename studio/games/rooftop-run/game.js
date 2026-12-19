(function () {
  var W = 800, H = 450, RX = 170, s, sky = [];
  for (var i = 0; i < 26; i++) sky.push({ x: i * 40, h: 60 + Math.random() * 140, w: 30 + Math.random() * 30 });
  function addRoof() {
    var last = s.roofs[s.roofs.length - 1];
    var gap = s.roofs.length < 2 ? 0 : K.rand(70, 110 + Math.min(s.speed - 300, 220) * 0.45);
    var y = last ? K.clamp(last.y + K.rand(-70, 60), 210, H - 70) : 320;
    var w = K.rand(220, 480);
    var x = last ? last.x + last.w + gap : -50;
    s.roofs.push({ x: x, w: w, y: y, col: K.pick(["#3b3f5c", "#44486a", "#34384f", "#4b4060"]) });
    if (gap > 80) for (var c = 0; c < 3; c++) s.coins.push({ x: x - gap / 2 - 30 + c * 30, y: Math.min(y, last ? last.y : y) - 90 - Math.sin((c / 2) * Math.PI) * 30, got: false });
    if (Math.random() < 0.5) for (var k = 0; k < 4; k++) s.coins.push({ x: x + 60 + k * 34, y: y - 40, got: false });
  }
  function jump() {
    if (s.ground || s.coyote > 0) { s.vy = -560; s.ground = false; s.coyote = 0; s.hold = 0.22; K.sfx("jump"); }
  }
  var game = {
    title: "Rooftop Run", size: [W, H], bg: ["#ff9a76", "#5b3a7a"], accent: "#ff6f61",
    how: "Tap or press Space to jump. Hold for a higher jump.",
    init: function () {
      s = { roofs: [], coins: [], y: 320, vy: 0, ground: true, coyote: 0, hold: 0, speed: 300, dist: 0, coinN: 0, held: false, dead: false, anim: 0 };
      while (s.roofs.length < 6) addRoof();
    },
    cont: function () {
      s.dead = false;
      var r = s.roofs.find(function (q) { return q.x + q.w > RX + 60; });
      if (r) { var shift = r.x - RX + 40; if (shift > 0) { s.roofs.forEach(function (q) { q.x -= shift; }); s.coins.forEach(function (q) { q.x -= shift; }); } s.y = r.y; }
      s.vy = 0; s.ground = true;
    },
    update: function (dt) {
      if (s.dead) return;
      s.speed = Math.min(300 + s.dist / 40, 620);
      var dx = s.speed * dt; s.dist += dx; s.anim += dt * s.speed / 40;
      s.roofs.forEach(function (r) { r.x -= dx; }); s.coins.forEach(function (c) { c.x -= dx; });
      if (s.roofs[0].x + s.roofs[0].w < -60) s.roofs.shift();
      while (s.roofs.length < 6) addRoof();
      s.coins = s.coins.filter(function (c) { return c.x > -30 && !c.got; });
      var held = s.held || K.keys[" "] || K.keys.arrowup || K.keys.w;
      if (s.hold > 0 && held && s.vy < 0) { s.hold -= dt; s.vy -= 900 * dt; }
      s.vy += 1700 * dt;
      var ny = s.y + s.vy * dt;
      var under = s.roofs.find(function (r) { return RX + 14 > r.x && RX - 14 < r.x + r.w; });
      s.coyote -= dt;
      if (under && s.vy >= 0 && s.y <= under.y + 2 && ny >= under.y) { ny = under.y; s.vy = 0; if (!s.ground) K.sfx("place"); s.ground = true; s.coyote = 0.1; }
      else { if (s.ground) s.coyote = 0.1; s.ground = false; }
      s.y = ny;
      // Running face-first into a taller roof.
      s.roofs.forEach(function (r) { if (!s.dead && r.x > RX - 10 && r.x < RX + 16 && s.y > r.y + 8) die(); });
      s.coins.forEach(function (c) { if (!c.got && Math.abs(c.x - RX) < 22 && Math.abs(c.y - (s.y - 26)) < 30) { c.got = true; s.coinN++; K.sfx("coin"); } });
      if (s.y > H + 60) die();
    },
    draw: function (c) {
      if (!K.bgArt()) {
        K.circle(W * 0.78, 110, 46, "rgba(255,236,170,.9)");
        sky.forEach(function (b) { var x = ((b.x - s.dist * 0.2) % (W + 60) + W + 60) % (W + 60) - 40; K.rr(x, H - 90 - b.h, b.w, b.h + 90, 2, "rgba(60,40,90,.55)"); });
      }
      s.roofs.forEach(function (r) {
        if (K.img("roof")) { for (var x = r.x; x < r.x + r.w; x += 128) { var w = Math.min(128, r.x + r.w - x); c.drawImage(K.img("roof"), 0, 0, (K.img("roof").width * w) / 128, K.img("roof").height, x, r.y, w, 64); } K.rr(r.x, r.y + 60, r.w, H, 0, r.col); return; }
        K.rr(r.x, r.y, r.w, H - r.y + 20, 0, r.col);
        K.rr(r.x - 4, r.y - 8, r.w + 8, 12, 3, K.shade(r.col, 0.25));
        for (var wy = r.y + 24; wy < H; wy += 36) for (var wx = r.x + 18; wx < r.x + r.w - 24; wx += 40) K.rr(wx, wy, 18, 20, 2, (wx * 7 + wy) % 5 < 2 ? "rgba(255,220,120,.75)" : "rgba(20,20,40,.5)");
        if (r.w > 300) { K.rr(r.x + r.w * 0.6, r.y - 30, 26, 30, 2, K.shade(r.col, 0.1)); }
      });
      s.coins.forEach(function (cn) { if (!K.spr("coin", cn.x, cn.y, 20, 20)) { K.glow("#ffd166", 8); K.circle(cn.x, cn.y, 9, "#ffd166", "#b8860b", 2); K.noGlow(); } });
      if (!s.dead || Math.floor(K.t * 10) % 2) {
        var by = s.y - 30, leg = s.ground ? Math.sin(s.anim) * 10 : 6;
        if (!K.spr("runner", RX, s.y - 32, 40, 54)) {
          K.line(RX, by + 12, RX - leg, s.y, "#1b1f2a", 5); K.line(RX, by + 12, RX + leg, s.y, "#1b1f2a", 5);
          K.rr(RX - 9, by - 10, 18, 24, 7, "#ff6f61");
          K.line(RX, by - 2, RX + 12, by + 6 - leg * 0.5, "#ffcf9e", 4); K.line(RX, by - 2, RX - 10, by + 8 + leg * 0.5, "#ffcf9e", 4);
          K.circle(RX + 2, by - 18, 9, "#ffcf9e"); K.rr(RX - 7, by - 28, 16, 7, 3, "#1b1f2a");
        }
      }
      K.text(Math.floor(s.dist / 10) + " m", 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("● " + s.coinN, 16, 58, { size: 18, align: "left", color: "#ffd166" });
    },
    down: function () { s.held = true; jump(); },
    up: function () { s.held = false; },
    key: function (k, d) { if (d && (k === " " || k === "arrowup" || k === "w")) jump(); },
  };
  function die() { if (s.dead) return; s.dead = true; K.sfx("lose"); K.shake(10); setTimeout(function () { K.over(Math.floor(s.dist / 10) + s.coinN * 10); }, 350); }
  K.start(game);
})();
