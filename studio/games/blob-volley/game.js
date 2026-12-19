(function () {
  var W = 800, H = 500, GY = 440, BR = 42, R = 17, NET = { x: W / 2 - 6, w: 12, top: GY - 110 }, G = 850, s, hold = { l: false, r: false, j: false };
  function blob(x, col) { return { x: x, y: GY, vx: 0, vy: 0, col: col }; }
  function serve(side) { s.ball = { x: side < 0 ? 200 : 600, y: 180, vx: 0, vy: 0 }; s.wait = 0.8; }
  function moveBlob(b, dir, jump, dt, minX, maxX) {
    b.vx = dir * 330;
    if (jump && b.y >= GY) b.vy = -560;
    b.vy += G * 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y > GY) { b.y = GY; b.vy = 0; }
    b.x = K.clamp(b.x, minX + BR, maxX - BR);
  }
  function hitBlob(b) {
    var ball = s.ball, dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy);
    if (d < BR + R && ball.y < b.y + 4 && d > 0) {
      var nx = dx / d, ny = dy / d; ball.x = b.x + nx * (BR + R); ball.y = b.y + ny * (BR + R);
      var rel = (ball.vx - b.vx) * nx + (ball.vy - b.vy) * ny;
      if (rel < 0) { ball.vx -= 1.9 * rel * nx; ball.vy -= 1.9 * rel * ny; ball.vx += b.vx * 0.3; ball.vy += Math.min(0, b.vy) * 0.3; }
      var sp = Math.hypot(ball.vx, ball.vy); if (sp < 380) { ball.vx = (ball.vx / (sp || 1)) * 380; ball.vy = (ball.vy / (sp || 1)) * 380; } if (sp > 900) { ball.vx *= 900 / sp; ball.vy *= 900 / sp; }
      K.sfx("pop", 0.8);
    }
  }
  function predictLanding() {
    var b = { x: s.ball.x, y: s.ball.y, vx: s.ball.vx, vy: s.ball.vy };
    for (var i = 0; i < 240; i++) { b.vy += G * 0.016; b.x += b.vx * 0.016; b.y += b.vy * 0.016; if (b.x < R) b.vx = Math.abs(b.vx); if (b.x > W - R) b.vx = -Math.abs(b.vx); if (b.y > GY - BR) break; }
    return b.x;
  }
  var game = {
    title: "Blob Volley", size: [W, H], bg: ["#6fc3ff", "#e9f6ff"], accent: "#ff8a3d",
    how: "A/D to move, W to jump (P2: arrows). Touch: hold left/right, tap the top half to jump.",
    modes: [{ id: "ai", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function (mode) { s = { mode: mode || "ai", L: blob(200, "#ff5c6c"), Rb: blob(600, "#3c7cff"), ls: 0, rs: 0, wait: 0 }; serve(Math.random() < 0.5 ? -1 : 1); },
    update: function (dt) {
      var ldir = (K.keys.d ? 1 : 0) - (K.keys.a ? 1 : 0), ljump = K.keys.w;
      if (s.mode === "ai") { ldir += (K.keys.arrowright ? 1 : 0) - (K.keys.arrowleft ? 1 : 0); ljump = ljump || K.keys.arrowup || K.keys[" "]; }
      ldir += (hold.r ? 1 : 0) - (hold.l ? 1 : 0); ljump = ljump || hold.j;
      moveBlob(s.L, K.clamp(ldir, -1, 1), ljump, dt, 0, NET.x);
      var rdir = 0, rjump = false;
      if (s.mode === "pvp") { rdir = (K.keys.arrowright ? 1 : 0) - (K.keys.arrowleft ? 1 : 0); rjump = K.keys.arrowup; }
      else {
        var land = predictLanding(), target = land > NET.x ? land + 14 : 600, lvl = Math.min(s.ls + s.rs, 10);
        if (Math.abs(target - s.Rb.x) > 8) rdir = target > s.Rb.x ? 1 : -1;
        rdir *= 0.7 + lvl * 0.03;
        rjump = s.ball.x > NET.x && Math.abs(s.ball.x - s.Rb.x) < 60 && s.ball.y > GY - 230 && s.ball.vy > 0 && Math.random() < 0.35 + lvl * 0.03;
      }
      moveBlob(s.Rb, rdir, rjump, dt, NET.x + NET.w, W);
      if (s.wait > 0) { s.wait -= dt; return; }
      var b = s.ball;
      for (var st = 0; st < 4; st++) {
        var d = dt / 4;
        b.vy += G * d; b.x += b.vx * d; b.y += b.vy * d;
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
        if (b.y > NET.top - R && b.x + R > NET.x && b.x - R < NET.x + NET.w) {
          if (b.y < NET.top) { b.vy = -Math.abs(b.vy) * 0.8; b.y = NET.top - R; } else { b.vx = b.x < W / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); b.x = b.x < W / 2 ? NET.x - R : NET.x + NET.w + R; }
          K.sfx("tick");
        }
        hitBlob(s.L); hitBlob(s.Rb);
        if (b.y > GY - R + 4) {
          var leftLost = b.x < W / 2;
          if (leftLost) s.rs++; else s.ls++;
          K.sfx(leftLost && s.mode === "ai" ? "bad" : "coin"); K.burst(b.x, GY, "#ffe9a8", 20, 200, 3);
          if (s.ls >= 7 || s.rs >= 7) {
            if (s.mode === "pvp") return K.over(Math.max(s.ls, s.rs) * 100, { win: true, msg: (s.ls > s.rs ? "Red" : "Blue") + " wins!" });
            return K.over(s.ls * 100 + (s.ls > s.rs ? 500 : 0), { win: s.ls > s.rs, msg: (s.ls > s.rs ? "You win " : "Computer wins ") + Math.max(s.ls, s.rs) + "–" + Math.min(s.ls, s.rs) });
          }
          serve(leftLost ? 1 : -1); return;
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) { K.circle(690, 80, 40, "#fff2a8"); K.rr(0, GY - 6, W, H - GY + 6, 0, "#f3d58a"); K.rr(0, GY - 6, W, 6, 0, "#e3c06a"); }
      K.rr(NET.x, NET.top, NET.w, GY - NET.top, 3, "#f4f4f4", "#8a92a6", 2);
      [s.L, s.Rb].forEach(function (b, i) {
        var squash = b.y < GY ? 1.08 : 1;
        if (K.spr("blob", b.x, b.y - 30, BR * 2.2, BR * 1.5)) { c.globalCompositeOperation = "multiply"; K.rr(b.x - BR, b.y - BR, BR * 2, BR, BR, b.col); c.globalCompositeOperation = "source-over"; return; }
        c.save(); c.translate(b.x, b.y); c.scale(1 / squash, squash);
        c.beginPath(); c.arc(0, 0, BR, Math.PI, 0); c.closePath(); c.fillStyle = b.col; c.fill(); c.strokeStyle = K.shade(b.col, -0.3); c.lineWidth = 3; c.stroke();
        var look = Math.atan2(s.ball.y - (b.y - 24), s.ball.x - (b.x + (i ? -12 : 12)));
        K.circle(i ? -12 : 12, -24, 9, "#fff"); K.circle((i ? -12 : 12) + Math.cos(look) * 4, -24 + Math.sin(look) * 4, 4, "#10131c");
        c.restore();
      });
      var ball = s.ball;
      if (!K.spr("ball", ball.x, ball.y, R * 2.2, R * 2.2, { rot: ball.x / 30 })) {
        K.ball(ball.x, ball.y, R, "#ffffff");
        c.save(); c.translate(ball.x, ball.y); c.rotate(ball.x / 30); for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, R - 1, (k * 2 * Math.PI) / 3, (k * 2 * Math.PI) / 3 + 1); c.lineTo(0, 0); c.closePath(); c.fillStyle = ["#ff5c6c", "#ffd166", "#3c7cff"][k]; c.fill(); } c.restore();
      }
      if (ball.y < 0) K.poly([ball.x, 6, ball.x - 8, 18, ball.x + 8, 18], "#fff");
      K.text(String(s.ls), W / 2 - 70, 50, { size: 54, weight: 900, color: "#ff5c6c", stroke: "#fff", lw: 5 });
      K.text(String(s.rs), W / 2 + 70, 50, { size: 54, weight: 900, color: "#3c7cff", stroke: "#fff", lw: 5 });
    },
    down: function (x, y, e) { setHold(x, y, true, e); },
    move: function (x, y, d, e) { if (d) setHold(x, y, true, e); },
    up: function (x, y, e) { setHold(x, y, false, e); },
  };
  var ptr = {};
  function setHold(x, y, on, e) {
    var id = e ? e.pointerId : 0;
    if (on) ptr[id] = y < H / 2 ? "j" : x < s.L.x ? "l" : "r"; else delete ptr[id];
    hold = { l: false, r: false, j: false }; for (var k in ptr) hold[ptr[k]] = true;
  }
  K.start(game);
})();
