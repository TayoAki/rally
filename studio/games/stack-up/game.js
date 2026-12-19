(function () {
  var W = 540, H = 720, BH = 34, BASEY = H - 140, s;
  function col(i, l) { return K.hsl((s.hue + i * 9) % 360, 70, l || 60); }
  function next() {
    var top = s.stack[s.stack.length - 1], fromLeft = s.stack.length % 2 === 0;
    s.cur = { x: fromLeft ? -top.w : W, w: top.w, dir: fromLeft ? 1 : -1, v: Math.min(220 + s.stack.length * 9, 520) };
  }
  function drop() {
    if (!s.cur || s.falling) return;
    var top = s.stack[s.stack.length - 1], c = s.cur;
    var left = Math.max(c.x, top.x), right = Math.min(c.x + c.w, top.x + top.w), over = right - left;
    if (over <= 0) {
      s.falls.push({ x: c.x, y: yOf(s.stack.length), w: c.w, vy: 0, i: s.stack.length });
      s.cur = null; K.sfx("lose"); K.shake(8);
      setTimeout(function () { K.over(s.stack.length - 1); }, 600);
      return;
    }
    if (Math.abs(c.x - top.x) < 5) {
      s.streak++; c.x = top.x; over = top.w; left = top.x;
      var grow = s.streak >= 3 ? Math.min(12, W * 0.6 - over) : 0;
      if (grow > 0) { left -= grow / 2; over += grow; }
      K.sfx("coin", 1 + Math.min(s.streak, 8) * 0.07); K.pop(s.streak > 1 ? "Perfect x" + s.streak : "Perfect!", W / 2, yOf(s.stack.length) - s.cam - 30, "#fff", 22);
      K.burst(left + over / 2, yOf(s.stack.length) - s.cam, "#fff", 12, 160, 3);
    } else {
      s.streak = 0; K.sfx("place");
      var cutX = c.x < top.x ? c.x : right, cutW = c.w - over;
      s.falls.push({ x: cutX, y: yOf(s.stack.length), w: cutW, vy: 0, i: s.stack.length });
    }
    s.stack.push({ x: left, w: over });
    next();
  }
  function yOf(i) { return BASEY - i * BH; }
  var game = {
    title: "Stack Up", size: [W, H], bg: ["#2b3a67", "#0f1630"], accent: "#ff7eb6",
    how: "Tap, click or press Space to drop the block.",
    init: function () {
      s = { stack: [{ x: W / 2 - 120, w: 240 }], cur: null, falls: [], cam: 0, streak: 0, hue: K.ri(0, 360) };
      next();
      if (K.thumb) { for (var i = 0; i < 9; i++) { var t = s.stack[s.stack.length - 1]; s.stack.push({ x: t.x + K.rand(-8, 8), w: t.w - K.rand(0, 10) }); } next(); s.cur.x = 120; }
    },
    update: function (dt) {
      if (s.cur) {
        s.cur.x += s.cur.dir * s.cur.v * dt;
        if (s.cur.x > W - s.cur.w * 0.15 && s.cur.dir > 0) s.cur.dir = -1;
        if (s.cur.x < -s.cur.w * 0.85 && s.cur.dir < 0) s.cur.dir = 1;
      }
      var want = Math.max(0, (s.stack.length - 8) * BH);
      s.cam += (want - s.cam) * Math.min(1, dt * 5);
      s.falls.forEach(function (f) { f.vy += 1400 * dt; f.y += f.vy * dt; });
      s.falls = s.falls.filter(function (f) { return f.y < H + s.cam + 200; });
    },
    draw: function (c) {
      if (!K.bgArt()) {
        var g = K.grad(0, 0, 0, H, [K.hsl((s.hue + s.stack.length * 9) % 360, 45, 28), K.hsl((s.hue + 200) % 360, 40, 10)]);
        c.fillStyle = g; c.fillRect(0, 0, W, H);
      }
      c.save(); c.translate(0, s.cam);
      function block(x, y, w, i, alpha) {
        c.globalAlpha = alpha == null ? 1 : alpha;
        K.poly([x, y, x + 14, y - 10, x + w + 14, y - 10, x + w, y], col(i, 74));
        K.poly([x + w, y, x + w + 14, y - 10, x + w + 14, y + BH - 10, x + w, y + BH], col(i, 42));
        K.rr(x, y, w, BH, 0, col(i, 58));
        c.globalAlpha = 1;
      }
      K.rr(W / 2 - 150, BASEY + BH, 300, H, 0, "rgba(0,0,0,.25)");
      s.stack.forEach(function (b, i) { block(b.x, yOf(i), b.w, i); });
      s.falls.forEach(function (f) { block(f.x, f.y, f.w, f.i, 0.9); });
      if (s.cur) block(s.cur.x, yOf(s.stack.length), s.cur.w, s.stack.length);
      c.restore();
      K.text(String(s.stack.length - 1), W / 2, 90, { size: 72, weight: 900 });
    },
    down: function () { drop(); },
    key: function (k, d) { if (d && (k === " " || k === "arrowdown")) drop(); },
  };
  K.start(game);
})();
