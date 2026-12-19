(function () {
  var W = 800, H = 600, s, stars = [], touchZone = null;
  for (var i = 0; i < 100; i++) stars.push([Math.random() * W, Math.random() * H * 0.7, Math.random() * 1.3 + 0.3]);
  function terrain() {
    var pts = [], x = 0, y = K.rand(440, 520), pads = [];
    var padAt = K.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    for (var i = 0; i <= 10; i++) {
      pts.push([x, y]);
      var isPad = padAt.indexOf(i) >= 0 && i < 10;
      var w = isPad ? [0, 0, 110, 70, 46][Math.min(4, 2 + padAt.indexOf(i))] : K.rand(40, 100);
      x += w;
      if (isPad) { pads.push({ x1: x - w, x2: x, y: y, mult: { 110: 1, 70: 2, 46: 4 }[w] }); pts.push([x, y]); }
      y = K.clamp(y + K.rand(-120, 120), 260, H - 30);
      if (x > W) break;
    }
    pts.push([W + 10, y]);
    return { pts: pts, pads: pads };
  }
  function groundY(x) {
    var p = s.t.pts;
    for (var i = 0; i < p.length - 1; i++) if (x >= p[i][0] && x <= p[i + 1][0]) return K.lerp(p[i][1], p[i + 1][1], (x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1));
    return H;
  }
  function reset(keepFuel) {
    s.t = terrain(); s.x = K.rand(120, W - 120); s.y = 60; s.vx = K.rand(-40, 40); s.vy = 0; s.a = 0; s.state = "fly";
    if (!keepFuel) s.fuel = 100;
  }
  var game = {
    title: "Moon Lander", size: [W, H], bg: ["#0b0f2a", "#1c1a3a"], accent: "#5ee38b",
    how: "Up/Space to thrust, left/right to turn. Land gently and level.",
    init: function () { s = { score: 0, lives: 3, level: 1 }; reset(); },
    cont: function () { s.lives = 1; s.fuel = Math.max(s.fuel, 60); reset(true); },
    update: function (dt) {
      if (s.state === "wait") { s.wait -= dt; if (s.wait <= 0) { if (s.lives <= 0) return K.over(s.score); reset(s.landed); s.landed = false; } return; }
      var turn = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0), thrust = K.keys.arrowup || K.keys.w || K.keys[" "];
      if (touchZone) { if (touchZone === "l") turn = -1; else if (touchZone === "r") turn = 1; else thrust = true; }
      s.a = K.clamp(s.a + turn * 2.4 * dt, -1.6, 1.6);
      s.thrusting = thrust && s.fuel > 0;
      if (s.thrusting) {
        s.vx += Math.sin(s.a) * 120 * dt; s.vy -= Math.cos(s.a) * 120 * dt; s.fuel = Math.max(0, s.fuel - 9 * dt);
        if (Math.random() < 0.7) K.burst(s.x - Math.sin(s.a) * 18, s.y + Math.cos(s.a) * 18, "#ffb347", 1, 80, 2);
        s.hum = (s.hum || 0) - dt; if (s.hum <= 0) { s.hum = 0.09; K.tone(90, 70, 0.1, "noise", 0.05); }
      }
      s.vy += 42 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 0) { s.x = 0; s.vx = Math.abs(s.vx) * 0.5; } if (s.x > W) { s.x = W; s.vx = -Math.abs(s.vx) * 0.5; }
      var gy = Math.min(groundY(s.x - 12), groundY(s.x + 12));
      if (s.y + 18 >= gy) {
        var pad = s.t.pads.find(function (p) { return s.x - 12 >= p.x1 && s.x + 12 <= p.x2; });
        var soft = s.vy < 45 && Math.abs(s.vx) < 28 && Math.abs(s.a) < 0.28;
        if (pad && soft) {
          var pts = 50 * pad.mult + Math.round(s.fuel) * 2 + Math.round((45 - s.vy) * 2);
          s.score += pts; s.level++; s.y = pad.y - 18; s.state = "wait"; s.wait = 1.6; s.landed = true;
          s.fuel = Math.min(100, s.fuel + 35);
          K.sfx("win"); K.pop("Landed! +" + pts, s.x, s.y - 50, "#5ee38b", 26);
        } else {
          s.lives--; s.state = "wait"; s.wait = 1.6; s.crash = { x: s.x, y: s.y };
          K.sfx("boom"); K.shake(16); K.burst(s.x, s.y, "#ffb347", 40, 300, 5);
          K.pop(pad ? "Too hard!" : "Missed the pad", s.x, s.y - 50, "#ff5c6c", 22);
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) { stars.forEach(function (st) { K.circle(st[0], st[1], st[2], "rgba(255,255,255,.6)"); }); K.circle(680, 110, 40, "#5d6bb0"); K.circle(668, 100, 40, "#0b0f2a"); }
      var p = s.t.pts;
      c.beginPath(); c.moveTo(0, H); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.lineTo(W, H); c.closePath();
      c.fillStyle = K.grad(0, 250, 0, H, ["#6b6f86", "#2c2e3d"]); c.fill(); c.strokeStyle = "#b9bdd3"; c.lineWidth = 2; c.stroke();
      s.t.pads.forEach(function (pd) {
        K.rr(pd.x1, pd.y - 3, pd.x2 - pd.x1, 6, 3, "#5ee38b");
        K.text("x" + pd.mult, (pd.x1 + pd.x2) / 2, pd.y + 18, { size: 14, color: "#5ee38b", weight: 900 });
      });
      if (!(s.state === "wait" && !s.landed)) {
        if (!K.spr("lander", s.x, s.y, 40, 40, { rot: s.a })) {
          c.save(); c.translate(s.x, s.y); c.rotate(s.a);
          K.line(-10, 8, -18, 18, "#cfd5e8", 2.5); K.line(10, 8, 18, 18, "#cfd5e8", 2.5); K.line(-22, 18, -14, 18, "#cfd5e8", 2.5); K.line(14, 18, 22, 18, "#cfd5e8", 2.5);
          K.rr(-12, -2, 24, 12, 3, "#8a8fa8"); K.circle(0, -8, 11, "#dfe3f2", "#8a8fa8", 2); K.circle(0, -9, 5, "#3ccfe0");
          if (s.thrusting) K.poly([-6, 10, 6, 10, 0, 24 + Math.random() * 10], "#ffb347");
          c.restore();
        }
      }
      var spd = Math.hypot(s.vx, s.vy);
      K.text(String(s.score), 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("Fuel", 16, 58, { size: 14, align: "left", color: "rgba(255,255,255,.7)" });
      K.rr(56, 51, 120, 12, 6, "rgba(255,255,255,.15)"); K.rr(56, 51, 1.2 * s.fuel, 12, 6, s.fuel < 25 ? "#ff5c6c" : "#5ee38b");
      K.text("↓ " + Math.round(s.vy), 16, 84, { size: 14, align: "left", color: s.vy < 45 ? "#5ee38b" : "#ff8a8a" });
      K.text("→ " + Math.round(Math.abs(s.vx)), 86, 84, { size: 14, align: "left", color: Math.abs(s.vx) < 28 ? "#5ee38b" : "#ff8a8a" });
      K.text("∠ " + Math.round((s.a * 180) / Math.PI) + "°", 156, 84, { size: 14, align: "left", color: Math.abs(s.a) < 0.28 ? "#5ee38b" : "#ff8a8a" });
      for (var l = 0; l < s.lives; l++) K.circle(W / 2 - 20 + l * 20, 28, 6, "#dfe3f2");
      void spd;
    },
    down: function (x) { touchZone = x < W * 0.3 ? "l" : x > W * 0.7 ? "r" : "m"; },
    move: function (x, y, d) { if (d) touchZone = x < W * 0.3 ? "l" : x > W * 0.7 ? "r" : "m"; },
    up: function () { touchZone = null; },
  };
  K.start(game);
})();
