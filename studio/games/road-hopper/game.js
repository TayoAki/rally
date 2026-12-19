(function () {
  var W = 540, H = 720, C = 60, COLS = 9, s, sw = null;
  // Row index grows upward. Row r sits at world y = -r*C; camera follows.
  function makeRow(r) {
    if (r < 3) return { type: "grass", items: [], trees: r === 0 ? [] : treeCols(r) };
    var prev = s.rows[r - 1], roll = Math.random();
    var type = prev && prev.type !== "grass" && Math.random() < 0.45 ? "grass" : roll < 0.55 ? "road" : roll < 0.85 ? "river" : "grass";
    var diff = Math.min(r / 120, 1);
    var row = { type: type, items: [], trees: type === "grass" ? treeCols(r) : [] };
    if (type === "road") {
      row.dir = Math.random() < 0.5 ? 1 : -1; row.speed = (70 + Math.random() * 90) * (1 + diff);
      var truck = Math.random() < 0.3, len = truck ? 2.6 : 1.5, n = truck ? 2 : K.ri(2, 3), gap = W / n;
      for (var i = 0; i < n; i++) row.items.push({ x: i * gap + Math.random() * gap * 0.5, len: len * C, truck: truck, col: K.pick(["#ff5c6c", "#3ccfe0", "#ffd166", "#b47cff", "#ff9f45"]) });
    } else if (type === "river") {
      row.dir = prev && prev.type === "river" ? -prev.dir : Math.random() < 0.5 ? 1 : -1; row.speed = (50 + Math.random() * 50) * (1 + diff * 0.6);
      var m = K.ri(2, 3), g2 = (W + 200) / m;
      for (var j = 0; j < m; j++) row.items.push({ x: j * g2, len: K.ri(2, 4) * C * (1.1 - diff * 0.3) });
    }
    return row;
  }
  function treeCols(r) { var t = []; for (var c = 0; c < COLS; c++) if (c !== 4 && Math.random() < 0.18) t.push(c); return t; }
  function ensure(upTo) { while (s.rows.length <= upTo) s.rows.push(makeRow(s.rows.length)); }
  function blocked(col, row) { var R = s.rows[row]; return !R || col < 0 || col >= COLS || (R.type === "grass" && R.trees.indexOf(col) >= 0); }
  function hop(dc, dr) {
    if (s.dead || s.anim > 0) return;
    var nc = Math.round(s.col) + dc, nr = s.row + dr;
    if (nr < 0 || blocked(nc, nr)) { K.sfx("tick"); return; }
    s.from = { x: s.x, y: s.row }; s.col = nc; s.row = nr; s.x = nc * C + C / 2; s.anim = 0.12; s.face = dc ? (dc > 0 ? 1 : -1) * Math.PI / 2 : dr > 0 ? 0 : Math.PI;
    ensure(s.row + 16); K.sfx("jump", 1.3);
    if (s.row > s.best) { s.best = s.row; s.score = s.best; }
  }
  function die(why) { if (s.dead) return; s.dead = true; s.why = why; K.sfx(why === "water" ? "swish" : "hit"); K.shake(10); K.burst(s.x, -s.row * C - C / 2, why === "water" ? "#7cd6ff" : "#ff5c6c", 18); setTimeout(function () { K.over(s.score); }, 500); }
  var game = {
    title: "Road Hopper", size: [W, H], bg: "#5bbf6a", accent: "#ffb347",
    how: "Arrows or swipe to hop. Tap to hop forward.",
    init: function () {
      s = { rows: [], col: 4, row: 0, x: 4 * C + C / 2, anim: 0, cam: 0, score: 0, best: 0, dead: false, face: 0, push: 0 };
      ensure(20);
      if (K.thumb) { s.row = 5; s.best = 5; s.cam = 5 * C; }
    },
    cont: function () {
      s.dead = false;
      for (var r = s.row; r >= 0; r--) if (s.rows[r].type === "grass") { s.row = r; break; }
      var R = s.rows[s.row]; s.col = 4; while (R.trees.indexOf(s.col) >= 0) s.col++; s.x = s.col * C + C / 2; s.cam = Math.max(s.cam, (s.row - 3) * C) - C;
    },
    update: function (dt) {
      s.anim = Math.max(0, s.anim - dt);
      var targetCam = Math.max(0, (s.row - 3) * C);
      s.cam += (targetCam - s.cam) * Math.min(1, dt * 4);
      s.cam += dt * Math.min(12 + s.best * 0.15, 30) * (s.best > 2 ? 1 : 0);
      s.rows.forEach(function (R, r) {
        if (r < s.cam / C - 4 || r > s.cam / C + 16) return;
        R.items.forEach(function (it) {
          it.x += R.dir * R.speed * dt;
          var span = W + it.len + 160;
          if (R.dir > 0 && it.x > W + 80) it.x -= span; if (R.dir < 0 && it.x + it.len < -80) it.x += span;
        });
      });
      if (s.dead) return;
      var R = s.rows[s.row];
      if (s.anim <= 0) {
        if (R.type === "road") R.items.forEach(function (it) { if (s.x > it.x + 6 && s.x < it.x + it.len - 6) die("car"); });
        if (R.type === "river") {
          var on = R.items.find(function (it) { return s.x > it.x + 4 && s.x < it.x + it.len - 4; });
          if (!on) die("water"); else { s.x += R.dir * R.speed * dt; s.col = (s.x - C / 2) / C; if (s.x < 0 || s.x > W) die("water"); }
        }
      }
      var py = s.row * C;
      if (py < s.cam - C * 1.6) die("left");
    },
    draw: function (c) {
      c.save(); c.translate(0, s.cam + H - C);
      var first = Math.max(0, Math.floor(s.cam / C) - 1), last = first + 14;
      ensure(last + 1);
      for (var r = first; r <= last; r++) {
        var R = s.rows[r], y = -r * C;
        var col = R.type === "grass" ? (r % 2 ? "#6fce7c" : "#66c674") : R.type === "road" ? "#3d4252" : "#3aa6e0";
        c.fillStyle = col; c.fillRect(0, y - C, W, C);
        if (R.type === "road") for (var x = 10; x < W; x += 60) K.rr(x, y - C / 2 - 2, 30, 4, 2, "rgba(255,255,255,.35)");
        if (R.type === "river") for (var w = 0; w < 6; w++) K.rr(((w * 97 + K.t * 20 * R.dir) % W + W) % W, y - C + 12 + (w % 3) * 14, 26, 3, 2, "rgba(255,255,255,.3)");
        R.trees.forEach(function (tc) {
          var tx = tc * C + C / 2;
          K.circle(tx, y - C / 2 + 4, 22, "#2f8a45"); K.circle(tx - 6, y - C / 2 - 4, 14, "#3fae5f"); K.circle(tx + 7, y - C / 2 - 2, 12, "#3fae5f");
        });
        R.items.forEach(function (it) {
          var cy = y - C / 2;
          if (R.type === "road") {
            var key = it.truck ? "truck" : "car";
            if (!K.spr(key, it.x + it.len / 2, cy, it.len, C * 0.72, { flip: R.dir < 0 })) {
              K.rr(it.x, cy - 20, it.len, 40, 10, it.col); K.rr(it.x + (R.dir > 0 ? it.len - 30 : 8), cy - 15, 22, 30, 6, "rgba(200,235,255,.85)");
              K.circle(it.x + 14, cy - 21, 6, "#1b1f2a"); K.circle(it.x + it.len - 14, cy - 21, 6, "#1b1f2a"); K.circle(it.x + 14, cy + 21, 6, "#1b1f2a"); K.circle(it.x + it.len - 14, cy + 21, 6, "#1b1f2a");
            }
          } else if (!K.spr("log", it.x + it.len / 2, cy, it.len, C * 0.7)) {
            K.rr(it.x, cy - 20, it.len, 40, 18, "#8a5a33"); K.rr(it.x + 6, cy - 12, it.len - 12, 6, 3, "#a8703f"); K.circle(it.x + 14, cy, 10, "#c48a55");
          }
        });
      }
      if (!(s.dead && s.why === "water")) {
        var hy = -s.row * C - C / 2 - (s.anim > 0 ? Math.sin((s.anim / 0.12) * Math.PI) * 14 : 0);
        if (!K.spr("hopper", s.x, hy, 44, 44, { rot: s.face })) {
          c.save(); c.translate(s.x, hy); c.rotate(s.face);
          K.rr(-16, -16, 32, 32, 12, "#ffffff", "#d6d0c4", 2); K.rr(-6, -22, 12, 10, 4, "#ff8a3d"); K.rr(-12, 14, 8, 6, 3, "#ffb347"); K.rr(4, 14, 8, 6, 3, "#ffb347");
          K.circle(-7, -6, 3, "#10131c"); K.circle(7, -6, 3, "#10131c"); K.rr(-5, -16, 10, 6, 3, "#ff5c6c");
          c.restore();
        }
      }
      c.restore();
      K.text(String(s.score), 16, 30, { size: 30, align: "left", weight: 900, stroke: "#1b2a44", lw: 5 });
    },
    down: function (x, y) { sw = { x: x, y: y }; },
    up: function (x, y) {
      if (!sw) return;
      var dx = x - sw.x, dy = y - sw.y; sw = null;
      if (Math.hypot(dx, dy) < 20) return hop(0, 1);
      if (Math.abs(dx) > Math.abs(dy)) hop(dx > 0 ? 1 : -1, 0); else hop(0, dy < 0 ? 1 : -1);
    },
    key: function (k, d) {
      if (!d) return;
      if (k === "arrowup" || k === "w" || k === " ") hop(0, 1);
      if (k === "arrowdown" || k === "s") hop(0, -1);
      if (k === "arrowleft" || k === "a") hop(-1, 0);
      if (k === "arrowright" || k === "d") hop(1, 0);
    },
  };
  K.start(game);
})();
