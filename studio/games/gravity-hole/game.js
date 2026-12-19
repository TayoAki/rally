(function () {
  var W = 800, H = 600, WW = 1800, WH = 1350, ROUND = 120, s;
  var KINDS = [
    { key: "item-1", w: 32, h: 32, v: 1, col: "#ffd23d", n: 190 },
    { key: "item-2", w: 48, h: 48, v: 3, col: "#5be3a1", n: 80 },
    { key: "item-3", w: 64, h: 96, v: 8, col: "#5aa0ff", n: 34 },
    { key: "item-4", w: 120, h: 120, v: 25, col: "#ff6a8a", n: 12 },
  ];
  var NAMES = ["Vortex", "Gulp", "Abyss"], HUES = [200, 20, 280, 120];
  function hole(x, y, hue, name, bot) { return { x: x, y: y, r: 24, hue: hue, name: name, bot: bot, score: 0, tx: x, ty: y, think: 0, alive: true }; }
  function place(k) { for (var t = 0; t < 30; t++) { var x = K.rand(60, WW - 60), y = K.rand(60, WH - 60); if (!s.items.some(function (o) { return Math.abs(o.x - x) < (o.k.w + k.w) / 2 && Math.abs(o.y - y) < (o.k.h + k.h) / 2; })) return { k: k, x: x, y: y, fall: 0, into: null, rot: K.rand(-0.3, 0.3) }; } return null; }
  function fits(h, it) { return Math.max(it.k.w, it.k.h) < h.r * 1.9 && Math.hypot(it.x - h.x, it.y - h.y) < h.r - Math.min(it.k.w, it.k.h) * 0.2; }
  function grow(h, v) { h.score += v; h.r = 24 + Math.sqrt(h.score) * 5.2; }
  function moveHole(h, dx, dy, dt) { var d = Math.hypot(dx, dy); if (d < 2) return; var sp = 230 * Math.min(1, d / 50) / (1 + h.r / 400); h.x = K.clamp(h.x + dx / d * sp * dt, h.r * 0.5, WW - h.r * 0.5); h.y = K.clamp(h.y + dy / d * sp * dt, h.r * 0.5, WH - h.r * 0.5); }
  var game = {
    title: "Gravity Hole", size: [W, H], bg: "#cfd8e4", accent: "#3c3c50",
    how: "Steer the hole under things to swallow them. Grow big enough to eat bigger things — and rival holes.",
    init: function () {
      s = { items: [], holes: [], t: 0, cam: [WW / 2, WH / 2], over: false };
      KINDS.forEach(function (k) { for (var i = 0; i < k.n; i++) { var it = place(k); if (it) s.items.push(it); } });
      s.me = hole(WW / 2, WH / 2, HUES[0], "You", false); s.holes.push(s.me);
      NAMES.forEach(function (n, i) { s.holes.push(hole(K.rand(150, WW - 150), K.rand(150, WH - 150), HUES[i + 1], n, true)); });
      if (K.thumb) grow(s.me, 40);
    },
    update: function (dt) {
      if (K.thumb || s.over) return;
      s.t += dt; var me = s.me;
      if (me.alive) {
        var dx = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0), dy = (K.keys.arrowdown || K.keys.s ? 1 : 0) - (K.keys.arrowup || K.keys.w ? 1 : 0);
        if (dx || dy) moveHole(me, dx * 100, dy * 100, dt); else if (K.ptr.x || K.ptr.y) moveHole(me, K.ptr.x + s.cam[0] - W / 2 - me.x, K.ptr.y + s.cam[1] - H / 2 - me.y, dt);
      }
      s.holes.forEach(function (h) {
        if (!h.bot || !h.alive) return; h.think -= dt;
        if (h.think <= 0) {
          h.think = K.rand(0.5, 1.2); var best = null, bv = -1;
          s.items.forEach(function (it) { if (it.into || Math.max(it.k.w, it.k.h) >= h.r * 1.9) return; var d = Math.hypot(it.x - h.x, it.y - h.y); var v = it.k.v / (d + 60); if (v > bv) { bv = v; best = it; } });
          s.holes.forEach(function (o) { if (o !== h && o.alive && h.r > o.r * 1.2 && Math.hypot(o.x - h.x, o.y - h.y) < 400) { best = o; } if (o !== h && o.alive && o.r > h.r * 1.2 && Math.hypot(o.x - h.x, o.y - h.y) < 250) { best = { x: h.x * 2 - o.x, y: h.y * 2 - o.y }; } });
          if (best) { h.tx = best.x; h.ty = best.y; } else { h.tx = K.rand(100, WW - 100); h.ty = K.rand(100, WH - 100); }
        }
        moveHole(h, h.tx - h.x, h.ty - h.y, dt * 0.85);
      });
      for (var i = s.items.length - 1; i >= 0; i--) {
        var it = s.items[i];
        if (it.into) { it.fall += dt * 3; it.x = K.lerp(it.x, it.into.x, 0.2); it.y = K.lerp(it.y, it.into.y, 0.2); if (it.fall >= 1) { grow(it.into, it.k.v); if (it.into === me) { K.sfx("pop", 1.4 - Math.min(0.8, it.k.v / 40)); if (it.k.v >= 8) K.pop("+" + it.k.v, W / 2, H / 2 - me.r - 20, "#fff", 22); } s.items.splice(i, 1); } continue; }
        for (var j = 0; j < s.holes.length; j++) { var h = s.holes[j]; if (h.alive && fits(h, it)) { it.into = h; break; } }
      }
      s.holes.forEach(function (a) { s.holes.forEach(function (b) { if (a === b || !a.alive || !b.alive) return; if (a.r > b.r * 1.2 && Math.hypot(a.x - b.x, a.y - b.y) < a.r - b.r * 0.5) { b.alive = false; grow(a, b.score * 0.5 + 10); if (b === me) { K.sfx("lose"); s.over = true; setTimeout(function () { K.over(Math.floor(me.score * 10), { msg: a.name + " swallowed you!" }); }, 900); } else { K.sfx("boom"); if (a === me) K.pop("Swallowed " + b.name + "!", W / 2, 90, "#ffd23d", 26); setTimeout(function () { b.alive = true; b.x = K.rand(150, WW - 150); b.y = K.rand(150, WH - 150); b.score = 0; b.r = 24; }, 3000); } } }); });
      if (s.items.length < 300) KINDS.forEach(function (k) { if (Math.random() < 0.3) { var nw = place(k); if (nw && Math.hypot(nw.x - me.x, nw.y - me.y) > 400) s.items.push(nw); } });
      if (s.t >= ROUND) {
        s.over = true; var rank = s.holes.slice().sort(function (a, b) { return b.score - a.score; }), first = rank[0] === me;
        K.sfx(first ? "win" : "place"); setTimeout(function () { K.over(Math.floor(me.score * 10) + (first ? 500 : 0), { win: first, final: true, msg: first ? "Biggest hole — you win!" : "Time! " + rank[0].name + " was biggest" }); }, 600);
      }
      s.cam = [K.clamp(K.lerp(s.cam[0], me.x, 0.12), W / 2, WW - W / 2), K.clamp(K.lerp(s.cam[1], me.y, 0.12), H / 2, WH - H / 2)];
    },
    draw: function (c) {
      var cx = s.cam[0] - W / 2, cy = s.cam[1] - H / 2;
      c.save(); c.translate(-cx, -cy);
      var fl = K.img("floor");
      if (fl) { for (var x = Math.floor(cx / 256) * 256; x < cx + W; x += 256) for (var y = Math.floor(cy / 256) * 256; y < cy + H; y += 256) c.drawImage(fl, x, y, 256, 256); }
      else { K.rr(0, 0, WW, WH, 0, "#dfe6ee"); for (x = 0; x < WW; x += 150) { K.rr(x, 0, 14, WH, 0, "#c3ccd8"); } for (y = 0; y < WH; y += 150) K.rr(0, y, WW, 14, 0, "#c3ccd8"); }
      s.holes.forEach(function (h) { if (!h.alive) return; var g = c.createRadialGradient(h.x, h.y, h.r * 0.2, h.x, h.y, h.r); g.addColorStop(0, "#05060a"); g.addColorStop(0.8, "#151824"); g.addColorStop(1, K.hsl(h.hue, 70, 45)); K.circle(h.x, h.y, h.r, g, K.hsl(h.hue, 80, 55), 4); });
      s.items.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (it) {
        if (it.x < cx - 80 || it.x > cx + W + 80 || it.y < cy - 80 || it.y > cy + H + 80) return;
        var sc = 1 - (it.fall || 0) * 0.9;
        if (!K.spr(it.k.key, it.x, it.y, it.k.w * sc, it.k.h * sc, { rot: it.rot + (it.fall || 0) * 3 })) {
          c.save(); c.translate(it.x, it.y); c.rotate(it.rot + (it.fall || 0) * 3); c.scale(sc, sc); K.rr(-it.k.w / 2, -it.k.h / 2 + 4, it.k.w, it.k.h, 6, "rgba(0,0,0,.18)"); K.rr(-it.k.w / 2, -it.k.h / 2, it.k.w, it.k.h, 6, it.k.col, K.shade(it.k.col, -0.3), 2); c.restore();
        }
      });
      s.holes.forEach(function (h) { if (h.alive) K.text(h.name + " · " + Math.floor(h.score), h.x, h.y - h.r - 12, { size: 13, weight: 800 }); });
      c.restore();
      var left = Math.max(0, ROUND - s.t); K.text(Math.floor(left / 60) + ":" + ("0" + Math.floor(left % 60)).slice(-2), W / 2, 30, { size: 26, weight: 900 });
      var rank = s.holes.slice().sort(function (a, b) { return b.score - a.score; });
      K.rr(W - 180, 50, 168, 26 + rank.length * 20, 10, "rgba(20,24,34,.6)");
      rank.forEach(function (h, i) { K.text((i + 1) + ". " + h.name, W - 170, 72 + i * 20, { size: 13, align: "left", shadow: false, color: h === s.me ? "#7fc0ff" : "#fff" }); K.text(String(Math.floor(h.score)), W - 22, 72 + i * 20, { size: 13, align: "right", shadow: false }); });
    },
  };
  K.start(game);
})();
