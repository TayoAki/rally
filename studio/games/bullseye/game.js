(function () {
  var W = 800, H = 500, AX = 90, AY = 330, G = 420, TR = 70, s, aim = null;
  function newTarget() { s.tx = K.rand(600, 740); s.ty = K.rand(220, 340); s.wind = K.rand(-1, 1) * Math.min(20 + s.n * 6, 70); }
  var game = {
    title: "Bullseye", size: [W, H], bg: ["#8fd0ff", "#e6f6ff"], accent: "#ff5c6c",
    how: "Drag back to draw the bow and release to shoot. Watch the wind.",
    init: function () { s = { n: 0, score: 0, arrow: null, hits: [], ang: -0.12, pow: 0.6, msg: null, msgT: 0, stuck: [] }; newTarget(); },
    update: function (dt) {
      s.msgT -= dt;
      var a = s.arrow;
      if (!a) return;
      if (a.stuck) { a.t -= dt; if (a.t <= 0) { s.arrow = null; s.stuck = []; if (s.n >= 10) return K.over(s.score, { msg: s.score + " / 100" }); newTarget(); } return; }
      for (var st = 0; st < 4; st++) {
        var d = dt / 4;
        a.vx += s.wind * d; a.vy += G * d; a.x += a.vx * d; a.y += a.vy * d;
        if (a.x >= s.tx - 6 && a.x <= s.tx + 10 && Math.abs(a.y - s.ty) < TR) {
          var off = Math.abs(a.y - s.ty), pts = Math.max(1, 10 - Math.floor(off / (TR / 10)));
          s.score += pts; s.n++; a.stuck = true; a.t = 1.3; a.x = s.tx - 4;
          s.stuck.push(a.y - s.ty); s.hits.push(pts);
          s.msg = pts === 10 ? "Bullseye!" : pts + " points"; s.msgT = 1.2; K.sfx(pts >= 9 ? "win" : "hit", 1.2); K.burst(a.x, a.y, "#ffd166", pts >= 9 ? 20 : 8, 160, 3);
          return;
        }
        if (a.y > H - 40 || a.x > W + 40) { s.n++; s.hits.push(0); a.stuck = true; a.t = 1; s.msg = "Miss"; s.msgT = 1; K.sfx("bad"); return; }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) { K.rr(0, H - 60, W, 60, 0, "#6cbf5c"); for (var tr = 0; tr < 6; tr++) K.circle(150 + tr * 130, H - 70, 40, "rgba(60,130,70,.5)"); }
      K.rr(s.tx + 2, s.ty + TR - 4, 8, H - 60 - (s.ty + TR - 4), 2, "#8a5a33");
      if (!K.spr("target", s.tx + 4, s.ty, 30, TR * 2 + 10)) {
        var ring = ["#f4f4f4", "#1b1f2a", "#3c7cff", "#ff5c6c", "#ffd166"];
        for (var i = 0; i < 5; i++) K.rr(s.tx - 6, s.ty - TR + i * (TR / 5), 18, (TR * 2) - i * (TR * 2 / 5), 6, ring[i]);
      }
      s.stuck.forEach(function (oy) { K.line(s.tx - 34, s.ty + oy - 3, s.tx, s.ty + oy, "#6b4a2a", 3); });
      var pull = aim ? s.pow : 0;
      if (!K.spr("archer", AX, AY - 10, 80, 120)) {
        K.rr(AX - 30, AY + 40, 12, 50, 4, "#3b4a8a"); K.rr(AX - 16, AY + 40, 12, 50, 4, "#3b4a8a");
        K.rr(AX - 34, AY - 10, 36, 54, 12, "#3fae6f"); K.circle(AX - 16, AY - 24, 14, "#ffcf9e"); K.rr(AX - 32, AY - 38, 32, 10, 4, "#6b4a2a");
        c.save(); c.translate(AX, AY); c.rotate(s.ang);
        c.beginPath(); c.arc(0, 0, 44, -1.2, 1.2); c.strokeStyle = "#8a5a33"; c.lineWidth = 5; c.stroke();
        var bx = -pull * 34; K.line(Math.cos(-1.2) * 44, Math.sin(-1.2) * 44, bx, 0, "#eee", 1.5); K.line(Math.cos(1.2) * 44, Math.sin(1.2) * 44, bx, 0, "#eee", 1.5);
        if (!s.arrow) { K.line(bx, 0, bx + 70, 0, "#6b4a2a", 3); K.poly([bx + 70, -5, bx + 82, 0, bx + 70, 5], "#8a92a6"); }
        c.restore();
      }
      var a = s.arrow;
      if (a && !a.stuck) { var ang = Math.atan2(a.vy, a.vx); c.save(); c.translate(a.x, a.y); c.rotate(ang); K.line(-40, 0, 0, 0, "#6b4a2a", 3); K.poly([0, -5, 12, 0, 0, 5], "#8a92a6"); K.poly([-40, 0, -48, -6, -44, 0, -48, 6], "#ff5c6c"); c.restore(); }
      if (aim && !s.arrow) {
        c.setLineDash([4, 8]); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2; c.beginPath();
        var px = AX, py = AY, vx = Math.cos(s.ang) * s.pow * 900, vy = Math.sin(s.ang) * s.pow * 900; c.moveTo(px, py);
        for (var k = 0; k < 14; k++) { var dd = 0.035; vy += G * dd; px += vx * dd; py += vy * dd; c.lineTo(px, py); } c.stroke(); c.setLineDash([]);
      }
      K.rr(W / 2 - 90, 12, 180, 34, 17, "rgba(0,0,0,.3)");
      K.text("Wind " + (s.wind < 0 ? "◀ " : "") + Math.abs(Math.round(s.wind)) + (s.wind > 0 ? " ▶" : ""), W / 2, 29, { size: 15 });
      K.text(String(s.score), 20, 30, { size: 26, align: "left", weight: 900, stroke: "#1b2a44", lw: 4 });
      for (var h = 0; h < 10; h++) K.circle(24 + h * 18, 58, 6, s.hits[h] == null ? "rgba(255,255,255,.4)" : s.hits[h] >= 9 ? "#ffd166" : s.hits[h] ? "#5ee38b" : "#ff5c6c");
      if (s.msgT > 0) K.text(s.msg, W / 2, 120, { size: 40, weight: 900, color: "#ffd166", stroke: "#1b2a44", lw: 6 });
    },
    down: function (x, y) { if (!s.arrow) aim = { x: x, y: y }; },
    move: function (x, y, d) {
      if (!d || !aim) return;
      var dx = aim.x - x, dy = aim.y - y, dd = Math.hypot(dx, dy);
      if (dd > 8) { s.ang = K.clamp(Math.atan2(dy, dx), -1.2, 0.5); s.pow = K.clamp(dd / 200, 0.25, 1); }
    },
    up: function () {
      if (!aim || s.arrow) { aim = null; return; } aim = null;
      if (s.pow < 0.26) return;
      s.arrow = { x: AX, y: AY, vx: Math.cos(s.ang) * s.pow * 900, vy: Math.sin(s.ang) * s.pow * 900 };
      K.sfx("swish", 1.2);
    },
    key: function (k, d) {
      if (!d || s.arrow) return;
      if (k === "arrowup") s.ang = Math.max(-1.2, s.ang - 0.03); if (k === "arrowdown") s.ang = Math.min(0.5, s.ang + 0.03);
      if (k === "arrowright") s.pow = Math.min(1, s.pow + 0.03); if (k === "arrowleft") s.pow = Math.max(0.25, s.pow - 0.03);
      if (k === " ") s.arrow = { x: AX, y: AY, vx: Math.cos(s.ang) * s.pow * 900, vy: Math.sin(s.ang) * s.pow * 900 };
    },
  };
  K.start(game);
})();
