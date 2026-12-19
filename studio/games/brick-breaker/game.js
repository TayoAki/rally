(function () {
  var W = 540, H = 720, COLS = 9, BW = 56, BH = 22, GAP = 4, TOP = 90;
  var ROWC = ["#ff5c6c", "#ff9f45", "#ffd166", "#5ee38b", "#3ccfe0", "#6f8cff", "#b47cff", "#ff6fb5"];
  var s;
  function layout(level) {
    var bricks = [], rows = Math.min(5 + level, 10), seed = K.rng(level * 977 + 13), kind = level % 4;
    var left = (W - (COLS * BW + (COLS - 1) * GAP)) / 2;
    for (var r = 0; r < rows; r++) for (var c = 0; c < COLS; c++) {
      var keep = kind === 0 ? true
        : kind === 1 ? (r + c) % 2 === 0 || r < 2
        : kind === 2 ? Math.abs(c - 4) <= r * 0.7 + 1
        : seed() > 0.22;
      if (!keep) continue;
      var hp = 1 + (r < Math.floor(level / 2) ? 1 : 0) + (level > 5 && r === 0 ? 1 : 0);
      bricks.push({ x: left + c * (BW + GAP), y: TOP + r * (BH + GAP), hp: hp, max: hp, col: ROWC[r % ROWC.length] });
    }
    return bricks;
  }
  function newBall(stuck) { return { x: s.px, y: H - 72, vx: 0, vy: 0, r: 8, stuck: stuck }; }
  function speed() { return Math.min(380 + s.level * 22, 620) * (s.slow > 0 ? 0.65 : 1); }
  function launch(b) {
    var a = -Math.PI / 2 + K.rand(-0.35, 0.35), v = speed();
    b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.stuck = false;
  }
  function startLevel() {
    s.bricks = layout(s.level); s.balls = [newBall(true)]; s.drops = []; s.lasers = [];
    s.wide = 0; s.laser = 0; s.slow = 0;
  }
  function pw() { return s.wide > 0 ? 140 : 92; }
  function hitBrick(b, i) {
    b.hp--;
    K.sfx("blip", 1 + (s.combo % 8) * 0.06);
    s.combo++;
    if (b.hp <= 0) {
      s.bricks.splice(i, 1);
      s.score += 10 * s.level + s.combo;
      K.burst(b.x + BW / 2, b.y + BH / 2, b.col, 10, 180, 3);
      if (Math.random() < 0.13) s.drops.push({ x: b.x + BW / 2, y: b.y + BH / 2, t: K.pick(["W", "W", "M", "L", "S", "+"].slice(0, s.lives < 5 ? 6 : 5)) });
    } else s.score += 5;
  }
  var game = {
    title: "Brick Breaker", size: [W, H], bg: ["#141a33", "#0a0d1c"], accent: "#ff5c6c",
    how: "Drag or use the arrows. Tap or Space to launch.",
    init: function () {
      s = { px: W / 2, level: 1, score: 0, lives: 3, combo: 0, keysV: 0 };
      startLevel();
      if (K.thumb) { var b = s.balls[0]; b.stuck = false; b.x = W * 0.62; b.y = H * 0.62; }
    },
    cont: function () { s.lives = 1; s.balls = [newBall(true)]; },
    update: function (dt) {
      var kd = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0);
      if (kd) s.px += kd * 620 * dt;
      s.px = K.clamp(s.px, pw() / 2, W - pw() / 2);
      s.wide -= dt; s.laser -= dt; s.slow -= dt;
      if (s.laser > 0) {
        s.lcd = (s.lcd || 0) - dt;
        if (s.lcd <= 0) { s.lcd = 0.28; s.lasers.push({ x: s.px - pw() / 2 + 8, y: H - 80 }, { x: s.px + pw() / 2 - 8, y: H - 80 }); K.sfx("shoot"); }
      }
      for (var li = s.lasers.length - 1; li >= 0; li--) {
        var L = s.lasers[li]; L.y -= 700 * dt;
        var gone = L.y < 0;
        for (var j = s.bricks.length - 1; j >= 0 && !gone; j--) {
          var bk = s.bricks[j];
          if (L.x > bk.x && L.x < bk.x + BW && L.y > bk.y && L.y < bk.y + BH) { hitBrick(bk, j); gone = true; }
        }
        if (gone) s.lasers.splice(li, 1);
      }
      var py = H - 60;
      for (var bi = s.balls.length - 1; bi >= 0; bi--) {
        var b = s.balls[bi];
        if (b.stuck) { b.x = s.px; b.y = py - 10 - b.r; continue; }
        var v = Math.hypot(b.vx, b.vy), want = speed();
        if (Math.abs(v - want) > 1) { b.vx *= want / v; b.vy *= want / v; }
        var steps = Math.ceil((v * dt) / 4);
        for (var st = 0; st < steps; st++) {
          b.x += (b.vx * dt) / steps; b.y += (b.vy * dt) / steps;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); K.sfx("tick"); }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); K.sfx("tick"); }
          if (b.y < b.r + 50) { b.y = b.r + 50; b.vy = Math.abs(b.vy); K.sfx("tick"); }
          if (b.vy > 0 && b.y + b.r >= py && b.y + b.r <= py + 16 && Math.abs(b.x - s.px) <= pw() / 2 + b.r) {
            var off = K.clamp((b.x - s.px) / (pw() / 2), -1, 1), a = -Math.PI / 2 + off * 1.05, sp = Math.hypot(b.vx, b.vy);
            b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.y = py - b.r; s.combo = 0; K.sfx("place");
          }
          for (var i = s.bricks.length - 1; i >= 0; i--) {
            var k = s.bricks[i];
            if (b.x + b.r > k.x && b.x - b.r < k.x + BW && b.y + b.r > k.y && b.y - b.r < k.y + BH) {
              var ox = Math.min(b.x + b.r - k.x, k.x + BW - (b.x - b.r)), oy = Math.min(b.y + b.r - k.y, k.y + BH - (b.y - b.r));
              if (ox < oy) b.vx = b.x < k.x + BW / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
              else b.vy = b.y < k.y + BH / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
              hitBrick(k, i);
              break;
            }
          }
        }
        if (b.y > H + 20) s.balls.splice(bi, 1);
      }
      if (!s.balls.length) {
        s.lives--; K.sfx("lose"); K.shake(10); s.combo = 0;
        if (s.lives <= 0) return K.over(s.score);
        s.balls = [newBall(true)]; s.wide = s.laser = s.slow = 0;
      }
      for (var d = s.drops.length - 1; d >= 0; d--) {
        var dr = s.drops[d]; dr.y += 170 * dt;
        if (dr.y > py - 8 && dr.y < py + 18 && Math.abs(dr.x - s.px) < pw() / 2 + 12) {
          s.drops.splice(d, 1); K.sfx("power"); s.score += 25;
          if (dr.t === "W") s.wide = 12;
          if (dr.t === "L") s.laser = 8;
          if (dr.t === "S") s.slow = 8;
          if (dr.t === "+") { s.lives++; K.pop("+1 life", s.px, py - 30, "#5ee38b"); }
          if (dr.t === "M") {
            var src = s.balls.find(function (q) { return !q.stuck; }) || s.balls[0];
            for (var m = 0; m < 2; m++) { var nb = { x: src.x, y: src.y, r: 8, stuck: false, vx: 0, vy: 0 }; launch(nb); s.balls.push(nb); }
          }
        } else if (dr.y > H + 20) s.drops.splice(d, 1);
      }
      if (!s.bricks.length) {
        s.score += 100 * s.level; K.sfx("win"); K.pop("Level " + (s.level + 1), W / 2, H / 2, "#ffd166", 34);
        s.level++; startLevel();
      }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        c.strokeStyle = "rgba(255,255,255,.04)"; c.lineWidth = 1;
        for (var gx = 0; gx < W; gx += 30) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
      }
      s.bricks.forEach(function (b) {
        var col = b.hp < b.max ? K.shade(b.col, -0.25) : b.col;
        if (K.img("brick")) {
          K.spr("brick", b.x + BW / 2, b.y + BH / 2, BW, BH);
          c.globalCompositeOperation = "multiply"; K.rr(b.x, b.y, BW, BH, 5, col); c.globalCompositeOperation = "source-over";
        } else {
          K.rr(b.x, b.y, BW, BH, 5, K.grad(0, b.y, 0, b.y + BH, [K.shade(col, 0.25), col, K.shade(col, -0.2)]));
          K.rr(b.x + 3, b.y + 3, BW - 6, 4, 2, "rgba(255,255,255,.35)");
        }
        if (b.max > 1) for (var h = 0; h < b.hp; h++) K.circle(b.x + BW / 2 - (b.hp - 1) * 5 + h * 10, b.y + BH / 2 + 2, 2.5, "rgba(0,0,0,.4)");
      });
      s.drops.forEach(function (d) {
        var col = { W: "#3ccfe0", M: "#b47cff", L: "#ff5c6c", S: "#ffd166", "+": "#5ee38b" }[d.t];
        K.rr(d.x - 16, d.y - 10, 32, 20, 10, col, "#fff", 1.5);
        K.text(d.t, d.x, d.y + 1, { size: 13, weight: 900, shadow: false, color: "#10131c" });
      });
      s.lasers.forEach(function (L) { K.rr(L.x - 2, L.y - 10, 4, 14, 2, "#ff8a8a"); });
      var py = H - 60, w = pw();
      if (!K.spr("paddle", s.px, py + 8, w, 18)) {
        K.glow(s.laser > 0 ? "#ff5c6c" : "#3ccfe0", 14);
        K.rr(s.px - w / 2, py, w, 16, 8, K.grad(0, py, 0, py + 16, ["#e8f6ff", "#7fb6ff", "#3b6fd6"]));
        K.noGlow();
        if (s.laser > 0) { K.rr(s.px - w / 2 + 4, py - 6, 8, 8, 2, "#ff5c6c"); K.rr(s.px + w / 2 - 12, py - 6, 8, 8, 2, "#ff5c6c"); }
      }
      s.balls.forEach(function (b) {
        if (!K.spr("ball", b.x, b.y, b.r * 2, b.r * 2)) { K.glow("#fff", 12); K.ball(b.x, b.y, b.r, "#ffe9a8"); K.noGlow(); }
      });
      K.text(String(s.score), 16, 26, { size: 24, align: "left", weight: 900 });
      K.text("Level " + s.level, W / 2, 26, { size: 18, color: "rgba(255,255,255,.8)" });
      for (var l = 0; l < s.lives; l++) K.ball(22 + l * 18, 52, 6, "#ffe9a8");
      if (K.state === "play" && s.balls.length === 1 && s.balls[0].stuck) K.text("Tap or press Space to launch", W / 2, H - 120, { size: 17, color: "rgba(255,255,255,.75)" });
    },
    down: function (x) { s.px = x; s.balls.forEach(function (b) { if (b.stuck) launch(b); }); },
    move: function (x) { s.px = x; },
    key: function (k, d) { if (d && (k === " " || k === "arrowup" || k === "w")) s.balls.forEach(function (b) { if (b.stuck) launch(b); }); },
  };
  K.start(game);
})();
