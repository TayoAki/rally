(function () {
  var W = 600, H = 600, s, HOLES = [];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) HOLES.push({ x: 120 + c * 180, y: 200 + r * 145 });
  function pop() {
    var free = HOLES.map(function (h, i) { return i; }).filter(function (i) { return !s.up[i]; });
    if (!free.length) return;
    var i = K.pick(free), r = Math.random();
    var kind = s.time > 8 && r < 0.12 ? "rabbit" : r < 0.2 ? "gold" : "mole";
    var stay = Math.max(0.55, 1.25 - (60 - s.left) * 0.012) * (kind === "gold" ? 0.7 : 1);
    s.up[i] = { kind: kind, t: 0, stay: stay, hit: false };
  }
  function whack(i) {
    var m = s.up[i], h = HOLES[i];
    s.hammer = { x: h.x + 30, y: h.y - 40, t: 0.15 };
    if (!m || m.hit || m.t < 0.08) { K.sfx("tick"); s.miss++; return; }
    m.hit = true; m.t = Math.max(m.t, m.stay);
    if (m.kind === "rabbit") { s.score = Math.max(0, s.score - 50); s.left = Math.max(0, s.left - 3); K.sfx("bad"); K.pop("-50  -3s", h.x, h.y - 60, "#ff5c6c", 24); K.shake(8); s.combo = 0; return; }
    s.combo++;
    var pts = (m.kind === "gold" ? 50 : 10) + Math.min(s.combo, 10) * 2;
    s.score += pts; K.sfx(m.kind === "gold" ? "coin" : "hit", 1.2);
    K.pop("+" + pts, h.x, h.y - 70, m.kind === "gold" ? "#ffd166" : "#fff", 24); K.burst(h.x, h.y - 30, m.kind === "gold" ? "#ffd166" : "#c48a55", 10, 180, 3);
  }
  var game = {
    title: "Mole Smash", size: [W, H], bg: ["#8fd36b", "#4e9e3e"], accent: "#ff8a3d",
    how: "Tap the moles. Golden moles score big. Leave the rabbits alone!",
    init: function () {
      s = { up: {}, score: 0, left: 60, time: 0, next: 0.6, combo: 0, miss: 0, hammer: null };
      if (K.thumb) { s.up[1] = { kind: "mole", t: 0.3, stay: 9 }; s.up[3] = { kind: "gold", t: 0.3, stay: 9 }; s.up[8] = { kind: "rabbit", t: 0.3, stay: 9 }; s.up[5] = { kind: "mole", t: 0.3, stay: 9 }; }
    },
    update: function (dt) {
      s.time += dt; s.left -= dt; s.next -= dt;
      if (s.left <= 0) return K.over(s.score, { msg: "Time's up!" });
      if (s.next <= 0) { pop(); if (s.time > 20 && Math.random() < 0.4) pop(); s.next = Math.max(0.35, 0.9 - s.time * 0.01); }
      for (var i in s.up) {
        var m = s.up[i]; m.t += dt;
        if (m.t > m.stay + 0.3) { if (!m.hit && m.kind !== "rabbit") s.combo = 0; delete s.up[i]; }
      }
      if (s.hammer) { s.hammer.t -= dt; if (s.hammer.t <= 0) s.hammer = null; }
    },
    draw: function (c) {
      if (!K.bgArt()) for (var g = 0; g < 40; g++) K.line((g * 83) % W, ((g * 47) % H), (g * 83) % W + 4, ((g * 47) % H) - 10, "rgba(40,100,30,.4)", 3);
      HOLES.forEach(function (h, i) {
        if (!K.spr("hole", h.x, h.y + 10, 130, 60)) { K.circle(h.x, h.y + 10, 1, null); c.save(); c.scale(1, 0.42); K.circle(h.x, (h.y + 12) / 0.42, 62, "#5a3a22"); K.circle(h.x, (h.y + 8) / 0.42, 54, "#2a1a10"); c.restore(); }
        var m = s.up[i];
        if (m) {
          var k = m.t < 0.12 ? m.t / 0.12 : m.t > m.stay ? Math.max(0, 1 - (m.t - m.stay) / 0.3) : 1;
          var y = h.y + 10 - k * 70;
          c.save(); c.beginPath(); c.rect(h.x - 80, h.y - 120, 160, 132); c.clip();
          var key = m.kind === "gold" ? "mole-gold" : m.kind;
          if (!K.spr(key, h.x, y, 96, 96)) {
            var body = m.kind === "rabbit" ? "#f1ece4" : m.kind === "gold" ? "#ffcf3c" : "#9a6a44";
            if (m.kind === "rabbit") { K.rr(h.x - 22, y - 70, 14, 44, 7, body, "#d6cfc2"); K.rr(h.x + 8, y - 70, 14, 44, 7, body, "#d6cfc2"); K.rr(h.x - 18, y - 64, 6, 32, 3, "#ffb3c1"); K.rr(h.x + 12, y - 64, 6, 32, 3, "#ffb3c1"); }
            K.rr(h.x - 38, y - 34, 76, 90, 36, body, K.shade(body, -0.3), 2);
            if (m.hit) { K.line(h.x - 20, y - 12, h.x - 8, y - 2, "#10131c", 3); K.line(h.x - 20, y - 2, h.x - 8, y - 12, "#10131c", 3); K.line(h.x + 8, y - 12, h.x + 20, y - 2, "#10131c", 3); K.line(h.x + 8, y - 2, h.x + 20, y - 12, "#10131c", 3); }
            else { K.circle(h.x - 14, y - 6, 6, "#10131c"); K.circle(h.x + 14, y - 6, 6, "#10131c"); K.circle(h.x - 12, y - 8, 2, "#fff"); K.circle(h.x + 16, y - 8, 2, "#fff"); }
            K.circle(h.x, y + 8, 7, m.kind === "rabbit" ? "#ffb3c1" : "#ff7a8a");
            if (m.kind !== "rabbit") { K.rr(h.x - 7, y + 14, 6, 8, 2, "#fff"); K.rr(h.x + 1, y + 14, 6, 8, 2, "#fff"); }
          }
          c.restore();
        }
        K.text(String([7, 8, 9, 4, 5, 6, 1, 2, 3][i]), h.x + 60, h.y + 36, { size: 12, color: "rgba(0,0,0,.3)", shadow: false });
      });
      if (s.hammer && !K.spr("hammer", s.hammer.x, s.hammer.y, 80, 80, { rot: -0.6 })) {
        c.save(); c.translate(s.hammer.x, s.hammer.y); c.rotate(-0.6);
        K.rr(-6, 0, 12, 60, 4, "#a8703f"); K.rr(-30, -22, 60, 30, 8, "#ff5c6c", "#b8323f", 2); c.restore();
      }
      K.rr(0, 0, W, 64, 0, "rgba(0,0,0,.2)");
      K.text(String(s.score), 20, 34, { size: 30, align: "left", weight: 900 });
      K.text(Math.ceil(Math.max(0, s.left)) + "s", W / 2, 34, { size: 28, weight: 900, color: s.left < 10 ? "#ffd166" : "#fff" });
      if (s.combo > 2) K.text("x" + s.combo, W - 70, 34, { size: 20, weight: 900, color: "#ffd166" });
    },
    down: function (x, y) {
      var best = -1, bd = 1e9;
      HOLES.forEach(function (h, i) { var d = K.dist(x, y, h.x, h.y - 20); if (d < bd) { bd = d; best = i; } });
      if (bd < 90) whack(best); else K.sfx("tick");
    },
    key: function (k, d) { var n = "789456123".indexOf(k); if (d && n >= 0) whack(n); },
  };
  K.start(game);
})();
