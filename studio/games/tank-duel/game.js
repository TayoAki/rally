(function () {
  var W = 800, H = 500, G = 260, s, aim = null;
  function genTerrain() {
    var h = [], a = K.rand(0, 6), b = K.rand(0, 6), base = K.rand(320, 360);
    for (var x = 0; x <= W; x++) h.push(base + Math.sin(x / 90 + a) * 45 + Math.sin(x / 37 + b) * 18 + Math.sin(x / 200) * 40);
    return h;
  }
  function groundAt(x) { return s.h[K.clamp(Math.round(x), 0, W)]; }
  function settleTank(t) { t.y = groundAt(t.x); }
  function carve(x, y, r) {
    for (var i = Math.max(0, Math.floor(x - r)); i <= Math.min(W, Math.ceil(x + r)); i++) {
      var dy = Math.sqrt(Math.max(0, r * r - (i - x) * (i - x)));
      if (s.h[i] < y + dy) s.h[i] = Math.max(s.h[i], y + dy);
    }
    s.tanks.forEach(settleTank);
  }
  function fire(t) {
    var a = t.ang, v = t.pow * 6.2;
    s.shell = { x: t.x + Math.cos(a) * 26, y: t.y - 14 - Math.sin(a) * 26, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, trail: [] };
    K.sfx("boom", 2); K.shake(3);
  }
  function simulate(t, ang, pow) {
    var x = t.x + Math.cos(ang) * 26, y = t.y - 14 - Math.sin(ang) * 26, vx = Math.cos(ang) * pow * 6.2, vy = -Math.sin(ang) * pow * 6.2;
    for (var i = 0; i < 600; i++) { var dt = 0.016; vx += s.wind * dt; vy += G * dt; x += vx * dt; y += vy * dt; if (x < 0 || x > W) return { x: x, y: y }; if (y >= groundAt(x)) return { x: x, y: y }; }
    return { x: x, y: y };
  }
  function aiTurn(t) {
    var foe = s.tanks[0], best = null, bd = 1e9;
    for (var a = 0.35; a < 1.45; a += 0.08) for (var p = 30; p <= 100; p += 3) {
      var hit = simulate(t, Math.PI - a, p), d = Math.abs(hit.x - foe.x);
      if (d < bd) { bd = d; best = [Math.PI - a, p]; }
    }
    var err = Math.max(0.02, 0.18 - s.round * 0.03);
    t.ang = best[0] + K.rand(-err, err) * 0.6; t.pow = K.clamp(best[1] + K.rand(-err, err) * 40, 20, 100);
    s.aiDelay = 1.1;
  }
  function nextTurn() {
    s.turn = 1 - s.turn; s.wind = K.clamp(s.wind + K.rand(-15, 15), -60, 60);
    if (s.mode === "ai" && s.turn === 1) aiTurn(s.tanks[1]);
  }
  var game = {
    title: "Tank Duel", size: [W, H], bg: ["#7ec8ff", "#ffe0b8"], accent: "#ff8a3d",
    how: "Drag back from your tank to aim, release to fire. Arrows + Space work too.",
    modes: [{ id: "ai", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function (mode) {
      s = { mode: mode || "ai", h: genTerrain(), turn: 0, shell: null, wind: K.rand(-30, 30), round: 1, dmg: 0, aiDelay: 0, booms: [] };
      s.tanks = [{ x: K.rand(70, 160), ang: 0.8, pow: 60, hp: 100, col: "#3ccfe0" }, { x: K.rand(640, 730), ang: Math.PI - 0.8, pow: 60, hp: 100, col: "#ff5c6c" }];
      s.tanks.forEach(settleTank);
    },
    update: function (dt) {
      var t = s.tanks[s.turn], human = s.mode === "pvp" || s.turn === 0;
      if (!s.shell && human) {
        var da = (K.keys.arrowleft || K.keys.a ? 1 : 0) - (K.keys.arrowright || K.keys.d ? 1 : 0), dp = (K.keys.arrowup || K.keys.w ? 1 : 0) - (K.keys.arrowdown || K.keys.s ? 1 : 0);
        t.ang = K.clamp(t.ang + da * 1.2 * dt, 0.05, Math.PI - 0.05); t.pow = K.clamp(t.pow + dp * 40 * dt, 15, 100);
      }
      if (!s.shell && !human) { s.aiDelay -= dt; if (s.aiDelay <= 0) fire(t); }
      var sh = s.shell;
      if (sh) {
        for (var i = 0; i < 4; i++) {
          var d = dt / 4; sh.vx += s.wind * d; sh.vy += G * d; sh.x += sh.vx * d; sh.y += sh.vy * d;
          var hitTank = s.tanks.find(function (q) { return K.dist(sh.x, sh.y, q.x, q.y - 10) < 16; });
          if (sh.x < -50 || sh.x > W + 50 || sh.y > H + 50) { s.shell = null; nextTurn(); return; }
          if (hitTank || (sh.x >= 0 && sh.x <= W && sh.y >= groundAt(sh.x))) {
            var R = 34; carve(sh.x, sh.y, R); s.booms.push({ x: sh.x, y: sh.y, t: 0 });
            K.sfx("boom"); K.shake(10); K.burst(sh.x, sh.y, "#ffb347", 24, 240, 4); K.burst(sh.x, sh.y, "#8a5a33", 14, 180, 3);
            s.tanks.forEach(function (q, qi) {
              var dd = K.dist(sh.x, sh.y, q.x, q.y - 10);
              if (dd < R + 22) { var dmg = Math.round(K.clamp(55 * (1 - dd / (R + 22)) + (dd < 18 ? 20 : 0), 5, 75)); q.hp -= dmg; K.pop("-" + dmg, q.x, q.y - 40, "#ff5c6c", 22); if (qi === 1 && s.turn === 0) s.dmg += dmg; }
            });
            s.shell = null;
            var dead = s.tanks.findIndex(function (q) { return q.hp <= 0; });
            if (dead >= 0) {
              if (s.mode === "pvp") return K.over(s.tanks[1 - dead].hp * 10, { win: true, msg: "Player " + (2 - dead) + " wins!" });
              return dead === 1 ? K.over(1000 + s.tanks[0].hp * 5, { win: true, msg: "Victory!" }) : K.over(s.dmg * 5, { msg: "Your tank fell" });
            }
            nextTurn(); return;
          }
          if (i === 3) { sh.trail.push([sh.x, sh.y]); if (sh.trail.length > 30) sh.trail.shift(); }
        }
      }
      s.booms.forEach(function (b) { b.t += dt; }); s.booms = s.booms.filter(function (b) { return b.t < 0.5; });
    },
    draw: function (c) {
      if (!K.bgArt()) { K.circle(680, 80, 36, "rgba(255,240,180,.9)"); for (var m = 0; m < 3; m++) K.poly([m * 300 - 60, 330, m * 300 + 120, 170 + m * 20, m * 300 + 320, 330], "rgba(120,140,170,.35)"); }
      c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 2) c.lineTo(x, s.h[x]); c.lineTo(W, H); c.closePath();
      c.fillStyle = K.grad(0, 250, 0, H, ["#7bc96f", "#4c8a3f", "#3b2a1a"]); c.fill();
      c.beginPath(); for (var x2 = 0; x2 <= W; x2 += 2) c[x2 ? "lineTo" : "moveTo"](x2, s.h[x2]); c.strokeStyle = "#a6e08f"; c.lineWidth = 3; c.stroke();
      s.tanks.forEach(function (t, i) {
        var bx = t.x + Math.cos(t.ang) * 24, by = t.y - 14 - Math.sin(t.ang) * 24;
        K.line(t.x, t.y - 14, bx, by, "#2b2f3a", 6);
        if (!K.spr("tank", t.x, t.y - 10, 48, 30, { flip: i === 1 })) { K.rr(t.x - 22, t.y - 14, 44, 14, 6, t.col, K.shade(t.col, -0.35), 2); K.circle(t.x, t.y - 14, 11, K.shade(t.col, 0.2)); K.rr(t.x - 24, t.y - 4, 48, 8, 4, "#2b2f3a"); }
        K.rr(t.x - 24, t.y - 48, 48, 6, 3, "rgba(0,0,0,.35)"); K.rr(t.x - 24, t.y - 48, 48 * Math.max(0, t.hp) / 100, 6, 3, t.hp > 40 ? "#5ee38b" : "#ff5c6c");
        if (i === s.turn && !s.shell) K.poly([t.x - 7, t.y - 62, t.x + 7, t.y - 62, t.x, t.y - 54], "#fff");
      });
      var t = s.tanks[s.turn];
      if (!s.shell && (s.mode === "pvp" || s.turn === 0)) {
        c.setLineDash([3, 7]); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath();
        var px = t.x + Math.cos(t.ang) * 26, py = t.y - 14 - Math.sin(t.ang) * 26, vx = Math.cos(t.ang) * t.pow * 6.2, vy = -Math.sin(t.ang) * t.pow * 6.2;
        c.moveTo(px, py); for (var k = 0; k < 22; k++) { var d = 0.03; vy += G * d; px += vx * d; py += vy * d; c.lineTo(px, py); } c.stroke(); c.setLineDash([]);
      }
      if (s.shell) { s.shell.trail.forEach(function (p, i) { K.circle(p[0], p[1], 1 + i / 15, "rgba(255,255,255," + i / 40 + ")"); }); K.circle(s.shell.x, s.shell.y, 5, "#2b2f3a"); }
      s.booms.forEach(function (b) { K.circle(b.x, b.y, 10 + b.t * 80, "rgba(255,200,100," + (0.6 - b.t) + ")"); });
      K.rr(W / 2 - 110, 10, 220, 34, 17, "rgba(0,0,0,.3)");
      K.text("Wind " + (s.wind < 0 ? "◀ " : "") + Math.abs(Math.round(s.wind)) + (s.wind > 0 ? " ▶" : ""), W / 2, 27, { size: 15 });
      K.text("Angle " + Math.round((t.ang * 180) / Math.PI) + "°  Power " + Math.round(t.pow), 16, H - 18, { size: 14, align: "left", color: "rgba(255,255,255,.85)" });
      K.text(s.mode === "pvp" ? "Player " + (s.turn + 1) : s.turn ? "Computer aiming…" : "Your turn", W - 16, H - 18, { size: 14, align: "right", color: "#fff" });
    },
    down: function (x, y) { if (!s.shell && (s.mode === "pvp" || s.turn === 0)) aim = { x: x, y: y }; },
    move: function (x, y, d) {
      if (!d || !aim) return;
      var t = s.tanks[s.turn], dx = aim.x - x, dy = aim.y - y;
      if (Math.hypot(dx, dy) > 10) { var a = Math.atan2(-dy, dx); t.ang = K.clamp(a < 0 ? (a < -Math.PI / 2 ? Math.PI - 0.05 : 0.05) : a, 0.05, Math.PI - 0.05); t.pow = K.clamp(Math.hypot(dx, dy) / 2.2, 15, 100); }
    },
    up: function (x, y) { if (aim && Math.hypot(aim.x - x, aim.y - y) > 20) fire(s.tanks[s.turn]); aim = null; },
    key: function (k, d) { if (d && k === " " && !s.shell && (s.mode === "pvp" || s.turn === 0)) fire(s.tanks[s.turn]); },
  };
  K.start(game);
})();
