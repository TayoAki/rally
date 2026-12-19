(function () {
  var W = 600, H = 720, BR = 8, CUP = 12, s, aim = null;
  var HOLES = [
    { par: 2, b: [150, 100, 300, 560], tee: [300, 620], cup: [300, 170] },
    { par: 3, b: [80, 100, 440, 560], tee: [140, 620], cup: [440, 170], walls: [[80, 100, 280, 360]] },
    { par: 3, b: [100, 100, 400, 560], tee: [200, 620], cup: [300, 170], water: [[100, 330, 290, 80]] },
    { par: 3, b: [100, 100, 400, 560], tee: [300, 640], cup: [300, 150], bump: [[220, 300, 24], [380, 300, 24], [300, 420, 24], [300, 220, 24]] },
    { par: 3, b: [120, 100, 360, 560], tee: [300, 640], cup: [300, 160], walls: [[120, 360, 120, 30], [360, 360, 120, 30]], mover: { x: 240, y: 360, w: 60, h: 30, a: 240, b: 300, sp: 1.6 } },
    { par: 4, b: [80, 100, 440, 580], tee: [450, 640], cup: [130, 160], walls: [[80, 280, 300, 24], [220, 460, 300, 24]] },
    { par: 3, b: [100, 100, 400, 560], tee: [300, 640], cup: [300, 160], sand: [[160, 250, 280, 140]], water: [[100, 450, 120, 60], [380, 450, 120, 60]] },
    { par: 4, b: [80, 100, 440, 580], tee: [150, 640], cup: [450, 160], water: [[80, 260, 200, 180], [330, 260, 190, 180]], bump: [[300, 540, 20]] },
    { par: 4, b: [80, 100, 440, 590], tee: [460, 650], cup: [140, 160], walls: [[80, 300, 320, 24]], water: [[200, 420, 320, 60]], bump: [[400, 200, 22], [220, 190, 22]] },
  ];
  function rects() {
    var h = HOLES[s.hole], b = h.b, t = 40, list = [[b[0] - t, b[1] - t, b[2] + 2 * t, t], [b[0] - t, b[1] + b[3], b[2] + 2 * t, t], [b[0] - t, b[1], t, b[3]], [b[0] + b[2], b[1], t, b[3]]];
    (h.walls || []).forEach(function (w) { list.push(w); });
    if (h.mover) list.push([s.mx, h.mover.y, h.mover.w, h.mover.h]);
    return list;
  }
  function inR(x, y, r) { return x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]; }
  function startHole(i) { s.hole = i; var h = HOLES[i]; s.ball = { x: h.tee[0], y: h.tee[1], vx: 0, vy: 0 }; s.last = { x: h.tee[0], y: h.tee[1] }; s.strokes = 0; s.sunk = 0; s.mx = h.mover ? h.mover.a : 0; s.mt = 0; }
  var game = {
    title: "Mini Golf", size: [W, H], bg: "#2e6b3a", accent: "#ff5c6c",
    how: "Drag back from the ball and release to putt.",
    init: function () { s = { cards: [], score: 0 }; startHole(0); },
    update: function (dt) {
      var h = HOLES[s.hole], b = s.ball;
      if (h.mover) { s.mt += dt * h.mover.sp; s.mx = h.mover.a - 90 + ((Math.sin(s.mt) + 1) / 2) * 150; }
      if (s.sunk) {
        s.sunk -= dt;
        if (s.sunk <= 0) {
          var diff = s.strokes - h.par; s.cards.push(s.strokes);
          s.score += Math.max(0, 3 - diff) * 100 + (s.strokes === 1 ? 300 : 0);
          if (s.hole + 1 >= HOLES.length) {
            var tot = s.cards.reduce(function (a, z) { return a + z; }, 0), par = HOLES.reduce(function (a, z) { return a + z.par; }, 0);
            return K.over(s.score, { win: tot <= par, msg: tot + " strokes (" + (tot - par >= 0 ? "+" : "") + (tot - par) + ")" });
          }
          startHole(s.hole + 1);
        }
        return;
      }
      var steps = 6;
      for (var st = 0; st < steps; st++) {
        var d = dt / steps;
        b.x += b.vx * d; b.y += b.vy * d;
        rects().forEach(function (r) {
          var cx = K.clamp(b.x, r[0], r[0] + r[2]), cy = K.clamp(b.y, r[1], r[1] + r[3]), dx = b.x - cx, dy = b.y - cy, dd = Math.hypot(dx, dy);
          if (dd < BR && dd > 0) { var nx = dx / dd, ny = dy / dd, dot = b.vx * nx + b.vy * ny; b.x = cx + nx * BR; b.y = cy + ny * BR; if (dot < 0) { b.vx -= 1.75 * dot * nx; b.vy -= 1.75 * dot * ny; if (Math.abs(dot) > 60) K.sfx("tick"); } }
        });
        (h.bump || []).forEach(function (q) {
          var dx = b.x - q[0], dy = b.y - q[1], dd = Math.hypot(dx, dy);
          if (dd < q[2] + BR && dd > 0) { var nx = dx / dd, ny = dy / dd, dot = b.vx * nx + b.vy * ny; b.x = q[0] + nx * (q[2] + BR); b.y = q[1] + ny * (q[2] + BR); if (dot < 0) { b.vx -= 2.1 * dot * nx; b.vy -= 2.1 * dot * ny; K.sfx("blip", 0.7); } }
        });
      }
      var sand = (h.sand || []).some(function (r) { return inR(b.x, b.y, r); });
      var f = Math.pow(sand ? 0.08 : 0.42, dt), sp = Math.hypot(b.vx, b.vy);
      b.vx *= f; b.vy *= f;
      if (sp < 14) { b.vx = b.vy = 0; if (s.strokes >= h.par + 5 && !s.sunk) { s.sunk = 1.2; K.pop("Pick up", b.x, b.y - 20, "#fff"); return; } }
      var dc = K.dist(b.x, b.y, h.cup[0], h.cup[1]);
      if (dc < CUP && sp < 420) { s.sunk = 1.2; b.vx = b.vy = 0; b.x = h.cup[0]; b.y = h.cup[1]; K.sfx(s.strokes === 1 ? "win" : "coin"); K.pop(s.strokes === 1 ? "Hole in one!" : ["Eagle!", "Birdie!", "Par", "Bogey", "Double bogey"][K.clamp(s.strokes - h.par + 2, 0, 4)], W / 2, H / 2, "#ffd166", 34); }
      else if (dc < CUP + 6 && sp >= 420) { b.vx *= 0.9; }
      if ((h.water || []).some(function (r) { return inR(b.x, b.y, r); })) { K.sfx("swish"); K.pop("Splash! +1", b.x, b.y - 20, "#7cd6ff"); s.strokes++; b.x = s.last.x; b.y = s.last.y; b.vx = b.vy = 0; }
    },
    draw: function (c) {
      var h = HOLES[s.hole], bd = h.b;
      K.rr(bd[0] - 14, bd[1] - 14, bd[2] + 28, bd[3] + 28, 10, "#8a5a33");
      if (K.img("grass")) { c.save(); K.rr(bd[0], bd[1], bd[2], bd[3], 4); c.clip(); for (var gx = bd[0]; gx < bd[0] + bd[2]; gx += 64) for (var gy = bd[1]; gy < bd[1] + bd[3]; gy += 64) c.drawImage(K.img("grass"), gx, gy, 64, 64); c.restore(); }
      else { K.rr(bd[0], bd[1], bd[2], bd[3], 4, "#5cc36b"); for (var stp = bd[1]; stp < bd[1] + bd[3]; stp += 40) K.rr(bd[0], stp, bd[2], 20, 0, "rgba(255,255,255,.05)"); }
      (h.sand || []).forEach(function (r) { K.rr(r[0], r[1], r[2], r[3], 40, "#ead391"); });
      (h.water || []).forEach(function (r) { K.rr(r[0], r[1], r[2], r[3], 18, "#3a9adf"); for (var w = 0; w < 4; w++) K.rr(r[0] + 20 + ((w * 47 + K.t * 20) % Math.max(20, r[2] - 50)), r[1] + 15 + (w % 3) * (r[3] / 3.5), 26, 3, 2, "rgba(255,255,255,.4)"); });
      (h.walls || []).forEach(function (r) { K.rr(r[0], r[1], r[2], r[3], 4, "#8a5a33", "#5a3a1f", 2); });
      if (h.mover) K.rr(s.mx, h.mover.y, h.mover.w, h.mover.h, 6, "#ff5c6c", "#b8323f", 2);
      (h.bump || []).forEach(function (q) { K.circle(q[0], q[1], q[2], "#ffd166", "#b8860b", 3); K.circle(q[0], q[1], q[2] * 0.45, "#fff3c4"); });
      K.circle(h.cup[0], h.cup[1], CUP, "#10131c");
      if (!s.sunk && !K.spr("flag", h.cup[0] + 12, h.cup[1] - 28, 28, 56)) { K.line(h.cup[0], h.cup[1], h.cup[0], h.cup[1] - 50, "#fff", 3); K.poly([h.cup[0], h.cup[1] - 50, h.cup[0] + 24, h.cup[1] - 42, h.cup[0], h.cup[1] - 34], "#ff5c6c"); }
      var b = s.ball;
      if (aim) {
        var dx = aim.x - K.ptr.x, dy = aim.y - K.ptr.y, pw = Math.min(Math.hypot(dx, dy), 160) / 160;
        c.setLineDash([6, 8]); K.line(b.x, b.y, b.x + dx * 1.4, b.y + dy * 1.4, "rgba(255,255,255,.8)", 3); c.setLineDash([]);
        K.rr(b.x - 30, b.y + 18, 60, 8, 4, "rgba(0,0,0,.4)"); K.rr(b.x - 30, b.y + 18, 60 * pw, 8, 4, pw > 0.8 ? "#ff5c6c" : "#5ee38b");
      }
      if (!s.sunk && !K.spr("ball", b.x, b.y, BR * 2.4, BR * 2.4)) { K.circle(b.x + 2, b.y + 3, BR, "rgba(0,0,0,.25)"); K.ball(b.x, b.y, BR, "#f4f4f4"); }
      K.rr(10, 10, 210, 60, 12, "rgba(0,0,0,.4)");
      K.text("Hole " + (s.hole + 1) + "/9   Par " + h.par, 22, 30, { size: 17, align: "left", weight: 900 });
      K.text("Strokes " + s.strokes + "   Score " + s.score, 22, 54, { size: 14, align: "left", color: "rgba(255,255,255,.85)" });
    },
    down: function (x, y) { var b = s.ball; if (!s.sunk && Math.hypot(b.vx, b.vy) < 1) aim = { x: x, y: y }; },
    up: function (x, y) {
      if (!aim) return;
      var dx = aim.x - x, dy = aim.y - y, d = Math.min(Math.hypot(dx, dy), 160); aim = null;
      if (d < 8) return;
      var b = s.ball; s.last = { x: b.x, y: b.y }; s.strokes++;
      b.vx = (dx / Math.hypot(dx, dy)) * d * 6.2; b.vy = (dy / Math.hypot(dx, dy)) * d * 6.2;
      K.sfx("hit", 1.6);
    },
  };
  K.start(game);
})();
