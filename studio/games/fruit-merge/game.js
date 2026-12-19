(function () {
  var W = 540, H = 720, JL = 34, JR = 506, JB = 690, LINE = 170, s;
  var RAD = [20, 26, 32, 38, 46, 54, 62, 72, 82, 94, 110];
  var COL = ["#ff4d6d", "#ff7a59", "#b47cff", "#ffb347", "#ff9f45", "#ff5c6c", "#ffe066", "#ffb3c1", "#ffd23d", "#5ee38b", "#3fae5f"];
  var PTS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66];
  function make(lv, x, y) { return { lv: lv, r: RAD[lv], x: x, y: y, vx: 0, vy: 0, born: K.t, above: 0 }; }
  function drop() {
    if (s.cool > 0 || s.over) return;
    s.f.push(make(s.cur, K.clamp(s.x, JL + RAD[s.cur], JR - RAD[s.cur]), LINE - 50));
    s.cur = s.nxt; s.nxt = K.ri(0, 4); s.cool = 0.55; K.sfx("place");
  }
  var game = {
    title: "Fruit Merge", size: [W, H], bg: ["#ffe9c7", "#f7c58a"], accent: "#ff7a59",
    how: "Move and tap to drop. Two matching fruits merge into a bigger one.",
    init: function () {
      s = { f: [], x: W / 2, cur: K.ri(0, 3), nxt: K.ri(0, 3), cool: 0, score: 0, over: false, biggest: 0 };
      if (K.thumb) { [5, 4, 3, 6, 2, 1, 4, 0, 7].forEach(function (lv, i) { s.f.push(make(lv, 90 + (i % 4) * 110, 600 - Math.floor(i / 4) * 120)); }); }
    },
    cont: function () { s.f = s.f.filter(function (q) { return q.y > LINE + 140; }); s.over = false; s.f.forEach(function (q) { q.above = 0; }); },
    update: function (dt) {
      s.cool -= dt;
      var kd = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0);
      if (kd) s.x = K.clamp(s.x + kd * 380 * dt, JL + RAD[s.cur], JR - RAD[s.cur]);
      var sub = 6, d = dt / sub;
      for (var it = 0; it < sub; it++) {
        s.f.forEach(function (q) { q.vy += 1500 * d; q.x += q.vx * d; q.y += q.vy * d; q.vx *= 0.995; });
        for (var i = 0; i < s.f.length; i++) for (var j = i + 1; j < s.f.length; j++) {
          var A = s.f[i], B = s.f[j], dx = B.x - A.x, dy = B.y - A.y, dist = Math.hypot(dx, dy), min = A.r + B.r;
          if (dist >= min || dist === 0) continue;
          if (A.lv === B.lv && A.lv < RAD.length - 1 && !A.dead && !B.dead) {
            A.dead = B.dead = true;
            var n = make(A.lv + 1, (A.x + B.x) / 2, (A.y + B.y) / 2); n.vy = -60; s.f.push(n);
            s.score += PTS[n.lv]; s.biggest = Math.max(s.biggest, n.lv);
            K.sfx("pop", 1.4 - n.lv * 0.08); K.burst(n.x, n.y, COL[n.lv], 12, 180, 4);
            if (n.lv >= 8) K.pop(n.lv === 10 ? "GIANT MELON!" : "+" + PTS[n.lv], n.x, n.y - n.r - 10, "#fff", 26);
            continue;
          }
          var nx = dx / dist, ny = dy / dist, over = min - dist, ma = A.r * A.r, mb = B.r * B.r, t = ma + mb;
          A.x -= nx * over * (mb / t); A.y -= ny * over * (mb / t); B.x += nx * over * (ma / t); B.y += ny * over * (ma / t);
          var rel = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
          if (rel < 0) { var imp = -(1.15) * rel / (1 / ma + 1 / mb); A.vx -= (imp / ma) * nx; A.vy -= (imp / ma) * ny; B.vx += (imp / mb) * nx; B.vy += (imp / mb) * ny; }
        }
        s.f = s.f.filter(function (q) { return !q.dead; });
        s.f.forEach(function (q) {
          if (q.x < JL + q.r) { q.x = JL + q.r; q.vx = Math.abs(q.vx) * 0.3; }
          if (q.x > JR - q.r) { q.x = JR - q.r; q.vx = -Math.abs(q.vx) * 0.3; }
          if (q.y > JB - q.r) { q.y = JB - q.r; q.vy = -Math.abs(q.vy) * 0.2; q.vx *= 0.9; }
        });
      }
      s.f.forEach(function (q) { if (q.y - q.r < LINE && K.t - q.born > 1.2 && Math.abs(q.vy) < 80) q.above += dt; else q.above = 0; });
      if (s.f.some(function (q) { return q.above > 2; }) && !s.over) { s.over = true; K.sfx("lose"); K.over(s.score, { msg: "The jar overflowed" }); }
    },
    draw: function (c) {
      K.rr(JL - 12, LINE - 30, JR - JL + 24, JB - LINE + 42, 26, "rgba(255,255,255,.45)", "#c98f5a", 6);
      c.setLineDash([10, 8]); K.line(JL, LINE, JR, LINE, s.f.some(function (q) { return q.above > 0; }) ? "#ff5c6c" : "rgba(201,143,90,.6)", 3); c.setLineDash([]);
      function fruit(lv, x, y, r) {
        if (K.spr("fruit-" + (lv + 1), x, y, r * 2, r * 2)) return;
        K.ball(x, y, r, COL[lv], "#fff8e8");
        K.circle(x - r * 0.25, y + r * 0.05, r * 0.09, "#3a2a1a"); K.circle(x + r * 0.25, y + r * 0.05, r * 0.09, "#3a2a1a");
        c.beginPath(); c.arc(x, y + r * 0.22, r * 0.18, 0.2, Math.PI - 0.2); c.strokeStyle = "#3a2a1a"; c.lineWidth = Math.max(1.5, r * 0.05); c.stroke();
        if (lv >= 3) K.poly([x, y - r, x + r * 0.35, y - r * 1.25, x + r * 0.1, y - r * 0.88], "#3fae5f");
      }
      s.f.forEach(function (q) { fruit(q.lv, q.x, q.y, q.r); });
      if (K.state === "play" && !s.over) {
        var r = RAD[s.cur], x = K.clamp(s.x, JL + r, JR - r);
        c.setLineDash([4, 8]); K.line(x, LINE - 30, x, JB, "rgba(255,255,255,.7)", 2); c.setLineDash([]);
        c.globalAlpha = s.cool > 0 ? 0.4 : 1; fruit(s.cur, x, LINE - 50, r); c.globalAlpha = 1;
      }
      K.text(String(s.score), 24, 40, { size: 32, weight: 900, align: "left", color: "#7a3f1a", shadow: false });
      K.text("Next", W - 110, 30, { size: 14, color: "#7a3f1a", shadow: false }); fruit(s.nxt, W - 60, 40, Math.min(RAD[s.nxt], 22));
      for (var k = 0; k < RAD.length; k++) { c.globalAlpha = k <= s.biggest ? 1 : 0.25; fruit(k, 30 + k * 44, H - 14, 9 + k * 0.6); c.globalAlpha = 1; }
    },
    down: function (x) { s.x = x; },
    move: function (x) { s.x = x; },
    up: function () { drop(); },
    key: function (k, d) { if (d && (k === " " || k === "arrowdown")) drop(); },
  };
  K.start(game);
})();
