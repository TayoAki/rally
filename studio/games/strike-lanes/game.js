(function () {
  var W = 540, H = 720, LX = 150, LW = 240, BY = H - 90, PR = 10, BR = 17, s, sw = null;
  function rackPins(keep) {
    var pins = [], n = 0;
    for (var r = 0; r < 4; r++) for (var i = 0; i <= r; i++) { pins.push({ x: W / 2 + (i - r / 2) * 40, y: 150 - r * 34, vx: 0, vy: 0, down: keep ? keep[n] : false, id: n }); n++; }
    return pins;
  }
  function newBall() { s.ball = { x: W / 2, y: BY, vx: 0, vy: 0, spin: 0, rolling: false, gutter: false }; s.settle = 0; }
  function scoreCard(rolls) {
    var total = 0, i = 0, frames = [];
    for (var f = 0; f < 10; f++) {
      if (rolls[i] == null) break;
      if (rolls[i] === 10) { if (rolls[i + 2] == null) { frames.push(null); break; } total += 10 + rolls[i + 1] + rolls[i + 2]; i += 1; }
      else if (rolls[i + 1] == null) { frames.push(null); break; }
      else if (rolls[i] + rolls[i + 1] === 10) { if (rolls[i + 2] == null) { frames.push(null); break; } total += 10 + rolls[i + 2]; i += 2; }
      else { total += rolls[i] + rolls[i + 1]; i += 2; }
      frames.push(total);
    }
    return frames;
  }
  function finishRoll() {
    var downNow = s.pins.filter(function (p) { return p.down; }).length, knocked = downNow - s.downBefore;
    s.rolls.push(knocked); s.downBefore = downNow;
    var f = s.frame, ballInFrame = s.ballN;
    var strike = ballInFrame === 0 && knocked === 10, spare = ballInFrame === 1 && downNow === 10;
    s.msg = strike ? "STRIKE!" : spare ? "Spare!" : knocked === 0 ? "Gutter…" : knocked + " pins";
    K.sfx(strike || spare ? "win" : knocked ? "coin" : "bad"); s.msgT = 1.3;
    if (f < 9) {
      if (strike || ballInFrame === 1) { s.frame++; s.ballN = 0; s.pins = rackPins(); s.downBefore = 0; }
      else s.ballN = 1;
    } else {
      s.ballN++;
      var r = s.rolls.slice(-s.ballN), tenthDone = (s.ballN === 2 && r[0] + r[1] < 10) || s.ballN === 3;
      if (tenthDone) { var fr = scoreCard(s.rolls); s.done = fr[fr.length - 1]; return; }
      if (downNow === 10) { s.pins = rackPins(); s.downBefore = 0; }
    }
    s.pins.forEach(function (p) { if (p.down) p.gone = true; });
    newBall();
  }
  var game = {
    title: "Strike Lanes", size: [W, H], bg: "#2a2030", accent: "#ff5c6c",
    how: "Drag the ball sideways to line up, then swipe up to bowl. Curve your swipe for spin.",
    init: function () {
      s = { frame: 0, ballN: 0, rolls: [], pins: rackPins(), downBefore: 0, msg: null, msgT: 0, done: null };
      newBall();
    },
    update: function (dt) {
      if (s.done != null) { s.msgT -= dt; if (s.msgT <= -0.6) return K.over(s.done, { win: s.done >= 150, msg: "Final score " + s.done }); return; }
      s.msgT -= dt;
      var b = s.ball;
      if (b.rolling) {
        for (var st = 0; st < 5; st++) {
          var d = dt / 5;
          if (!b.gutter) { b.vx += b.spin * d; }
          b.x += b.vx * d; b.y += b.vy * d;
          if (!b.gutter && (b.x < LX + 4 || b.x > LX + LW - 4)) { b.gutter = true; b.vx = 0; b.x = b.x < W / 2 ? LX - 14 : LX + LW + 14; K.sfx("swish", 0.6); }
          s.pins.forEach(function (p) {
            if (p.gone) return;
            if (!b.gutter) {
              var dx = p.x - b.x, dy = p.y - b.y, dd = Math.hypot(dx, dy);
              if (dd < PR + BR && dd > 0) { var nx = dx / dd, ny = dy / dd, rel = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny; if (rel > 0) { p.vx += nx * rel * 1.5; p.vy += ny * rel * 1.5; b.vx -= nx * rel * 0.12; b.vy -= ny * rel * 0.12; if (!p.down) { p.down = true; K.sfx("hit", 1.3 + Math.random() * 0.4); } } }
            }
          });
          for (var i = 0; i < s.pins.length; i++) for (var j = i + 1; j < s.pins.length; j++) {
            var A = s.pins[i], B = s.pins[j]; if (A.gone || B.gone) continue;
            var ddx = B.x - A.x, ddy = B.y - A.y, ds = Math.hypot(ddx, ddy);
            if (ds < PR * 2 && ds > 0) {
              var mx = ddx / ds, my = ddy / ds, rv = (A.vx - B.vx) * mx + (A.vy - B.vy) * my;
              if (rv > 0) { A.vx -= mx * rv * 0.9; A.vy -= my * rv * 0.9; B.vx += mx * rv * 0.9; B.vy += my * rv * 0.9; if (Math.abs(rv) > 30) { A.down = true; B.down = true; } }
              var push = (PR * 2 - ds) / 2; A.x -= mx * push; A.y -= my * push; B.x += mx * push; B.y += my * push;
            }
          }
        }
        s.pins.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.15, dt); p.vy *= Math.pow(0.15, dt); if (p.x < LX - 10 || p.x > LX + LW + 10 || p.y < 20) p.down = true; });
        if (b.y < 30) { s.settle += dt; b.vy = 0; b.vx = 0; b.y = 30; }
        if (s.settle > 0.9 || (b.y <= 30 && s.pins.every(function (p) { return Math.hypot(p.vx, p.vy) < 10; }) && s.settle > 0.4)) { b.rolling = false; finishRoll(); }
      }
    },
    draw: function (c) {
      if (!K.bgArt("lane")) {
        K.rr(LX - 30, 0, LW + 60, H, 0, "#1c1622"); K.rr(LX - 24, 0, 20, H, 10, "#111"); K.rr(LX + LW + 4, 0, 20, H, 10, "#111");
        K.rr(LX, 0, LW, H, 0, K.grad(LX, 0, LX + LW, 0, ["#d9a86c", "#e8c08a", "#d9a86c"]));
        for (var bl = 1; bl < 12; bl++) K.line(LX + bl * (LW / 12), 0, LX + bl * (LW / 12), H, "rgba(120,70,30,.15)", 1);
        for (var ar = 0; ar < 7; ar++) { var ax = LX + 30 + ar * 30; K.poly([ax, 440, ax - 6, 456, ax + 6, 456], "#8a5a33"); }
        K.line(LX, BY - 60, LX + LW, BY - 60, "rgba(120,70,30,.5)", 2);
      }
      s.pins.forEach(function (p) {
        if (p.gone) return;
        c.globalAlpha = p.down ? 0.45 : 1;
        if (!K.spr("pin", p.x, p.y, PR * 2.4, PR * 2.4, { rot: p.down ? 1.2 : 0 })) { K.circle(p.x, p.y, PR, "#fafafa", "#c9c9c9", 1.5); K.circle(p.x, p.y, PR * 0.45, "#ff5c6c"); }
        c.globalAlpha = 1;
      });
      var b = s.ball;
      if (!K.spr("ball", b.x, b.y, BR * 2.2, BR * 2.2, { rot: b.y / 20 })) { K.ball(b.x, b.y, BR, "#3c4ad6"); K.circle(b.x - 4, b.y - 6, 2.5, "#10131c"); K.circle(b.x + 4, b.y - 6, 2.5, "#10131c"); K.circle(b.x, b.y - 1, 2.5, "#10131c"); }
      if (sw && sw.pts.length > 1) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 4; c.beginPath(); sw.pts.forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](q.x, q.y); }); c.stroke(); }
      var fr = scoreCard(s.rolls);
      K.rr(4, 4, W - 8, 52, 8, "rgba(0,0,0,.55)");
      for (var f = 0; f < 10; f++) {
        var x = 8 + f * 52.6; K.rr(x, 8, 50, 44, 4, f === s.frame && s.done == null ? "rgba(255,92,108,.3)" : "rgba(255,255,255,.06)");
        K.text(String(f + 1), x + 6, 16, { size: 9, align: "left", color: "rgba(255,255,255,.5)", shadow: false });
        if (fr[f] != null) K.text(String(fr[f]), x + 25, 38, { size: 15, weight: 900, shadow: false });
      }
      K.text("Frame " + Math.min(10, s.frame + 1) + " · Ball " + (s.ballN + 1), W / 2, H - 22, { size: 15, color: "rgba(255,255,255,.7)" });
      if (s.msgT > 0 && s.msg) K.text(s.msg, W / 2, H / 2 - 40, { size: 46, weight: 900, color: s.msg === "STRIKE!" ? "#ffd166" : "#fff", stroke: "#1c1622", lw: 6 });
    },
    down: function (x, y) { if (!s.ball.rolling && s.done == null) sw = { pts: [{ x: x, y: y, t: K.t }], sx: s.ball.x }; },
    move: function (x, y, d) {
      if (!d || !sw) return;
      sw.pts.push({ x: x, y: y, t: K.t });
      var p0 = sw.pts[0];
      if (Math.abs(y - p0.y) < 30) s.ball.x = K.clamp(sw.sx + (x - p0.x), LX + BR, LX + LW - BR);
    },
    up: function () {
      if (!sw) return; var p = sw.pts; sw = null;
      var a = p[0], z = p[p.length - 1], dy = z.y - a.y;
      if (dy > -60) return;
      var tail = p.filter(function (q) { return z.t - q.t < 0.18; })[0] || a, dt = Math.max(0.03, z.t - tail.t);
      var speed = K.clamp(-(z.y - tail.y) / dt, 600, 1700), m = p[Math.floor(p.length / 2)];
      var b = s.ball; b.vy = -speed * 0.75; b.vx = K.clamp((z.x - a.x) / Math.max(1, -dy) * speed * 0.35, -120, 120);
      b.spin = K.clamp((m.x - (a.x + z.x) / 2) * -2.2, -220, 220);
      b.rolling = true; K.sfx("swish", 0.5);
    },
    key: function (k, d) {
      if (!d || s.ball.rolling) return;
      if (k === "arrowleft") s.ball.x = Math.max(LX + BR, s.ball.x - 8);
      if (k === "arrowright") s.ball.x = Math.min(LX + LW - BR, s.ball.x + 8);
      if (k === " " || k === "arrowup") { s.ball.vy = -1050; s.ball.vx = 0; s.ball.spin = 0; s.ball.rolling = true; K.sfx("swish", 0.5); }
    },
  };
  K.start(game);
})();
