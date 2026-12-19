(function () {
  var W = 540, H = 720, PY = 220, s, hold = 0;
  function populate(upTo) {
    while (s.genY < upTo) {
      s.genY += K.rand(150, 210);
      s.gateSide = -s.gateSide;
      var cx = W / 2 + s.gateSide * K.rand(40, 140), gap = Math.max(90, 150 - s.gates * 1.5);
      s.items.push({ t: "gate", wy: s.genY, x: cx, gap: gap, col: s.gateSide > 0 ? "#ff5c6c" : "#3c7cff", done: false });
      var trees = K.ri(1, 3 + Math.min(Math.floor(s.genY / 3000), 3));
      for (var i = 0; i < trees; i++) {
        var tx; do { tx = K.rand(20, W - 20); } while (Math.abs(tx - cx) < gap / 2 + 50);
        s.items.push({ t: "tree", wy: s.genY + K.rand(-60, 60), x: tx });
      }
    }
  }
  var game = {
    title: "Slalom", size: [W, H], bg: ["#f4f9ff", "#dfeefc"], accent: "#3c7cff",
    how: "Left/right arrows or hold either side of the screen to carve.",
    init: function () { s = { wy: 0, x: W / 2, a: 0, v: 200, items: [], genY: 300, gateSide: 1, gates: 0, missed: 0, dead: false, trail: [] }; populate(1400); },
    cont: function () { s.dead = false; s.items = s.items.filter(function (o) { return o.wy > s.wy + PY + 150; }); s.a = 0; s.v = 200; },
    update: function (dt) {
      if (s.dead) return;
      var dir = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0) + hold;
      s.a = K.clamp(s.a + K.clamp(dir, -1, 1) * 2.6 * dt, -1.3, 1.3);
      if (!dir) s.a *= Math.pow(0.6, dt);
      var target = (230 + Math.min(s.wy / 30, 260)) * Math.cos(s.a);
      s.v += (target - s.v) * Math.min(1, dt * 1.5);
      s.x += Math.sin(s.a) * s.v * dt; s.wy += Math.cos(s.a) * s.v * dt;
      if (s.x < 14 || s.x > W - 14) { s.x = K.clamp(s.x, 14, W - 14); s.v *= 0.5; }
      populate(s.wy + H + 200);
      s.trail.push([s.x, s.wy]); if (s.trail.length > 60) s.trail.shift();
      for (var i = s.items.length - 1; i >= 0; i--) {
        var o = s.items[i];
        if (o.t === "tree" && Math.abs(o.wy - (s.wy + PY)) < 24 && Math.abs(o.x - s.x) < 24) { s.dead = true; K.sfx("hit"); K.shake(14); K.burst(s.x, PY, "#ffffff", 26, 220, 4); return setTimeout(function () { K.over(score()); }, 500); }
        if (o.t === "gate" && !o.done && o.wy < s.wy + PY) {
          o.done = true;
          if (Math.abs(s.x - o.x) < o.gap / 2) { s.gates++; K.sfx("coin", 1 + Math.min(s.gates, 20) * 0.02); K.pop("+10", s.x, PY + 40, o.col); }
          else { s.missed++; K.sfx("bad"); K.pop("Missed gate", s.x, PY + 40, "#ff5c6c"); if (s.missed >= 3) { s.dead = true; return K.over(score(), { msg: "Three gates missed" }); } }
        }
        if (o.wy < s.wy - 100) s.items.splice(i, 1);
      }
    },
    draw: function (c) {
      for (var g = 0; g < 30; g++) { var gy = ((g * 97 - s.wy * 1) % (H + 40) + H + 40) % (H + 40) - 20; K.rr((g * 151) % W, gy, 30, 3, 2, "rgba(160,190,220,.35)"); }
      c.strokeStyle = "rgba(150,180,215,.7)"; c.lineWidth = 3; c.beginPath();
      s.trail.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0] - 6, PY + (p[1] - s.wy)); }); c.stroke(); c.beginPath();
      s.trail.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0] + 6, PY + (p[1] - s.wy)); }); c.stroke();
      s.items.forEach(function (o) {
        var y = PY + (o.wy - s.wy);
        if (y < -80 || y > H + 80) return;
        if (o.t === "tree") { if (!K.spr("tree", o.x, y - 20, 56, 70)) { K.rr(o.x - 4, y - 4, 8, 14, 2, "#6b4a2a"); K.poly([o.x, y - 56, o.x + 24, y - 8, o.x - 24, y - 8], "#2f7a4a"); K.poly([o.x, y - 66, o.x + 16, y - 34, o.x - 16, y - 34], "#3f9a5a"); K.poly([o.x - 8, y - 40, o.x + 4, y - 50, o.x + 10, y - 38], "#fff"); } }
        else {
          [-1, 1].forEach(function (sd) {
            var fx = o.x + sd * o.gap / 2;
            if (K.spr("flag", fx, y - 18, 22, 44)) { c.globalCompositeOperation = "multiply"; K.rr(fx - 11, y - 40, 22, 22, 2, o.col); c.globalCompositeOperation = "source-over"; return; }
            K.line(fx, y, fx, y - 40, "#555", 3); K.poly([fx, y - 40, fx + sd * 22, y - 32, fx, y - 24], o.done ? "rgba(150,150,150,.6)" : o.col);
          });
        }
      });
      if (!s.dead || Math.floor(K.t * 10) % 2) {
        if (!K.spr("skier", s.x, PY, 40, 48, { rot: -s.a * 0.8 })) {
          c.save(); c.translate(s.x, PY); c.rotate(-s.a * 0.8);
          K.rr(-12, -4, 5, 34, 2, "#ff5c6c"); K.rr(7, -4, 5, 34, 2, "#ff5c6c");
          K.rr(-10, -18, 20, 22, 8, "#3c7cff"); K.circle(0, -24, 9, "#ffcf9e"); K.rr(-9, -34, 18, 8, 4, "#ffd166");
          K.line(-14, -8, -20, 16, "#555", 2); K.line(14, -8, 20, 16, "#555", 2);
          c.restore();
        }
      }
      K.rr(10, 10, 190, 60, 12, "rgba(30,60,110,.75)");
      K.text(score() + "", 22, 32, { size: 22, align: "left", weight: 900 });
      K.text("Gates " + s.gates + "   Missed " + s.missed + "/3", 22, 56, { size: 14, align: "left" });
    },
    down: function (x) { hold = x < W / 2 ? -1 : 1; },
    move: function (x, y, d) { if (d) hold = x < W / 2 ? -1 : 1; },
    up: function () { hold = 0; },
  };
  function score() { return s.gates * 10 + Math.floor(s.wy / 50); }
  K.start(game);
})();
