(function () {
  var W = 540, H = 720, R = 20, COLS = 13, RH = R * Math.sqrt(3), TOP = 60, SX = W / 2, SY = H - 70, LOSE = H - 150;
  var COLORS = ["#ff5c6c", "#ffd166", "#5ee38b", "#3ccfe0", "#b47cff", "#ff9f45"], s;
  function off(r) { return (r + s.shift) % 2 ? R : 0; }
  function ncols(r) { return off(r) ? COLS - 1 : COLS; }
  function cx(r, c) { return R + c * 2 * R + off(r); }
  function cy(r) { return TOP + R + r * RH + s.drop; }
  function get(r, c) { return s.g[r] ? s.g[r][c] : undefined; }
  function nbrs(r, c) {
    var o = off(r) ? 1 : 0, l = [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]];
    return l.filter(function (p) { return p[0] >= 0 && p[1] >= 0 && p[1] < ncols(p[0]); });
  }
  function colorsLeft() { var set = {}; s.g.forEach(function (row) { row.forEach(function (v) { if (v != null) set[v] = 1; }); }); return Object.keys(set).map(Number); }
  function nextColor() { var l = colorsLeft(); return l.length ? K.pick(l) : K.ri(0, s.ncol - 1); }
  function board() {
    s.g = []; s.shift = 0; s.drop = 0;
    for (var r = 0; r < Math.min(5 + s.level, 9); r++) { s.g.push([]); for (var c = 0; c < ncols(r); c++) s.g[r][c] = K.ri(0, s.ncol - 1); }
    s.cur = nextColor(); s.nxt = nextColor(); s.shots = 0;
  }
  function pushRow() {
    s.shift = (s.shift + 1) % 2;
    var row = []; s.g.unshift(row);
    for (var c = 0; c < ncols(0); c++) row[c] = K.ri(0, s.ncol - 1);
    K.sfx("place"); K.shake(4);
  }
  function settle(r, c) {
    while (s.g.length <= r) s.g.push([]);
    s.g[r][c] = s.ball.col; s.ball = null;
    var col = s.g[r][c], seen = {}, group = [[r, c]], k = 0; seen[r + "," + c] = 1;
    while (k < group.length) { nbrs(group[k][0], group[k][1]).forEach(function (n) { var key = n[0] + "," + n[1]; if (!seen[key] && get(n[0], n[1]) === col) { seen[key] = 1; group.push(n); } }); k++; }
    if (group.length >= 3) {
      group.forEach(function (p) { K.burst(cx(p[0], p[1]), cy(p[0]), COLORS[col], 6, 160, 3); s.g[p[0]][p[1]] = null; });
      var pts = group.length * 10; s.score += pts; K.sfx("pop", 0.9 + group.length * 0.03);
      // Drop anything no longer attached to the top row.
      var keep = {}, q = [];
      (s.g[0] || []).forEach(function (v, cc) { if (v != null) { keep["0," + cc] = 1; q.push([0, cc]); } });
      while (q.length) { var p = q.pop(); nbrs(p[0], p[1]).forEach(function (n) { var key = n[0] + "," + n[1]; if (!keep[key] && get(n[0], n[1]) != null) { keep[key] = 1; q.push(n); } }); }
      var fell = 0;
      s.g.forEach(function (row, rr) { row.forEach(function (v, cc) { if (v != null && !keep[rr + "," + cc]) { s.falling.push({ x: cx(rr, cc), y: cy(rr), vy: 0, col: v }); row[cc] = null; fell++; } }); });
      if (fell) { s.score += fell * 20; K.pop("+" + (pts + fell * 20), W / 2, H / 2, "#ffd166", 28); }
    } else {
      s.shots++;
      if (s.shots >= Math.max(3, 7 - s.level)) { s.shots = 0; pushRow(); }
    }
    while (s.g.length && s.g[s.g.length - 1].every(function (v) { return v == null; })) s.g.pop();
    if (!s.g.length) { s.score += 500 * s.level; s.level++; K.sfx("win"); K.pop("Board clear!", W / 2, H / 2 - 40, "#5ee38b", 34); if (s.level % 2 === 0 && s.ncol < 6) s.ncol++; board(); return; }
    for (var rr = 0; rr < s.g.length; rr++) if (s.g[rr].some(function (v) { return v != null; }) && cy(rr) + R > LOSE) return K.over(s.score);
    s.cur = s.nxt; if (colorsLeft().indexOf(s.cur) < 0) s.cur = nextColor(); s.nxt = nextColor();
  }
  function shoot() {
    if (s.ball || s.aim == null) return;
    var a = s.aim;
    s.ball = { x: SX, y: SY, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, col: s.cur };
    K.sfx("shoot", 1.2);
  }
  var game = {
    title: "Bubble Pop", size: [W, H], bg: ["#1d2b5c", "#0c1230"], accent: "#3ccfe0",
    how: "Aim and release to shoot. Match three to pop.",
    init: function () { s = { level: 1, ncol: 4, score: 0, ball: null, falling: [], aim: -Math.PI / 2, aiming: false }; board(); },
    cont: function () { var cut = Math.min(3, s.g.length); s.g.splice(s.g.length - cut, cut); s.shots = 0; },
    update: function (dt) {
      var kd = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0);
      if (kd) s.aim = K.clamp(s.aim + kd * 1.8 * dt, -Math.PI + 0.15, -0.15);
      var b = s.ball;
      if (b) {
        for (var st = 0; st < 6; st++) {
          b.x += (b.vx * dt) / 6; b.y += (b.vy * dt) / 6;
          if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); K.sfx("tick"); }
          if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); K.sfx("tick"); }
          var hit = b.y < TOP + R + s.drop;
          for (var r = 0; r < s.g.length && !hit; r++) for (var c = 0; c < ncols(r) && !hit; c++) if (get(r, c) != null && K.dist(b.x, b.y, cx(r, c), cy(r)) < 2 * R - 4) hit = true;
          if (hit) {
            var best = null, bd = 1e9, maxR = s.g.length + 1;
            for (var rr = 0; rr <= maxR; rr++) for (var cc = 0; cc < ncols(rr); cc++) {
              if (get(rr, cc) != null) continue;
              var attached = rr === 0 || nbrs(rr, cc).some(function (n) { return get(n[0], n[1]) != null; });
              if (!attached) continue;
              var d = K.dist(b.x, b.y, cx(rr, cc), cy(rr)); if (d < bd) { bd = d; best = [rr, cc]; }
            }
            if (best) settle(best[0], best[1]); else s.ball = null;
            break;
          }
        }
      }
      s.falling.forEach(function (f) { f.vy += 1500 * dt; f.y += f.vy * dt; });
      s.falling = s.falling.filter(function (f) { return f.y < H + 40; });
    },
    draw: function (c) {
      K.bgArt();
      K.line(0, LOSE, W, LOSE, "rgba(255,92,108,.35)", 2);
      function bub(x, y, col, r) {
        r = r || R;
        if (K.img("bubble")) { K.spr("bubble", x, y, r * 2, r * 2); c.globalCompositeOperation = "multiply"; K.circle(x, y, r - 1, COLORS[col]); c.globalCompositeOperation = "source-over"; return; }
        K.ball(x, y, r - 1, COLORS[col]); K.circle(x - r * 0.35, y - r * 0.35, r * 0.22, "rgba(255,255,255,.6)");
      }
      s.g.forEach(function (row, r) { row.forEach(function (v, cc) { if (v != null) bub(cx(r, cc), cy(r), v); }); });
      s.falling.forEach(function (f) { bub(f.x, f.y, f.col); });
      if (!s.ball && K.state === "play") {
        c.setLineDash([4, 10]); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 3;
        var x = SX, y = SY, vx = Math.cos(s.aim), vy = Math.sin(s.aim); c.beginPath(); c.moveTo(x, y);
        for (var i = 0; i < 60; i++) { x += vx * 10; y += vy * 10; if (x < R || x > W - R) vx = -vx; if (y < TOP) break; c.lineTo(x, y); }
        c.stroke(); c.setLineDash([]);
      }
      if (!K.spr("shooter", SX, SY + 10, 90, 90, { rot: s.aim + Math.PI / 2 })) {
        c.save(); c.translate(SX, SY); c.rotate(s.aim + Math.PI / 2); K.rr(-12, -52, 24, 46, 8, "#3a4a7a", "#6f8cff", 2); c.restore();
        K.circle(SX, SY + 6, 34, "#2a3766", "#6f8cff", 3);
      }
      bub(SX, SY, s.cur);
      bub(SX + 80, SY + 20, s.nxt, 14); K.text("next", SX + 80, SY + 46, { size: 12, color: "rgba(255,255,255,.6)" });
      if (s.ball) bub(s.ball.x, s.ball.y, s.ball.col);
      K.text(String(s.score), 16, 30, { size: 24, align: "left", weight: 900 });
      K.text("Level " + s.level, W / 2, 30, { size: 18, color: "rgba(255,255,255,.8)" });
      var left = Math.max(3, 7 - s.level) - s.shots;
      for (var d = 0; d < left; d++) K.circle(24 + d * 14, H - 24, 5, "rgba(255,255,255,.5)");
    },
    down: function (x, y) { s.aiming = true; this.move(x, y, true); },
    move: function (x, y, d) { if (y < SY - 10) s.aim = K.clamp(Math.atan2(y - SY, x - SX), -Math.PI + 0.15, -0.15); },
    up: function () { if (s.aiming) shoot(); s.aiming = false; },
    key: function (k, d) { if (d && (k === " " || k === "arrowup")) shoot(); },
  };
  K.start(game);
})();
