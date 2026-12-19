(function () {
  var W = 800, H = 600, WR = 1500, SEG = 7, s;
  var BOTNAMES = ["Noodle", "Zigzag", "Wiggles", "Slinky", "Doodle", "Pretzel", "Spaghet", "Loopy", "Twisty", "Squiggle", "Ribbon", "Kinks"];
  function worm(x, y, hue, name, len, bot) {
    var w = { x: x, y: y, a: K.rand(0, 6.28), hue: hue, name: name, len: len, pts: [], bot: bot, alive: true, boost: false, turn: 0, target: null, think: 0, score: 0 };
    for (var i = 0; i < len; i++) w.pts.push([x, y]);
    return w;
  }
  function food(x, y, v, hue) { s.food.push({ x: x == null ? polar()[0] : x, y: y == null ? polar()[1] : y, v: v || 1, hue: hue == null ? K.ri(0, 360) : hue, ph: Math.random() * 6 }); }
  function polar() { var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (WR - 40); return [Math.cos(a) * r, Math.sin(a) * r]; }
  function radius(w) { return Math.min(18, 8 + w.len * 0.04); }
  function spawnBot() { var p = polar(); s.worms.push(worm(p[0], p[1], K.ri(0, 360), K.pick(BOTNAMES), K.ri(15, 60), true)); }
  function kill(w) {
    w.alive = false;
    for (var i = 0; i < w.pts.length; i += 2) food(w.pts[i][0] + K.rand(-6, 6), w.pts[i][1] + K.rand(-6, 6), 2, w.hue);
    if (w === s.me) { K.sfx("boom"); K.shake(12); s.dead = 1.2; } else { K.sfx("pop", 0.7); }
  }
  function steer(w, want, dt) { var d = Math.atan2(Math.sin(want - w.a), Math.cos(want - w.a)), rate = 4.2 - Math.min(2, w.len / 200); w.a += K.clamp(d, -rate * dt, rate * dt); }
  function botThink(w) {
    var best = null, bd = 1e9;
    s.food.forEach(function (f) { var d = (f.x - w.x) * (f.x - w.x) + (f.y - w.y) * (f.y - w.y); if (d < bd && d < 300 * 300) { bd = d; best = f; } });
    w.target = best ? Math.atan2(best.y - w.y, best.x - w.x) : w.a + K.rand(-1, 1);
    var danger = false, look = 60 + radius(w) * 2, hx = w.x + Math.cos(w.a) * look, hy = w.y + Math.sin(w.a) * look;
    if (hx * hx + hy * hy > (WR - 60) * (WR - 60)) { w.target = Math.atan2(-w.y, -w.x); danger = true; }
    for (var i = 0; i < s.worms.length && !danger; i++) { var o = s.worms[i]; if (o === w || !o.alive) continue; for (var k = 0; k < o.pts.length; k += 3) { var p = o.pts[k]; if ((p[0] - hx) * (p[0] - hx) + (p[1] - hy) * (p[1] - hy) < 40 * 40) { w.target = w.a + (Math.random() < 0.5 ? 1.6 : -1.6); danger = true; break; } } }
    w.boost = !danger && w.len > 40 && Math.random() < 0.05;
    w.think = K.rand(0.15, 0.35);
  }
  var game = {
    title: "Worm Arena", size: [W, H], bg: "#121522", accent: "#7dff6a",
    how: "Eat glowing food to grow. Don't run your head into another worm — make them run into you.",
    init: function () {
      s = { worms: [], food: [], cam: [0, 0], dead: 0, t: 0, kills: 0, best: 10 };
      s.me = worm(0, 0, 110, "You", 12, false); s.worms.push(s.me);
      for (var i = 0; i < 12; i++) spawnBot();
      for (i = 0; i < 700; i++) food();
      if (K.thumb) [[0, 0, 0.3, 40], [-260, -120, 2.2, 70], [250, 110, -0.6, 55], [180, -170, 3.6, 30]].forEach(function (d, k) { var w = k ? s.worms[k] : s.me; if (k) w.hue = [0, 300, 30, 200][k]; w.x = d[0]; w.y = d[1]; w.a = d[2]; w.len = d[3]; w.pts = []; for (var j = 0; j < d[3]; j++) { var b = d[2] + Math.PI + Math.sin(j * 0.12) * 0.9; w.pts.push([d[0] + Math.cos(b) * j * SEG, d[1] + Math.sin(b) * j * SEG]); } });
    },
    cont: function () { var p = polar(); s.me = worm(p[0] * 0.3, p[1] * 0.3, 110, "You", Math.max(12, Math.floor(s.best / 2)), false); s.worms.push(s.me); s.dead = 0; },
    update: function (dt) {
      s.t += dt; var me = s.me;
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) { s.dead = 0; return K.over(Math.floor(s.best * 10 + s.kills * 50), { msg: "Longest: " + s.best + " · " + s.kills + " worms beaten" }); } }
      if (me.alive && !K.thumb) {
        var want = me.a;
        if (K.keys.arrowleft || K.keys.a) want = me.a - 3; else if (K.keys.arrowright || K.keys.d) want = me.a + 3;
        else if (K.ptr.x || K.ptr.y) want = Math.atan2(K.ptr.y - H / 2, K.ptr.x - W / 2);
        steer(me, want, dt); me.boost = (K.keys[" "] || K.ptr.down || K.keys.arrowup || K.keys.w) && me.len > 12;
      }
      s.worms.forEach(function (w) {
        if (!w.alive) return;
        if (w.bot) { w.think -= dt; if (w.think <= 0) botThink(w); steer(w, w.target, dt); }
        var sp = (w.boost ? 300 : 160) * (K.thumb ? 0 : 1); w.x += Math.cos(w.a) * sp * dt; w.y += Math.sin(w.a) * sp * dt;
        if (w.boost) { w.drain = (w.drain || 0) + dt * 6; if (w.drain >= 1) { w.drain = 0; w.len--; var tl = w.pts[w.pts.length - 1]; food(tl[0], tl[1], 1, w.hue); } }
        var h = w.pts[0]; if ((w.x - h[0]) * (w.x - h[0]) + (w.y - h[1]) * (w.y - h[1]) >= SEG * SEG) w.pts.unshift([w.x, w.y]);
        while (w.pts.length > w.len) w.pts.pop();
        if (w.x * w.x + w.y * w.y > WR * WR) kill(w);
      });
      var r;
      for (var i = s.food.length - 1; i >= 0; i--) { var f = s.food[i]; for (var j = 0; j < s.worms.length; j++) { var w = s.worms[j]; if (!w.alive) continue; r = radius(w) + 10; var dx = f.x - w.x, dy = f.y - w.y; if (dx * dx + dy * dy < r * r * 2.2) { if (dx * dx + dy * dy < r * r) { w.len += f.v; s.food.splice(i, 1); if (w === me) K.sfx("tick", 1.3 + Math.random() * 0.3); break; } f.x -= dx * 0.15; f.y -= dy * 0.15; } } }
      s.worms.forEach(function (w) {
        if (!w.alive) return; var rw = radius(w);
        for (var j = 0; j < s.worms.length; j++) { var o = s.worms[j]; if (o === w || !o.alive) continue; var ro = radius(o) + rw * 0.6;
          if (Math.abs(o.x - w.x) > o.pts.length * SEG + 40 || Math.abs(o.y - w.y) > o.pts.length * SEG + 40) continue;
          for (var k = 1; k < o.pts.length; k += 1) { var p = o.pts[k]; if ((p[0] - w.x) * (p[0] - w.x) + (p[1] - w.y) * (p[1] - w.y) < ro * ro) { kill(w); if (o === me) { s.kills++; K.pop("+" + w.len, W / 2, H / 2 - 40, "#7dff6a", 22); } return; } } }
      });
      s.worms = s.worms.filter(function (w) { return w.alive || w === me; });
      while (s.worms.filter(function (w) { return w.bot; }).length < 12) spawnBot();
      while (s.food.length < 700) food();
      s.best = Math.max(s.best, me.alive ? me.len : 0);
      if (me.alive) { s.cam[0] = K.lerp(s.cam[0], me.x, 0.2); s.cam[1] = K.lerp(s.cam[1], me.y, 0.2); }
    },
    draw: function (c) {
      var cx = s.cam[0] - W / 2, cy = s.cam[1] - H / 2, fl = K.img("floor");
      c.save(); c.translate(-cx, -cy);
      if (fl) { var T = 256, x0 = Math.floor(cx / T) * T, y0 = Math.floor(cy / T) * T; for (var x = x0; x < cx + W + T; x += T) for (var y = y0; y < cy + H + T; y += T) c.drawImage(fl, x, y, T, T); }
      else { c.strokeStyle = "rgba(255,255,255,.04)"; c.lineWidth = 1; for (x = Math.floor(cx / 50) * 50; x < cx + W; x += 50) { c.beginPath(); c.moveTo(x, cy); c.lineTo(x, cy + H); c.stroke(); } for (y = Math.floor(cy / 50) * 50; y < cy + H; y += 50) { c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + W, y); c.stroke(); } }
      c.beginPath(); c.arc(0, 0, WR, 0, 6.283); c.strokeStyle = "#ff4d5e"; c.lineWidth = 8; c.stroke();
      s.food.forEach(function (f) { if (f.x < cx - 20 || f.x > cx + W + 20 || f.y < cy - 20 || f.y > cy + H + 20) return; var r = (f.v > 1 ? 6 : 4) + Math.sin(s.t * 4 + f.ph); K.circle(f.x, f.y, r + 3, K.hsl(f.hue, 90, 60, 0.25)); K.circle(f.x, f.y, r, K.hsl(f.hue, 90, 65)); });
      s.worms.forEach(function (w) {
        if (!w.alive) return; var r = radius(w);
        for (var i = w.pts.length - 1; i >= 0; i--) { var p = w.pts[i]; if (p[0] < cx - 30 || p[0] > cx + W + 30 || p[1] < cy - 30 || p[1] > cy + H + 30) continue; K.circle(p[0], p[1], r, K.hsl(w.hue, 75, i % 6 < 3 ? 55 : 48)); }
        if (w.boost) K.circle(w.x, w.y, r + 5, K.hsl(w.hue, 90, 70, 0.3));
        if (!K.spr("head", w.x, w.y, r * 2.6, r * 2.6, { rot: w.a + Math.PI / 2 })) {
          K.circle(w.x, w.y, r * 1.05, K.hsl(w.hue, 75, 58));
          [-1, 1].forEach(function (sd) { var ex = w.x + Math.cos(w.a + sd * 0.6) * r * 0.55, ey = w.y + Math.sin(w.a + sd * 0.6) * r * 0.55; K.circle(ex, ey, r * 0.38, "#fff"); K.circle(ex + Math.cos(w.a) * r * 0.14, ey + Math.sin(w.a) * r * 0.14, r * 0.2, "#111"); });
        }
        if (w !== s.me) K.text(w.name, w.x, w.y - r - 14, { size: 12, color: "rgba(255,255,255,.75)", shadow: false });
      });
      c.restore();
      var board = s.worms.filter(function (w) { return w.alive; }).sort(function (a, b) { return b.len - a.len; }).slice(0, 5);
      K.rr(W - 180, 50, 168, 26 + board.length * 20, 10, "rgba(0,0,0,.4)"); K.text("Leaders", W - 96, 64, { size: 13, weight: 900 });
      board.forEach(function (w, i) { K.text((i + 1) + ". " + w.name, W - 170, 86 + i * 20, { size: 13, align: "left", color: w === s.me ? "#7dff6a" : "#fff", shadow: false }); K.text(String(w.len), W - 22, 86 + i * 20, { size: 13, align: "right", shadow: false }); });
      K.text("Length " + (s.me.alive ? s.me.len : 0), 20, 28, { size: 20, weight: 900, align: "left" });
      var mx = 70, my = H - 70; K.circle(mx, my, 54, "rgba(0,0,0,.4)", "rgba(255,255,255,.2)", 2); K.circle(mx + s.me.x / WR * 54, my + s.me.y / WR * 54, 4, "#7dff6a");
    },
  };
  K.start(game);
})();
