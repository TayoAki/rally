(function () {
  var W = 800, H = 450, GY = H - 80, S = 40, PX = 180, s;
  // Obstacle patterns, in cells: [type, dx, height(rows above ground)]  type: s=spike b=block
  var PATS = [
    [["s", 0, 0]], [["s", 0, 0], ["s", 1, 0]], [["b", 0, 0], ["s", 3, 0]], [["b", 0, 0], ["b", 1, 0], ["b", 1, 1], ["s", 2, 0], ["s", 3, 0]],
    [["s", 0, 0], ["s", 1, 0], ["s", 2, 0]], [["b", 0, 0], ["b", 2, 1], ["b", 4, 2], ["s", 1, 0], ["s", 3, 0], ["s", 5, 0]],
    [["b", 0, 1], ["s", 0, 0], ["s", 1, 0], ["s", 2, 0]], [["b", 0, 0], ["s", 1, 0], ["b", 2, 0], ["s", 3, 0], ["b", 4, 0]],
  ];
  function addPattern() {
    var hard = Math.min(PATS.length, 2 + Math.floor(s.dist / 1500));
    var p = PATS[K.ri(0, hard - 1)], x0 = s.nextX;
    p.forEach(function (o) { s.obs.push({ t: o[0], x: x0 + o[1] * S, y: GY - (o[2] + 1) * S }); });
    var w = Math.max.apply(null, p.map(function (o) { return o[1]; })) + 1;
    s.nextX = x0 + w * S + K.rand(5, 9) * S * (1 - Math.min(s.dist / 20000, 0.35));
  }
  function jump() { if (s.ground && !s.dead) { s.vy = -720; s.ground = false; s.spin += Math.PI / 2; K.sfx("jump", 1.1); } }
  var game = {
    title: "Spike Jump", size: [W, H], bg: ["#3a1c71", "#1a0a3a"], accent: "#ffd166",
    how: "Tap, click or press Space to jump. Hold to keep jumping.",
    init: function () {
      s = { obs: [], y: GY - S, vy: 0, ground: true, rot: 0, spin: 0, dist: 0, nextX: W + 200, dead: false, held: false, hue: 260, att: 1 };
      while (s.nextX < W * 3) addPattern();
    },
    cont: function () {
      s.dead = false; s.y = GY - S; s.vy = 0; s.ground = true;
      s.obs = s.obs.filter(function (o) { return o.x > PX + 300; });
    },
    update: function (dt) {
      if (s.dead) return;
      var sp = 380 + Math.min(s.dist / 60, 140), dx = sp * dt;
      s.dist += dx; s.nextX -= dx; s.hue = 260 + Math.sin(s.dist / 2000) * 60;
      s.obs.forEach(function (o) { o.x -= dx; });
      s.obs = s.obs.filter(function (o) { return o.x > -S; });
      while (s.nextX < W * 2.5) addPattern();
      if ((s.held || K.keys[" "] || K.keys.arrowup || K.keys.w) && s.ground) jump();
      var oy = s.y; s.vy += 2600 * dt; s.y += s.vy * dt;
      var floor = GY - S;
      s.obs.forEach(function (o) {
        if (o.t !== "b") return;
        if (PX + S > o.x + 4 && PX < o.x + S - 4 && oy + S <= o.y + 6 && s.y + S >= o.y) floor = Math.min(floor, o.y - S);
      });
      if (s.y >= floor) { s.y = floor; s.vy = 0; if (!s.ground) { s.rot = s.spin; } s.ground = true; } else if (s.y < floor - 1) s.ground = false;
      if (!s.ground) s.rot += (s.spin - s.rot) * Math.min(1, dt * 14);
      s.obs.forEach(function (o) {
        if (s.dead) return;
        if (o.t === "s") {
          if (PX + S - 10 > o.x + 10 && PX + 10 < o.x + S - 10 && s.y + S > o.y + 14) die();
        } else if (PX + S > o.x + 6 && PX < o.x + S - 6 && s.y + S > o.y + 10 && s.y < o.y + S - 4) die();
      });
    },
    draw: function (c) {
      if (!K.bgArt()) {
        c.fillStyle = K.grad(0, 0, 0, H, [K.hsl(s.hue, 60, 30), K.hsl(s.hue + 30, 60, 12)]); c.fillRect(0, 0, W, H);
        for (var i = 0; i < 8; i++) { var x = ((i * 160 - s.dist * 0.15) % (W + 160) + W + 160) % (W + 160) - 80; K.rr(x, 120 + (i % 3) * 40, 80, 80, 6, "rgba(255,255,255,.04)"); }
      }
      K.rr(0, GY, W, H - GY, 0, K.hsl(s.hue + 10, 50, 18));
      K.line(0, GY, W, GY, K.hsl(s.hue, 90, 70), 3);
      s.obs.forEach(function (o) {
        if (o.t === "s") { if (!K.spr("spike", o.x + S / 2, o.y + S / 2, S, S)) { K.glow("#fff", 6); K.poly([o.x + 4, o.y + S, o.x + S / 2, o.y + 4, o.x + S - 4, o.y + S], "#10131c", "#fff", 2.5); K.noGlow(); } }
        else if (!K.spr("block", o.x + S / 2, o.y + S / 2, S, S)) { K.rr(o.x + 1, o.y + 1, S - 2, S - 2, 4, "rgba(10,10,30,.85)", K.hsl(s.hue, 90, 75), 2.5); K.rr(o.x + 10, o.y + 10, S - 20, S - 20, 2, null, K.hsl(s.hue, 90, 75, 0.4), 2); }
      });
      if (!s.dead) {
        if (!K.spr("cube", PX + S / 2, s.y + S / 2, S, S, { rot: s.rot })) {
          c.save(); c.translate(PX + S / 2, s.y + S / 2); c.rotate(s.rot);
          K.glow("#ffd166", 12); K.rr(-S / 2, -S / 2, S, S, 5, "#ffd166", "#fff", 2.5); K.noGlow();
          K.rr(-12, -10, 9, 9, 2, "#10131c"); K.rr(4, -10, 9, 9, 2, "#10131c"); K.rr(-10, 6, 20, 5, 2, "#10131c");
          c.restore();
        }
        if (s.ground && Math.random() < 0.6) K.burst(PX, GY - 2, K.hsl(s.hue, 90, 75), 1, 60, 2);
      }
      K.text(Math.floor(s.dist / 10) + "", 20, 30, { size: 28, align: "left", weight: 900 });
      K.text("Attempt " + s.att, W / 2, 30, { size: 16, color: "rgba(255,255,255,.6)" });
    },
    down: function () { s.held = true; jump(); },
    up: function () { s.held = false; },
    key: function (k, d) { if (d && (k === " " || k === "arrowup" || k === "w")) jump(); },
  };
  function die() {
    s.dead = true; K.sfx("boom", 1.2); K.shake(12); K.burst(PX + S / 2, s.y + S / 2, "#ffd166", 30, 300, 5);
    setTimeout(function () { K.over(Math.floor(s.dist / 10)); }, 500);
  }
  K.start(game);
})();
