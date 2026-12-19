(function () {
  var W = 800, H = 600, TW = 92, LAPS = 3, s, ptr = null;
  var CTRL = [[120, 470], [120, 200], [220, 100], [400, 130], [470, 250], [560, 120], [690, 120], [720, 300], [620, 400], [690, 500], [520, 530], [330, 420], [220, 530]];
  var pts = [];
  (function () {
    var n = CTRL.length;
    for (var i = 0; i < n; i++) {
      var p0 = CTRL[(i - 1 + n) % n], p1 = CTRL[i], p2 = CTRL[(i + 1) % n], p3 = CTRL[(i + 2) % n];
      for (var t = 0; t < 1; t += 0.04) {
        var t2 = t * t, t3 = t2 * t;
        pts.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
  })();
  var N = pts.length;
  function nearest(x, y, hint) {
    var best = hint || 0, bd = 1e9, from = hint == null ? 0 : hint - 12, to = hint == null ? N : hint + 12;
    for (var i = from; i < to; i++) { var k = (i + N) % N, d = (pts[k][0] - x) * (pts[k][0] - x) + (pts[k][1] - y) * (pts[k][1] - y); if (d < bd) { bd = d; best = k; } }
    return { i: best, d: Math.sqrt(bd) };
  }
  function car(i, col, ai) {
    var p = pts[(N - 2 - i * 3 + N) % N], q = pts[(N - 1 - i * 3 + N) % N], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    var side = i % 2 ? 1 : -1;
    return { x: p[0] + Math.cos(a + Math.PI / 2) * 18 * side, y: p[1] + Math.sin(a + Math.PI / 2) * 18 * side, a: a, v: 0, col: col, ai: ai, idx: nearest(p[0], p[1]).i, lap: 0, prog: 0, done: false, skill: 0.88 + i * 0.03 };
  }
  var game = {
    title: "Circuit Rush", size: [W, H], bg: "#3f8f46", accent: "#ffd166",
    how: "Up/W to accelerate, Down/S to brake, left/right to steer. Touch: drag to steer.",
    init: function () {
      s = { cars: [car(3, "#ff5c6c", false), car(0, "#3ccfe0", true), car(1, "#ffd166", true), car(2, "#b47cff", true)], t: -3, finish: [], beep: 3 };
      s.me = s.cars[0];
    },
    update: function (dt) {
      s.t += dt;
      if (s.t < 0) { var b = Math.ceil(-s.t); if (b !== s.beep) { s.beep = b; K.note(440, 0.15, "square", 0.08); } return; }
      if (s.beep > 0) { s.beep = 0; K.note(880, 0.3, "square", 0.1); }
      s.cars.forEach(function (c) {
        if (c.done && c.ai) { c.v *= 0.98; }
        var n = nearest(c.x, c.y, c.idx), off = n.d > TW / 2;
        var prev = c.idx; c.idx = n.i;
        var diff = c.idx - prev; if (diff < -N / 2) diff += N; if (diff > N / 2) diff -= N;
        c.prog += diff;
        if (c.prog >= N * (c.lap + 1) && !c.done) {
          c.lap++;
          if (c === s.me && c.lap < LAPS) { K.sfx("coin"); K.pop("Lap " + (c.lap + 1) + "/" + LAPS, W / 2, H / 2, "#ffd166", 32); }
          if (c.lap >= LAPS) { c.done = true; s.finish.push(c); if (c === s.me) { var pos = s.finish.length; K.sfx(pos === 1 ? "win" : "coin"); return finish(pos); } }
        }
        var accel = 0, turn = 0, maxV = off ? 120 : 330;
        if (c.ai) {
          var look = pts[(c.idx + 9) % N], ta = Math.atan2(look[1] - c.y, look[0] - c.x), da = Math.atan2(Math.sin(ta - c.a), Math.cos(ta - c.a));
          turn = K.clamp(da * 3, -1, 1); accel = Math.abs(da) > 0.6 && c.v > 190 ? -0.6 : 1; maxV *= c.skill;
        } else if (!c.done) {
          accel = (K.keys.arrowup || K.keys.w ? 1 : 0) - (K.keys.arrowdown || K.keys.s ? 1.4 : 0);
          turn = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0);
          if (ptr) { var pa = Math.atan2(ptr.y - c.y, ptr.x - c.x), pd = Math.atan2(Math.sin(pa - c.a), Math.cos(pa - c.a)); turn = K.clamp(pd * 2.5, -1, 1); accel = K.dist(ptr.x, ptr.y, c.x, c.y) > 30 ? 1 : 0; }
        }
        c.v += accel * (accel > 0 ? 260 : 420) * dt;
        c.v -= c.v * (off ? 2.2 : 0.5) * dt;
        c.v = K.clamp(c.v, -80, maxV);
        c.a += turn * dt * 2.8 * K.clamp(Math.abs(c.v) / 150, 0, 1) * Math.sign(c.v || 1);
        c.x += Math.cos(c.a) * c.v * dt; c.y += Math.sin(c.a) * c.v * dt;
        c.x = K.clamp(c.x, 10, W - 10); c.y = K.clamp(c.y, 10, H - 10);
        if (off && Math.abs(c.v) > 80 && Math.random() < 0.3) K.burst(c.x, c.y, "#6b4a2a", 1, 40, 2);
      });
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) {
        var A = s.cars[i], B = s.cars[j], d = K.dist(A.x, A.y, B.x, B.y);
        if (d < 22 && d > 0) { var nx = (A.x - B.x) / d, ny = (A.y - B.y) / d, p = (22 - d) / 2; A.x += nx * p; A.y += ny * p; B.x -= nx * p; B.y -= ny * p; A.v *= 0.92; B.v *= 0.92; if (A === s.me || B === s.me) K.sfx("tick"); }
      }
    },
    draw: function (c) {
      if (!K.img("grass")) { for (var g = 0; g < 60; g++) K.circle((g * 137) % W, (g * 89) % H, 18, "rgba(0,0,0,.04)"); }
      else { var im = K.img("grass"); for (var gx = 0; gx < W; gx += 64) for (var gy = 0; gy < H; gy += 64) c.drawImage(im, gx, gy, 64, 64); }
      c.lineJoin = "round"; c.lineCap = "round";
      function loop(w, col) { c.beginPath(); pts.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
      loop(TW + 12, "#e6e6e6"); c.setLineDash([16, 16]); loop(TW + 12, "#ff5c6c"); c.setLineDash([]);
      loop(TW, "#4a4f60");
      c.setLineDash([14, 18]); loop(2, "rgba(255,255,255,.35)"); c.setLineDash([]);
      var s0 = pts[0], s1 = pts[1], sa = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]);
      c.save(); c.translate(s0[0], s0[1]); c.rotate(sa + Math.PI / 2);
      for (var k = -5; k < 5; k++) K.rr(k * 9, -6, 9, 6, 0, (k + 50) % 2 ? "#fff" : "#10131c"), K.rr(k * 9, 0, 9, 6, 0, (k + 51) % 2 ? "#fff" : "#10131c");
      c.restore();
      s.cars.forEach(function (cr) {
        if (K.spr(cr.ai ? "rival" : "car", cr.x, cr.y, 40, 24, { rot: cr.a })) return;
        c.save(); c.translate(cr.x, cr.y); c.rotate(cr.a);
        K.rr(-18, -10, 36, 20, 6, cr.col, K.shade(cr.col, -0.4), 1.5); K.rr(-2, -7, 10, 14, 3, "rgba(20,30,50,.8)");
        K.rr(-16, -13, 9, 5, 2, "#10131c"); K.rr(-16, 8, 9, 5, 2, "#10131c"); K.rr(8, -13, 9, 5, 2, "#10131c"); K.rr(8, 8, 9, 5, 2, "#10131c");
        c.restore();
      });
      var order = s.cars.slice().sort(function (a, b) { return b.prog - a.prog; }), pos = order.indexOf(s.me) + 1;
      K.rr(10, 10, 170, 62, 12, "rgba(0,0,0,.45)");
      K.text("Lap " + Math.min(s.me.lap + 1, LAPS) + "/" + LAPS, 22, 30, { size: 18, align: "left", weight: 900 });
      K.text("Position " + pos + "/4", 22, 56, { size: 16, align: "left", color: pos === 1 ? "#ffd166" : "#fff" });
      K.text(Math.max(0, s.t).toFixed(1) + "s", W / 2, 26, { size: 18, color: "rgba(255,255,255,.8)" });
      if (s.t < 0) K.text(String(Math.ceil(-s.t)), W / 2, H / 2, { size: 90, weight: 900, color: "#ffd166" });
      else if (s.t < 0.8) K.text("GO!", W / 2, H / 2, { size: 90, weight: 900, color: "#5ee38b" });
    },
    down: function (x, y) { ptr = { x: x, y: y }; },
    move: function (x, y, d) { if (d) ptr = { x: x, y: y }; },
    up: function () { ptr = null; },
  };
  function finish(pos) { K.over((5 - pos) * 400 + Math.max(0, Math.round(1500 - s.t * 10)), { win: pos === 1, msg: ["", "1st place!", "2nd place", "3rd place", "4th place"][pos] }); }
  K.start(game);
})();
