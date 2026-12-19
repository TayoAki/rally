(function () {
  var W = 540, H = 720, s;
  function addPlat(y) {
    var h = -y, r = Math.random(), diff = Math.min(h / 12000, 1);
    var type = r < 0.12 + diff * 0.15 ? "move" : r < 0.2 + diff * 0.2 ? "crumble" : "normal";
    var p = { x: K.rand(10, W - 90), y: y, w: 80, type: type, vx: type === "move" ? K.rand(60, 120) * (Math.random() < 0.5 ? 1 : -1) : 0, gone: false };
    if (type === "normal" && Math.random() < 0.08) p.spring = true;
    s.plats.push(p);
  }
  function fill() { while (s.topY > s.cam - 200) { s.topY -= K.rand(60, 70 + Math.min(-s.cam / 150, 70)); addPlat(s.topY); } }
  var game = {
    title: "Sky Hopper", size: [W, H], bg: ["#8fd3ff", "#e8f7ff"], accent: "#ff8a3d",
    how: "Arrow keys or drag left and right.",
    init: function () {
      s = { x: W / 2, y: H - 120, vx: 0, vy: -650, plats: [], cam: 0, topY: H - 60, maxH: 0, tx: null, face: 1 };
      s.plats.push({ x: W / 2 - 40, y: H - 60, w: 80, type: "normal", vx: 0 });
      fill();
    },
    cont: function () {
      var p = s.plats.filter(function (q) { return q.type === "normal" && q.y > s.cam + 120 && q.y < s.cam + H - 60; })[0];
      if (!p) { p = { x: W / 2 - 40, y: s.cam + H - 140, w: 80, type: "normal", vx: 0 }; s.plats.push(p); }
      s.x = p.x + 40; s.y = p.y - 30; s.vy = -700;
    },
    update: function (dt) {
      var kd = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0);
      if (kd) { s.vx = kd * 380; s.tx = null; }
      else if (s.tx != null) s.vx = K.clamp((s.tx - s.x) * 8, -420, 420);
      else s.vx *= Math.pow(0.02, dt);
      if (Math.abs(s.vx) > 20) s.face = s.vx > 0 ? 1 : -1;
      s.x += s.vx * dt; if (s.x < -20) s.x += W + 40; if (s.x > W + 20) s.x -= W + 40;
      var oy = s.y; s.vy += 1350 * dt; s.y += s.vy * dt;
      s.plats.forEach(function (p) {
        if (p.vx) { p.x += p.vx * dt; if (p.x < 0 || p.x > W - p.w) p.vx *= -1; }
        if (p.gone) { p.y += 400 * dt; return; }
        if (s.vy > 0 && oy + 22 <= p.y && s.y + 22 >= p.y && s.x > p.x - 10 && s.x < p.x + p.w + 10) {
          if (p.type === "crumble") { p.gone = true; K.sfx("hit", 1.5); K.burst(p.x + p.w / 2, p.y, "#c49a6c", 10, 120, 3); return; }
          s.y = p.y - 22;
          if (p.spring && Math.abs(s.x - (p.x + 58)) < 22) { s.vy = -1250; K.sfx("power"); }
          else { s.vy = -700; K.sfx("jump", 1 + Math.random() * 0.1); }
        }
      });
      var target = s.y - H * 0.45;
      if (target < s.cam) s.cam = target;
      s.maxH = Math.max(s.maxH, Math.floor((H - 120 - s.y) / 10));
      s.plats = s.plats.filter(function (p) { return p.y < s.cam + H + 60; });
      fill();
      if (s.y > s.cam + H + 40) { K.sfx("lose"); K.over(s.maxH); }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        for (var i = 0; i < 6; i++) { var cy = ((i * 170 - s.cam * 0.3) % (H + 200) + H + 200) % (H + 200) - 100; c.globalAlpha = 0.7; K.circle((i * 113) % W, cy, 40, "#fff"); K.circle((i * 113) % W + 36, cy + 8, 28, "#fff"); c.globalAlpha = 1; }
      }
      c.save(); c.translate(0, -s.cam);
      s.plats.forEach(function (p) {
        if (K.spr("platform", p.x + p.w / 2, p.y + 8, p.w, 18)) { if (p.type !== "normal") K.rr(p.x, p.y, p.w, 16, 8, p.type === "move" ? "rgba(60,207,224,.4)" : "rgba(196,154,108,.5)"); }
        else {
          var col = p.type === "move" ? "#3ccfe0" : p.type === "crumble" ? "#c49a6c" : "#5ee38b";
          K.rr(p.x, p.y, p.w, 16, 8, col, K.shade(col, -0.3), 2);
          if (p.type === "crumble") { K.line(p.x + 24, p.y + 2, p.x + 30, p.y + 14, "rgba(0,0,0,.3)", 2); K.line(p.x + 54, p.y + 2, p.x + 48, p.y + 14, "rgba(0,0,0,.3)", 2); }
        }
        if (p.spring && !K.spr("spring", p.x + 58, p.y - 8, 24, 18)) { K.rr(p.x + 50, p.y - 12, 16, 12, 3, "#ff5c6c"); K.line(p.x + 50, p.y - 4, p.x + 66, p.y - 4, "#fff", 2); }
      });
      var sq = s.vy < 0 ? 1 : 1 + Math.min(s.vy / 3000, 0.1);
      if (!K.spr("hopper", s.x, s.y, 46 / sq, 46 * sq, { flip: s.face < 0 })) {
        c.save(); c.translate(s.x, s.y); c.scale(s.face, 1);
        K.rr(-18, -20, 36, 40, 16, "#ff8a3d", "#c45f1f", 2);
        K.circle(6, -6, 7, "#fff"); K.circle(8, -6, 3.5, "#10131c"); K.rr(-14, 16, 10, 8, 4, "#ffd166"); K.rr(4, 16, 10, 8, 4, "#ffd166");
        K.rr(10, 2, 12, 6, 3, "#ffd166");
        c.restore();
      }
      c.restore();
      K.text(String(s.maxH), 16, 30, { size: 28, align: "left", weight: 900, stroke: "#1b2a44", lw: 5 });
    },
    down: function (x) { s.tx = x; },
    move: function (x, y, d) { if (d) s.tx = x; },
    up: function () { s.tx = null; },
  };
  K.start(game);
})();
