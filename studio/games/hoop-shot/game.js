(function () {
  var W = 540, H = 720, BX = W / 2, BY = H - 120, HY = 250, RIM = 44, BR = 18, G = 1700, s, sw = null;
  function reset() { s.ball = { x: BX, y: BY, vx: 0, vy: 0, live: false, scored: false, rimHit: false, t: 0 }; }
  var game = {
    title: "Hoop Shot", size: [W, H], bg: ["#ffb26b", "#7a3f8f"], accent: "#ff8a3d",
    how: "Swipe up from the ball to shoot. 60 seconds on the clock.",
    init: function () {
      s = { score: 0, left: 60, hx: W / 2, hv: 0, streak: 0, made: 0 };
      reset();
      if (K.thumb) { s.ball.x = W / 2 - 10; s.ball.y = HY - 60; }
    },
    update: function (dt) {
      s.left -= dt;
      if (s.left <= 0 && !s.ball.live) return K.over(s.score, { msg: s.made + " baskets" });
      if (s.made >= 10) { if (!s.hv) s.hv = 90; s.hx += s.hv * dt * (1 + Math.min(s.made - 10, 20) * 0.05); if (s.hx < 90 || s.hx > W - 90) s.hv *= -1; s.hx = K.clamp(s.hx, 90, W - 90); }
      var b = s.ball;
      if (!b.live) return;
      b.t += dt;
      for (var st = 0; st < 4; st++) {
        var d = dt / 4, oy = b.y;
        b.vy += G * d; b.x += b.vx * d; b.y += b.vy * d;
        [-RIM, RIM].forEach(function (off) {
          var rx = s.hx + off, ry = HY, dd = K.dist(b.x, b.y, rx, ry);
          if (dd < BR + 5 && b.vy > -200) {
            var nx = (b.x - rx) / dd, ny = (b.y - ry) / dd, dot = b.vx * nx + b.vy * ny;
            if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.x = rx + nx * (BR + 5); b.y = ry + ny * (BR + 5); b.rimHit = true; K.sfx("tick", 0.6); }
          }
        });
        if (!b.scored && oy < HY && b.y >= HY && Math.abs(b.x - s.hx) < RIM - 4) {
          b.scored = true; s.made++; s.streak++;
          var swish = !b.rimHit, pts = (swish ? 3 : 2) + (s.made > 10 ? 1 : 0) + Math.min(s.streak - 1, 5);
          s.score += pts; s.net = 0.4;
          K.sfx(swish ? "win" : "coin"); K.pop((swish ? "Swish! " : "") + "+" + pts, s.hx, HY - 70, swish ? "#ffd166" : "#fff", 28);
          K.burst(s.hx, HY + 20, "#ffd166", 14, 180, 3);
        }
        if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx) * 0.6; }
      }
      if (b.y > H + 40 || (b.vy > 0 && b.y > BY + 40)) { if (!b.scored) s.streak = 0; reset(); }
      if (s.net) s.net = Math.max(0, s.net - dt);
    },
    draw: function (c) {
      if (!K.bgArt()) {
        K.rr(0, H - 200, W, 200, 0, "#c9844a"); for (var p = 0; p < 8; p++) K.line(p * 70, H - 200, p * 70 - 60, H, "rgba(0,0,0,.12)", 3);
        K.line(0, H - 200, W, H - 200, "#fff", 4);
      }
      var b = s.ball, sc = b.live ? K.lerp(1.45, 1, Math.min(1, (BY - b.y) / (BY - HY))) : 1.45;
      function hoopBack() {
        if (K.spr("hoop", s.hx, HY - 40, 160, 120)) return;
        K.rr(s.hx - 80, HY - 120, 160, 100, 6, "rgba(255,255,255,.92)", "#c6cbd6", 3); K.rr(s.hx - 30, HY - 80, 60, 44, 2, null, "#ff5c6c", 4);
        K.rr(s.hx - 3, HY - 20, 6, 20, 2, "#8a92a6");
      }
      function rimFront() {
        K.line(s.hx - RIM, HY, s.hx + RIM, HY, "#ff5c3a", 6);
        var sway = s.net ? Math.sin(s.net * 30) * 4 : 0;
        for (var i = 0; i <= 6; i++) { var x1 = s.hx - RIM + (i * 2 * RIM) / 6, x2 = s.hx - RIM * 0.6 + (i * 1.2 * RIM) / 6 + sway; K.line(x1, HY + 2, x2, HY + 52, "rgba(255,255,255,.85)", 2); }
        for (var j = 1; j <= 3; j++) { var w = RIM * (1 - j * 0.13); K.line(s.hx - w + sway * j / 3, HY + j * 15, s.hx + w + sway * j / 3, HY + j * 15, "rgba(255,255,255,.7)", 1.5); }
      }
      function ball() {
        if (!K.spr("ball", b.x, b.y, BR * 2 * sc, BR * 2 * sc, { rot: b.t * 8 })) {
          K.ball(b.x, b.y, BR * sc, "#ff8a3d");
          c.save(); c.translate(b.x, b.y); c.rotate(b.t * 8); c.strokeStyle = "rgba(60,30,10,.7)"; c.lineWidth = 2;
          c.beginPath(); c.arc(0, 0, BR * sc, 0, Math.PI * 2); c.moveTo(-BR * sc, 0); c.lineTo(BR * sc, 0); c.moveTo(0, -BR * sc); c.lineTo(0, BR * sc); c.stroke(); c.restore();
        }
      }
      hoopBack();
      var behind = b.live && b.vy > 0 && b.y > HY - 10 && b.y < HY + 70 && Math.abs(b.x - s.hx) < RIM + 10;
      if (behind) { ball(); rimFront(); } else { rimFront(); ball(); }
      if (sw && !b.live) { K.line(sw.x, sw.y, K.ptr.x, K.ptr.y, "rgba(255,255,255,.5)", 4); }
      K.text(String(s.score), 20, 34, { size: 32, align: "left", weight: 900 });
      K.text(Math.ceil(Math.max(0, s.left)) + "s", W / 2, 34, { size: 28, weight: 900, color: s.left < 10 ? "#ffd166" : "#fff" });
      if (s.streak > 1) K.text("🔥 x" + s.streak, W - 70, 70, { size: 20 });
      if (!b.live && K.state === "play" && s.made === 0) K.text("Swipe up!", W / 2, BY - 80, { size: 22, color: "rgba(255,255,255,.8)" });
    },
    down: function (x, y) { if (!s.ball.live) sw = { x: x, y: y, t: K.t }; },
    up: function (x, y) {
      if (!sw || s.ball.live) { sw = null; return; }
      var dx = x - sw.x, dy = y - sw.y, dt = Math.max(0.05, K.t - sw.t); sw = null;
      if (dy > -30 || s.left <= 0) return;
      var b = s.ball, pw = K.clamp(-dy / 210, 0.55, 1.32); void dt;
      b.vy = -900 * pw; b.vx = K.clamp(dx * 1.6, -420, 420); b.live = true; b.rimHit = false;
      b.vy = K.clamp(b.vy, -1250, -650);
      K.sfx("swish");
    },
  };
  K.start(game);
})();
