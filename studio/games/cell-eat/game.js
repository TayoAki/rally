(function () {
  var W = 800, H = 600, WS = 3000, s;
  var NAMES = ["Blob", "Gloop", "Orbit", "Mochi", "Bubbles", "Dot", "Puddle", "Jelly", "Pearl", "Nova", "Fizz", "Pebble"];
  function rad(m) { return Math.sqrt(m) * 4; }
  function pellet() { s.pel.push({ x: K.rand(0, WS), y: K.rand(0, WS), hue: K.ri(0, 360) }); }
  function bot() { s.bots.push({ x: K.rand(100, WS - 100), y: K.rand(100, WS - 100), m: K.rand(10, 60), hue: K.ri(0, 360), name: K.pick(NAMES), vx: 0, vy: 0, tx: 0, ty: 0, think: 0 }); }
  function total() { return s.cells.reduce(function (a, c) { return a + c.m; }, 0); }
  function center() { var m = total(), x = 0, y = 0; s.cells.forEach(function (c) { x += c.x * c.m; y += c.y * c.m; }); return [x / m, y / m]; }
  function speed(m) { return 260 / Math.pow(m, 0.22); }
  function split() {
    if (s.cells.length >= 8) return; var tgt = aim(), out = [];
    s.cells.forEach(function (c) { if (c.m < 30 || s.cells.length + out.length >= 8) return; c.m /= 2; var a = Math.atan2(tgt[1] - c.y, tgt[0] - c.x); out.push({ x: c.x + Math.cos(a) * rad(c.m), y: c.y + Math.sin(a) * rad(c.m), m: c.m, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, merge: 9 }); c.merge = 9; });
    s.cells = s.cells.concat(out); if (out.length) K.sfx("swish");
  }
  function aim() { var cc = center(), z = s.zoom; return [cc[0] + (K.ptr.x - W / 2) / z, cc[1] + (K.ptr.y - H / 2) / z]; }
  var SPLIT = { x: W - 110, y: H - 110, w: 90, h: 90 };
  var game = {
    title: "Cell Eat", size: [W, H], bg: "#f2f5fa", accent: "#3c8cff",
    how: "Move toward the pointer. Eat dots and smaller cells; stay away from bigger ones. Space splits you.",
    init: function () {
      s = { cells: [{ x: WS / 2, y: WS / 2, m: 20, vx: 0, vy: 0, merge: 0 }], bots: [], pel: [], zoom: 1, t: 0, best: 20, eaten: 0, dead: 0 };
      for (var i = 0; i < 800; i++) pellet(); for (i = 0; i < 16; i++) bot();
    },
    cont: function () { s.cells = [{ x: K.rand(300, WS - 300), y: K.rand(300, WS - 300), m: Math.max(20, s.best / 3), vx: 0, vy: 0, merge: 0 }]; s.dead = 0; },
    update: function (dt) {
      if (K.thumb) { s.zoom = 1; return; }
      s.t += dt;
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) return K.over(Math.floor(s.best * 5 + s.eaten * 40), { msg: "Biggest mass: " + Math.floor(s.best) }); return; }
      var tgt = aim(), useKeys = K.keys.arrowleft || K.keys.arrowright || K.keys.arrowup || K.keys.arrowdown;
      s.cells.forEach(function (c) {
        var dx, dy; if (useKeys) { dx = (K.keys.arrowright ? 1 : 0) - (K.keys.arrowleft ? 1 : 0); dy = (K.keys.arrowdown ? 1 : 0) - (K.keys.arrowup ? 1 : 0); } else { dx = tgt[0] - c.x; dy = tgt[1] - c.y; }
        var d = Math.hypot(dx, dy) || 1, sp = speed(c.m) * Math.min(1, useKeys ? 1 : d / 60);
        c.x += (dx / d * sp + c.vx) * dt; c.y += (dy / d * sp + c.vy) * dt; c.vx *= Math.pow(0.02, dt); c.vy *= Math.pow(0.02, dt);
        c.x = K.clamp(c.x, 0, WS); c.y = K.clamp(c.y, 0, WS); c.merge = Math.max(0, c.merge - dt); c.m = Math.max(10, c.m * (1 - 0.002 * dt * (c.m > 200 ? 1 : 0)));
      });
      for (var i = 0; i < s.cells.length; i++) for (var j = i + 1; j < s.cells.length; j++) {
        var a = s.cells[i], b = s.cells[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, rr = rad(a.m) + rad(b.m);
        if (a.merge <= 0 && b.merge <= 0 && d < Math.max(rad(a.m), rad(b.m))) { a.m += b.m; s.cells.splice(j, 1); j--; continue; }
        if (d < rr && (a.merge > 0 || b.merge > 0)) { var push = (rr - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; }
      }
      s.bots.forEach(function (bt) {
        bt.think -= dt;
        if (bt.think <= 0) {
          bt.think = K.rand(0.2, 0.5); var best = null, bd = 1e9, flee = null;
          var all = s.cells.map(function (c) { return { x: c.x, y: c.y, m: c.m }; }).concat(s.bots.filter(function (o) { return o !== bt; }));
          all.forEach(function (o) { var d = Math.hypot(o.x - bt.x, o.y - bt.y); if (o.m > bt.m * 1.25 && d < 250 + rad(o.m)) flee = o; else if (bt.m > o.m * 1.25 && d < 400 && d < bd) { bd = d; best = o; } });
          if (flee) { bt.tx = bt.x - (flee.x - bt.x); bt.ty = bt.y - (flee.y - bt.y); }
          else if (best) { bt.tx = best.x; bt.ty = best.y; }
          else { var pb = null; bd = 1e9; for (var k = 0; k < s.pel.length; k += 3) { var p = s.pel[k], dd = Math.abs(p.x - bt.x) + Math.abs(p.y - bt.y); if (dd < bd) { bd = dd; pb = p; } } if (pb) { bt.tx = pb.x; bt.ty = pb.y; } }
        }
        var dx = bt.tx - bt.x, dy = bt.ty - bt.y, d = Math.hypot(dx, dy) || 1, sp = speed(bt.m) * 0.9;
        bt.x = K.clamp(bt.x + dx / d * sp * dt, 0, WS); bt.y = K.clamp(bt.y + dy / d * sp * dt, 0, WS);
      });
      var eaters = s.cells.map(function (c) { return { o: c, me: true }; }).concat(s.bots.map(function (b) { return { o: b, me: false }; }));
      eaters.forEach(function (e) {
        var c = e.o, r = rad(c.m);
        for (var k = s.pel.length - 1; k >= 0; k--) { var p = s.pel[k]; if (Math.abs(p.x - c.x) < r && Math.abs(p.y - c.y) < r && (p.x - c.x) * (p.x - c.x) + (p.y - c.y) * (p.y - c.y) < r * r) { c.m += 1; s.pel.splice(k, 1); } }
      });
      for (i = 0; i < eaters.length; i++) for (j = 0; j < eaters.length; j++) {
        if (i === j) continue; var A = eaters[i], B = eaters[j]; if (A.me && B.me) continue; var a2 = A.o, b2 = B.o; if (!a2.m || !b2.m) continue;
        if (a2.m > b2.m * 1.25 && Math.hypot(a2.x - b2.x, a2.y - b2.y) < rad(a2.m) - rad(b2.m) * 0.4) {
          var got = b2.m; a2.m += got * 0.9; b2.m = 0;
          if (A.me) { s.eaten++; K.sfx("coin", 0.8); K.pop("Ate " + (b2.name || "a cell") + " +" + Math.floor(got), W / 2, 80, "#3c8cff", 20); }
          if (B.me) K.sfx("hit");
        }
      }
      s.bots = s.bots.filter(function (b) { return b.m > 0; }); s.cells = s.cells.filter(function (c) { return c.m > 0; });
      while (s.bots.length < 16) bot(); while (s.pel.length < 800) pellet();
      if (!s.cells.length) { s.dead = 1.2; K.sfx("boom"); s.cells = []; return; }
      s.best = Math.max(s.best, total());
      var zt = K.clamp(1.4 / Math.pow(total() / 20, 0.18) * (s.cells.length > 1 ? 0.9 : 1), 0.35, 1.4); s.zoom = K.lerp(s.zoom, zt, 0.05);
    },
    draw: function (c) {
      var cc = s.cells.length ? center() : s.lastC || [WS / 2, WS / 2], z = s.zoom; s.lastC = cc;
      c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cc[0], -cc[1]);
      var fl = K.img("floor"), vx0 = cc[0] - W / 2 / z, vy0 = cc[1] - H / 2 / z, vx1 = cc[0] + W / 2 / z, vy1 = cc[1] + H / 2 / z;
      K.rr(0, 0, WS, WS, 0, "#fbfcfe", "#c9d2e3", 6);
      if (fl) { var T = 256; for (var x = Math.max(0, Math.floor(vx0 / T) * T); x < Math.min(WS, vx1); x += T) for (var y = Math.max(0, Math.floor(vy0 / T) * T); y < Math.min(WS, vy1); y += T) c.drawImage(fl, x, y, T, T); }
      else { c.strokeStyle = "#e3e8f2"; c.lineWidth = 1 / z; for (x = Math.max(0, Math.floor(vx0 / 40) * 40); x < Math.min(WS, vx1); x += 40) { c.beginPath(); c.moveTo(x, Math.max(0, vy0)); c.lineTo(x, Math.min(WS, vy1)); c.stroke(); } for (y = Math.max(0, Math.floor(vy0 / 40) * 40); y < Math.min(WS, vy1); y += 40) { c.beginPath(); c.moveTo(Math.max(0, vx0), y); c.lineTo(Math.min(WS, vx1), y); c.stroke(); } }
      s.pel.forEach(function (p) { if (p.x > vx0 - 10 && p.x < vx1 + 10 && p.y > vy0 - 10 && p.y < vy1 + 10) K.circle(p.x, p.y, 5, K.hsl(p.hue, 85, 60)); });
      var blobs = s.bots.map(function (b) { return { o: b, me: false }; }).concat(s.cells.map(function (b) { return { o: b, me: true }; })).sort(function (a, b) { return a.o.m - b.o.m; });
      blobs.forEach(function (b) { var o = b.o, r = rad(o.m), col = b.me ? "#3c8cff" : K.hsl(o.hue, 70, 60); if (o.x + r < vx0 || o.x - r > vx1 || o.y + r < vy0 || o.y - r > vy1) return; K.circle(o.x, o.y, r, col, K.shade(col, -0.25), Math.max(3, r * 0.08)); K.text(b.me ? "You" : o.name, o.x, o.y - r * 0.12, { size: Math.max(12, r * 0.38), weight: 900 }); K.text(String(Math.floor(o.m)), o.x, o.y + r * 0.3, { size: Math.max(10, r * 0.24) }); });
      c.restore();
      var board = s.bots.map(function (b) { return { n: b.name, m: b.m, me: false }; }).concat([{ n: "You", m: total(), me: true }]).sort(function (a, b) { return b.m - a.m; }).slice(0, 6);
      K.rr(W - 180, 50, 168, 26 + board.length * 20, 10, "rgba(20,24,34,.6)"); K.text("Leaders", W - 96, 64, { size: 13, weight: 900 });
      board.forEach(function (b, i) { K.text((i + 1) + ". " + b.n, W - 170, 86 + i * 20, { size: 13, align: "left", shadow: false, color: b.me ? "#7fc0ff" : "#fff" }); K.text(String(Math.floor(b.m)), W - 22, 86 + i * 20, { size: 13, align: "right", shadow: false }); });
      K.text("Mass " + Math.floor(total()), 20, 28, { size: 20, weight: 900, align: "left", color: "#223", shadow: false });
      K.circle(SPLIT.x + 45, SPLIT.y + 45, 42, "rgba(60,140,255,.25)", "#3c8cff", 3); K.text("Split", SPLIT.x + 45, SPLIT.y + 46, { size: 16, weight: 900, color: "#1d4fa8", shadow: false });
    },
    down: function (x, y) { if (K.dist(x, y, SPLIT.x + 45, SPLIT.y + 45) < 44) split(); },
    key: function (k, d) { if (d && (k === " " || k === "w")) split(); },
  };
  K.start(game);
})();
