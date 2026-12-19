(function () {
  var W = 540, H = 720, FLOOR = 500, s;
  function spawn() {
    var lvl = Math.min(9, Math.floor(s.t / 20)), len = K.clamp(3 + Math.floor(lvl / 2) + K.ri(-1, 1), 3, 9), w;
    for (var i = 0; i < 20; i++) { w = WORDS.random(len); if (w && !s.drops.some(function (d) { return d.w[0] === w[0]; })) break; }
    if (!w) w = WORDS.random(4);
    s.drops.push({ w: w, x: K.rand(70, W - 70), y: -20, v: 26 + lvl * 6 + K.rand(0, 10), hue: K.ri(0, 360) });
  }
  function target() {
    if (s.lock && s.drops.indexOf(s.lock) >= 0) return s.lock;
    s.lock = null; return null;
  }
  function type(ch) {
    var t = target();
    if (!t) {
      var cands = s.drops.filter(function (d) { return d.w[0] === ch; }).sort(function (a, b) { return b.y - a.y; });
      if (!cands.length) { s.miss++; s.combo = 0; K.sfx("bad"); s.shake = 0.2; return; }
      t = s.lock = cands[0]; t.typed = 0;
    }
    if (t.w[t.typed] === ch) {
      t.typed++; K.sfx("tick", 1.2);
      if (t.typed >= t.w.length) {
        s.combo++; var p = t.w.length * 10 * Math.min(5, 1 + Math.floor(s.combo / 5)); s.score += p; s.words++;
        K.burst(t.x, t.y, K.hsl(t.hue, 80, 65), 16, 160, 4); K.pop("+" + p, t.x, t.y - 20, "#fff", 22); K.sfx("coin", 1 + Math.min(1, s.combo * 0.04));
        s.drops.splice(s.drops.indexOf(t), 1); s.lock = null;
      }
    } else { s.miss++; s.combo = 0; K.sfx("bad"); s.shake = 0.2; }
  }
  var game = {
    title: "Word Rain", size: [W, H], bg: ["#20335c", "#0b1226"], accent: "#7ec8ff", typing: true,
    how: "Type the falling words before they reach the ground.",
    init: function () { s = { drops: [], t: 0, next: 0.5, lives: 3, score: 0, combo: 0, miss: 0, words: 0, lock: null, shake: 0 }; if (K.thumb) for (var i = 0; i < 5; i++) { spawn(); s.drops[i].y = 60 + i * 80; } },
    cont: function () { s.lives = 2; s.drops = []; s.lock = null; },
    update: function (dt) {
      if (K.thumb) return;
      s.t += dt; s.shake = Math.max(0, s.shake - dt); s.next -= dt;
      if (s.next <= 0) { spawn(); s.next = Math.max(0.9, 2.6 - s.t / 45); }
      for (var i = s.drops.length - 1; i >= 0; i--) {
        var d = s.drops[i]; d.y += d.v * dt;
        if (d.y > FLOOR) {
          s.drops.splice(i, 1); if (d === s.lock) s.lock = null; s.lives--; s.combo = 0; K.sfx("hit"); K.shake(8); K.burst(d.x, FLOOR, "#7ec8ff", 10, 120, 3);
          if (s.lives <= 0) return K.over(s.score, { msg: s.words + " words typed" });
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt("background")) {
        for (var i = 0; i < 40; i++) { var rx = (i * 97) % W, ry = ((i * 53 + K.t * 120) % FLOOR); K.line(rx, ry, rx - 3, ry + 14, "rgba(150,200,255,.18)", 1.5); }
        K.rr(0, FLOOR, W, H - FLOOR, 0, "#13203d"); K.line(0, FLOOR, W, FLOOR, "#7ec8ff", 3);
      }
      s.drops.forEach(function (d) {
        var col = K.hsl(d.hue, 75, 62), tw = d.w.length * 15 + 26, locked = d === s.lock;
        K.rr(d.x - tw / 2, d.y - 18, tw, 36, 18, locked ? "#fff" : "rgba(10,18,38,.8)", col, locked ? 4 : 2);
        var x0 = d.x - (d.w.length * 15) / 2 + 7.5;
        for (var j = 0; j < d.w.length; j++) K.text(d.w[j], x0 + j * 15, d.y + 1, { size: 20, weight: 900, color: locked && j < d.typed ? "#29b765" : locked ? "#0b1226" : "#fff", shadow: false });
      });
      K.text(String(s.score), 24, 34, { size: 26, weight: 900, align: "left" });
      for (var h = 0; h < 3; h++) K.circle(W - 70 - h * 26, 34, 9, h < s.lives ? "#7ec8ff" : "rgba(255,255,255,.18)");
      if (s.combo >= 5) K.text("Combo x" + Math.min(5, 1 + Math.floor(s.combo / 5)), W / 2, 34, { size: 18, color: "#ffe680" });
      Kbd.draw(FLOOR + 18, null, 52);
    },
    down: function (x, y) { var k = Kbd.hit(x, y); if (k && k.length === 1) type(k); else if (k === "back") s.lock = null; },
    key: function (k, d) { if (!d) return; if (/^[a-z]$/.test(k)) type(k); else if (k === "escape" || k === "backspace") s.lock = null; },
  };
  K.start(game);
})();
