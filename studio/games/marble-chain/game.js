(function () {
  var W = 800, H = 600, CX = 400, CY = 310, D = 30, s;
  var COLS = ["#ff5c6c", "#ffd166", "#5ee38b", "#3ccfe0", "#b47cff", "#ff9f45"];
  var path = [], lens = [], TOTAL = 0;
  (function () {
    var turns = 1.75, n = 900;
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = Math.PI + t * turns * Math.PI * 2, r = 285 - t * 175;
      path.push([CX + Math.cos(a) * r * 1.32, CY + Math.sin(a) * r * 0.98]);
    }
    lens.push(0);
    for (var j = 1; j < path.length; j++) lens.push(lens[j - 1] + K.dist(path[j - 1][0], path[j - 1][1], path[j][0], path[j][1]));
    TOTAL = lens[lens.length - 1];
  })();
  function at(d) {
    if (d <= 0) return path[0];
    var lo = 0, hi = lens.length - 1;
    while (lo < hi - 1) { var m = (lo + hi) >> 1; if (lens[m] < d) lo = m; else hi = m; }
    var k = (d - lens[lo]) / (lens[hi] - lens[lo] || 1);
    return [K.lerp(path[lo][0], path[hi][0], k), K.lerp(path[lo][1], path[hi][1], k)];
  }
  function level() {
    s.ncol = Math.min(3 + Math.ceil(s.level / 2), 6); s.chain = [];
    var n = 34 + s.level * 8;
    for (var i = 0; i < n; i++) { var col = i > 0 && Math.random() < 0.45 ? s.chain[i - 1].c : K.ri(0, s.ncol - 1); s.chain.push({ d: -(n - i) * D, c: col }); }
    s.intro = true; s.cur = pickCol(); s.nxt = pickCol();
  }
  function present() { var set = {}; s.chain.forEach(function (m) { set[m.c] = 1; }); var a = Object.keys(set).map(Number); return a.length ? a : [0]; }
  function pickCol() { return K.pick(present()); }
  function touching(i) { return i + 1 < s.chain.length && s.chain[i + 1].d - s.chain[i].d <= D + 1.5; }
  function checkAt(i, combo) {
    if (i < 0 || i >= s.chain.length) return false;
    var c = s.chain[i].c, a = i, b = i;
    while (a > 0 && touching(a - 1) && s.chain[a - 1].c === c) a--;
    while (b < s.chain.length - 1 && touching(b) && s.chain[b + 1].c === c) b++;
    if (b - a + 1 < 3) return false;
    var removed = s.chain.splice(a, b - a + 1);
    removed.forEach(function (m) { var p = at(m.d); K.burst(p[0], p[1], COLS[m.c], 6, 170, 3); });
    var pts = removed.length * 10 * (combo || 1); s.score += pts;
    var p = at(removed[0].d); K.pop((combo > 1 ? "Combo x" + combo + " " : "") + "+" + pts, p[0], p[1] - 20, "#ffd166", 22);
    K.sfx("pop", 0.9 + (combo || 1) * 0.1);
    if (a > 0 && a < s.chain.length && s.chain[a - 1].c === s.chain[a].c) s.pull = { at: a, combo: (combo || 1) + 1 };
    return true;
  }
  function shoot() {
    if (s.shot || K.state !== "play") return;
    var a = s.aim; s.shot = { x: CX, y: CY, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, c: s.cur };
    s.cur = s.nxt; s.nxt = pickCol(); K.sfx("shoot", 1.1);
  }
  function swap() { var t = s.cur; s.cur = s.nxt; s.nxt = t; K.sfx("click"); }
  var game = {
    title: "Marble Chain", size: [W, H], bg: ["#3a3426", "#1c1912"], accent: "#ffd166",
    how: "Aim and tap to shoot. Space or right-click swaps marbles.",
    init: function () {
      s = { level: 1, score: 0, aim: 0, shot: null, pull: null };
      level();
      if (K.thumb) { s.chain.forEach(function (m) { m.d += s.chain.length * D + 500; }); s.intro = false; }
    },
    cont: function () { var back = 0.35 * TOTAL; s.chain.forEach(function (m) { m.d -= back; }); },
    update: function (dt) {
      var ch = s.chain;
      if (ch.length) {
        var front = ch[ch.length - 1].d;
        if (s.intro && front > TOTAL * 0.25) s.intro = false;
        var v = s.intro ? 380 : 26 + s.level * 4 + (front > TOTAL * 0.85 ? -10 : 0);
        ch[0].d += v * dt;
        for (var i = 1; i < ch.length; i++) if (ch[i].d < ch[i - 1].d + D) ch[i].d = ch[i - 1].d + D;
        if (s.pull) {
          var k = s.pull.at;
          if (k <= 0 || k >= ch.length || ch[k - 1].c !== ch[k].c) s.pull = null;
          else {
            var end = k; while (end < ch.length - 1 && touching(end)) end++;
            var mv = Math.min(500 * dt, ch[k].d - (ch[k - 1].d + D));
            for (var j = k; j <= end; j++) ch[j].d -= mv;
            if (ch[k].d - ch[k - 1].d <= D + 0.5) { var combo = s.pull.combo; s.pull = null; checkAt(k, combo); }
          }
        }
        if (ch.length && ch[ch.length - 1].d >= TOTAL) { K.sfx("lose"); return K.over(s.score, { msg: "The chain got through" }); }
      } else if (!s.shot) {
        s.score += 1000 * s.level; s.level++; K.sfx("win"); K.pop("Level " + s.level, CX, CY - 80, "#ffd166", 34); level(); return;
      }
      var sh = s.shot;
      if (sh) {
        for (var st = 0; st < 4; st++) {
          sh.x += (sh.vx * dt) / 4; sh.y += (sh.vy * dt) / 4;
          var hit = -1;
          for (var m = 0; m < ch.length; m++) { if (ch[m].d < 0) continue; var p = at(ch[m].d); if (K.dist(p[0], p[1], sh.x, sh.y) < D - 4) { hit = m; break; } }
          if (hit >= 0) {
            var hp = at(ch[hit].d), ahead = at(ch[hit].d + 5);
            var forward = (sh.x - hp[0]) * (ahead[0] - hp[0]) + (sh.y - hp[1]) * (ahead[1] - hp[1]) > 0;
            var idx = forward ? hit + 1 : hit, nd = forward ? ch[hit].d + D : ch[hit].d;
            ch.splice(idx, 0, { d: nd, c: sh.c });
            for (var q = idx + 1; q < ch.length; q++) if (ch[q].d < ch[q - 1].d + D) ch[q].d = ch[q - 1].d + D;
            s.shot = null; K.sfx("place");
            checkAt(idx, 1);
            break;
          }
          if (sh.x < -40 || sh.x > W + 40 || sh.y < -40 || sh.y > H + 40) { s.shot = null; break; }
        }
      }
      var ka = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0);
      if (ka) s.aim += ka * 3 * dt;
    },
    draw: function (c) {
      if (!K.bgArt()) { for (var t = 0; t < 30; t++) K.rr((t * 131) % W, (t * 97) % H, 60, 30, 6, "rgba(255,255,255,.025)"); }
      c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); path.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = D + 10; c.stroke();
      c.strokeStyle = "rgba(201,162,39,.25)"; c.lineWidth = D + 2; c.stroke();
      var endp = path[path.length - 1]; K.circle(endp[0], endp[1], 26, "#10131c", "#c9a227", 4);
      function marble(x, y, col) { if (K.img("marble")) { K.spr("marble", x, y, D, D); c.globalCompositeOperation = "multiply"; K.circle(x, y, D / 2 - 1, COLS[col]); c.globalCompositeOperation = "source-over"; } else K.ball(x, y, D / 2 - 1, COLS[col]); }
      s.chain.forEach(function (m) { if (m.d < 0) return; var p = at(m.d); marble(p[0], p[1], m.c); });
      if (s.shot) marble(s.shot.x, s.shot.y, s.shot.c);
      if (!K.spr("shooter", CX, CY, 90, 90, { rot: s.aim })) {
        c.save(); c.translate(CX, CY); c.rotate(s.aim);
        K.circle(0, 0, 36, "#5a8a3a", "#2e5a1e", 3); K.rr(14, -12, 34, 24, 10, "#4a7a2e", "#2e5a1e", 3);
        K.circle(-6, -18, 8, "#fff"); K.circle(-6, 18, 8, "#fff"); K.circle(-3, -18, 4, "#10131c"); K.circle(-3, 18, 4, "#10131c");
        c.restore();
      }
      marble(CX + Math.cos(s.aim) * 34, CY + Math.sin(s.aim) * 34, s.cur);
      marble(CX - Math.cos(s.aim) * 18, CY - Math.sin(s.aim) * 18, s.nxt);
      K.text(String(s.score), 16, 28, { size: 24, align: "left", weight: 900 });
      K.text("Level " + s.level, W / 2, 28, { size: 18, color: "rgba(255,255,255,.8)" });
    },
    down: function (x, y, e) { if (e && e.button === 2) return swap(); s.aim = Math.atan2(y - CY, x - CX); shoot(); },
    move: function (x, y) { s.aim = Math.atan2(y - CY, x - CX); },
    key: function (k, d) { if (!d) return; if (k === " " || k === "s" || k === "arrowdown") swap(); if (k === "enter" || k === "arrowup" || k === "w") shoot(); },
  };
  K.start(game);
})();
