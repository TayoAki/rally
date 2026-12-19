(function () {
  var W = 640, H = 640, CX = W / 2, CY = H / 2, PR = 62, s, hold = 0;
  var PATTERNS = [
    function () { var g = K.ri(0, 5); return [[0, 1, 2, 3, 4, 5].filter(function (x) { return x !== g; })]; },
    function () { var g = K.ri(0, 5); return [[0, 1, 2, 3, 4, 5].filter(function (x) { return x !== g && x !== (g + 3) % 6; })]; },
    function () { var a = K.ri(0, 1); return [[a, a + 2, a + 4], [a + 1, a + 3, (a + 5) % 6]]; },
    function () { var g = K.ri(0, 5), out = []; for (var i = 0; i < 4; i++) out.push([0, 1, 2, 3, 4, 5].filter(function (x) { return x !== (g + i) % 6; })); return out; },
  ];
  function spawn() {
    var hard = Math.min(PATTERNS.length, 1 + Math.floor(s.time / 10));
    var p = PATTERNS[K.ri(0, hard - 1)](), r = 520;
    p.forEach(function (sides, i) { s.walls.push({ r: r + i * 110, sides: sides, th: 22 }); });
    s.next = 0.9 + p.length * 0.45 - Math.min(s.time / 120, 0.4);
  }
  function sideOf(a) { var t = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); return Math.floor(t / (Math.PI / 3)); }
  var game = {
    title: "Hexa Dodge", size: [W, H], bg: "#141018", accent: "#ff5c9a",
    how: "Left/right arrows or hold either side of the screen.",
    init: function () {
      s = { a: Math.PI / 2, rot: 0, rv: 1.2, walls: [], time: 0, next: 0.5, hue: 330, pulse: 0, flip: 5, dead: false };
      if (K.thumb) { s.time = 12; spawn(); s.walls.forEach(function (w) { w.r -= 300; }); spawn(); }
    },
    update: function (dt) {
      if (s.dead) return;
      s.time += dt;
      var dir = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0) + hold;
      var na = s.a + K.clamp(dir, -1, 1) * 7.5 * dt;
      // Don't let the player slide into the side of a wall.
      var blocked = s.walls.some(function (w) { return w.r < PR + 4 && w.r + w.th > PR - 4 && w.sides.indexOf(sideOf(na - s.rot)) >= 0 && sideOf(na - s.rot) !== sideOf(s.a - s.rot); });
      if (!blocked) s.a = na;
      s.flip -= dt; if (s.flip <= 0) { s.flip = K.rand(3, 7); s.rv = -Math.sign(s.rv) * (1.2 + Math.min(s.time / 30, 1.6)); }
      s.rot += s.rv * dt;
      var sp = 260 + Math.min(s.time * 4, 180);
      s.walls.forEach(function (w) { w.r -= sp * dt; });
      s.walls = s.walls.filter(function (w) { return w.r + w.th > 30; });
      s.next -= dt; if (s.next <= 0) spawn();
      s.pulse = Math.max(0, s.pulse - dt * 3); if (Math.floor(s.time * 2.2) !== Math.floor((s.time - dt) * 2.2)) { s.pulse = 1; K.note(110 + (Math.floor(s.time * 2.2) % 4) * 27, 0.08, "square", 0.04); }
      s.hue = (330 + s.time * 6) % 360;
      var side = sideOf(s.a - s.rot);
      if (s.walls.some(function (w) { return w.r < PR + 2 && w.r + w.th > PR - 2 && w.sides.indexOf(side) >= 0; })) {
        s.dead = true; K.sfx("lose"); K.shake(14); K.vibrate(80);
        setTimeout(function () { K.over(Math.floor(s.time * 10), { msg: (s.time >= 60 ? "Mastered! " : "") + s.time.toFixed(1) + "s" }); }, 400);
      }
      if (s.time >= 60 && s.time - dt < 60) { K.sfx("win"); K.pop("60 seconds!", CX, CY - 140, "#ffd166", 30); }
    },
    draw: function (c) {
      c.save(); c.translate(CX, CY); c.rotate(s.rot);
      for (var i = 0; i < 6; i++) {
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 900, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3); c.closePath();
        c.fillStyle = K.hsl(s.hue, 40, i % 2 ? 9 : 13); c.fill();
      }
      function hexPath(r) { c.beginPath(); for (var k = 0; k <= 6; k++) { var a = (k * Math.PI) / 3; c[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } }
      s.walls.forEach(function (w) {
        w.sides.forEach(function (sd) {
          var a1 = (sd * Math.PI) / 3, a2 = ((sd + 1) * Math.PI) / 3, r1 = Math.max(0, w.r), r2 = w.r + w.th;
          K.poly([Math.cos(a1) * r1, Math.sin(a1) * r1, Math.cos(a2) * r1, Math.sin(a2) * r1, Math.cos(a2) * r2, Math.sin(a2) * r2, Math.cos(a1) * r2, Math.sin(a1) * r2], K.hsl(s.hue, 85, 62));
        });
      });
      var hr = 40 + s.pulse * 5;
      hexPath(hr); c.fillStyle = K.hsl(s.hue, 40, 10); c.fill(); c.strokeStyle = K.hsl(s.hue, 85, 62); c.lineWidth = 5; c.stroke();
      c.restore();
      if (!s.dead || Math.floor(K.t * 10) % 2) {
        var px = CX + Math.cos(s.a) * PR, py = CY + Math.sin(s.a) * PR;
        c.save(); c.translate(px, py); c.rotate(s.a);
        K.poly([10, 0, -6, -7, -6, 7], "#fff"); c.restore();
      }
      K.text(s.time.toFixed(1) + "s", W - 60, H - 26, { size: 26, weight: 900, align: "right" });
      var lvl = ["Warm-up", "Steady", "Quick", "Fast", "Frantic", "Master"][Math.min(5, Math.floor(s.time / 10))];
      K.text(lvl, 20, H - 26, { size: 18, align: "left", color: K.hsl(s.hue, 85, 70) });
    },
    down: function (x) { hold = x < W / 2 ? -1 : 1; },
    move: function (x, y, d) { if (d) hold = x < W / 2 ? -1 : 1; },
    up: function () { hold = 0; },
  };
  K.start(game);
})();
