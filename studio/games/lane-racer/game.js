(function () {
  var W = 540, H = 720, LANES = 4, RL = 70, RW = W - RL * 2, LW = RW / LANES, PY = H - 130, s, sw = null;
  var CARC = ["#ff5c6c", "#3ccfe0", "#ffd166", "#b47cff", "#5ee38b", "#ff9f45", "#f1f1f1"];
  function laneX(l) { return RL + LW * l + LW / 2; }
  function spawn() {
    var free = [0, 1, 2, 3].filter(function (l) { return !s.cars.some(function (c) { return c.lane === l && c.y < 140; }); });
    if (free.length < 2) return;
    var lane = K.pick(free), big = Math.random() < 0.2;
    if (Math.random() < 0.08) { s.boosts.push({ lane: lane, y: -40 }); return; }
    s.cars.push({ lane: lane, y: -80, v: K.rand(0.35, 0.6), big: big, col: K.pick(CARC) });
  }
  function move(d) { var n = K.clamp(s.lane + d, 0, LANES - 1); if (n !== s.lane) { s.lane = n; K.sfx("swish", 1.4); } }
  var game = {
    title: "Lane Racer", size: [W, H], bg: "#2f6b3a", accent: "#ff5c6c",
    how: "Left/right arrows or swipe to change lanes.",
    init: function () {
      s = { lane: 1, x: laneX(1), speed: 420, dist: 0, cars: [], boosts: [], next: 0.6, boost: 0, road: 0, dead: false, near: 0 };
      if (K.thumb) { for (var i = 0; i < 4; i++) { spawn(); s.cars[s.cars.length - 1] && (s.cars[s.cars.length - 1].y = 120 + i * 110); } }
    },
    cont: function () { s.dead = false; s.cars = s.cars.filter(function (c) { return c.y < PY - 260; }); s.boost = 1.5; },
    update: function (dt) {
      if (s.dead) return;
      s.speed = Math.min(420 + s.dist / 25, 900) * (s.boost > 0 ? 1.4 : 1);
      s.boost -= dt; s.dist += s.speed * dt; s.road = (s.road + s.speed * dt) % 80;
      s.x += (laneX(s.lane) - s.x) * Math.min(1, dt * 14);
      s.next -= dt * s.speed / 420;
      if (s.next <= 0) { spawn(); s.next = Math.max(0.28, 0.75 - s.dist / 40000); }
      s.cars.forEach(function (c) { c.y += s.speed * (1 - c.v) * dt; });
      s.boosts.forEach(function (b) { b.y += s.speed * dt; });
      s.cars = s.cars.filter(function (c) { if (c.y > H + 100) { s.near++; return false; } return true; });
      for (var i = s.boosts.length - 1; i >= 0; i--) {
        var b = s.boosts[i];
        if (b.lane === s.lane && Math.abs(b.y - PY) < 50) { s.boosts.splice(i, 1); s.boost = 2.5; K.sfx("power"); s.dist += 500; K.pop("Boost!", s.x, PY - 70, "#7cf7ff"); }
        else if (b.y > H + 40) s.boosts.splice(i, 1);
      }
      var hit = s.cars.find(function (c) { var h = c.big ? 70 : 52; return Math.abs(laneX(c.lane) - s.x) < LW * 0.62 && Math.abs(c.y - PY) < h; });
      if (hit) {
        s.dead = true; K.sfx("boom"); K.shake(16); K.burst(s.x, PY - 30, "#ffb347", 30, 280, 4); K.vibrate(80);
        setTimeout(function () { K.over(Math.floor(s.dist / 10)); }, 500);
      }
    },
    draw: function (c) {
      if (!K.img("road")) {
        for (var t = -1; t < 10; t++) { var y = t * 80 + s.road; K.rr(0, y, RL, 80, 0, t % 2 ? "#2f6b3a" : "#347641"); K.rr(W - RL, y, RL, 80, 0, t % 2 ? "#2f6b3a" : "#347641"); }
        K.rr(RL, 0, RW, H, 0, "#3d4252");
        for (var t2 = -1; t2 < 10; t2++) { var y2 = t2 * 80 + s.road; K.rr(RL - 8, y2, 8, 40, 0, "#ff5c6c"); K.rr(RL - 8, y2 + 40, 8, 40, 0, "#fff"); K.rr(W - RL, y2, 8, 40, 0, "#ff5c6c"); K.rr(W - RL, y2 + 40, 8, 40, 0, "#fff"); for (var l = 1; l < LANES; l++) K.rr(RL + LW * l - 3, y2 + 10, 6, 40, 3, "rgba(255,255,255,.6)"); }
      } else { var im = K.img("road"), yy = s.road % H; c.drawImage(im, 0, yy - H, W, H); c.drawImage(im, 0, yy, W, H); }
      s.boosts.forEach(function (b) { var x = laneX(b.lane); K.glow("#7cf7ff", 14); K.poly([x, b.y - 22, x + 18, b.y + 10, x - 18, b.y + 10], "#7cf7ff"); K.noGlow(); });
      function car(x, y, col, big, key) {
        var w = big ? 62 : 54, h = big ? 120 : 96;
        if (K.spr(key, x, y, w, h)) return;
        K.rr(x - w / 2, y - h / 2, w, h, 12, col, K.shade(col, -0.35), 2);
        K.rr(x - w / 2 + 7, y - h / 2 + (big ? 10 : 18), w - 14, big ? 26 : 22, 6, "rgba(20,30,50,.8)");
        K.rr(x - w / 2 + 7, y + h / 2 - 28, w - 14, 16, 5, "rgba(20,30,50,.7)");
        K.rr(x - w / 2 - 3, y - h / 2 + 14, 5, 18, 2, "#1b1f2a"); K.rr(x + w / 2 - 2, y - h / 2 + 14, 5, 18, 2, "#1b1f2a"); K.rr(x - w / 2 - 3, y + h / 2 - 32, 5, 18, 2, "#1b1f2a"); K.rr(x + w / 2 - 2, y + h / 2 - 32, 5, 18, 2, "#1b1f2a");
      }
      s.cars.forEach(function (cr) { car(laneX(cr.lane), cr.y, cr.col, cr.big, cr.big ? "traffic-2" : "traffic-1"); });
      if (!s.dead || Math.floor(K.t * 10) % 2) {
        car(s.x, PY, "#ff5c6c", false, "car");
        if (s.boost > 0) { K.poly([s.x - 12, PY + 48, s.x + 12, PY + 48, s.x, PY + 80 + Math.random() * 20], "#7cf7ff"); }
      }
      K.rr(10, 10, 150, 64, 12, "rgba(0,0,0,.4)");
      K.text(Math.floor(s.dist / 10) + " m", 22, 32, { size: 22, align: "left", weight: 900 });
      K.text(Math.round(s.speed / 4) + " km/h", 22, 58, { size: 15, align: "left", color: s.boost > 0 ? "#7cf7ff" : "rgba(255,255,255,.8)" });
    },
    down: function (x, y) { sw = { x: x, y: y }; },
    up: function (x, y) {
      if (!sw) return; var dx = x - sw.x; sw = null;
      if (Math.abs(dx) > 25) move(dx > 0 ? 1 : -1); else move(x < s.x ? -1 : 1);
    },
    key: function (k, d) { if (!d) return; if (k === "arrowleft" || k === "a") move(-1); if (k === "arrowright" || k === "d") move(1); },
  };
  K.start(game);
})();
