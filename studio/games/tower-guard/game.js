(function () {
  var W = 800, H = 600, s;
  var PATH = [[-30, 110], [180, 110], [180, 300], [420, 300], [420, 120], [640, 120], [640, 460], [260, 460], [260, 560], [830, 560]];
  var PLOTS = [[100, 190], [260, 200], [300, 380], [340, 200], [500, 210], [530, 60], [720, 220], [560, 380], [720, 400], [460, 380], [100, 380], [100, 270], [180, 520]];
  var TYPES = {
    arrow: { name: "Arrow", cost: 50, range: 130, rate: 0.55, dmg: 9, color: "#7bc96f", key: "tower-arrow" },
    cannon: { name: "Cannon", cost: 90, range: 115, rate: 1.4, dmg: 26, splash: 55, color: "#e0814b", key: "tower-cannon" },
    frost: { name: "Frost", cost: 70, range: 110, rate: 0.9, dmg: 4, slow: 0.5, color: "#7ec8ff", key: "tower-frost" },
  };
  var ORDER = ["arrow", "cannon", "frost"];
  var segs = [], total = 0;
  (function () { for (var i = 0; i < PATH.length - 1; i++) { var a = PATH[i], b = PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a: a, b: b, l: l, s: total }); total += l; } })();
  function at(d) { for (var i = 0; i < segs.length; i++) { var g = segs[i]; if (d <= g.s + g.l) { var t = (d - g.s) / g.l; return [g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t]; } } return PATH[PATH.length - 1]; }
  function wave(n) {
    var list = [], count = 6 + n * 2;
    for (var i = 0; i < count; i++) { var kind = n >= 3 && i % 5 === 4 ? 2 : n >= 6 && i % 9 === 8 ? 3 : 1; list.push({ kind: kind, delay: i * (kind === 3 ? 1.4 : 0.8) }); }
    if (n % 5 === 0) list.push({ kind: 3, delay: count * 0.8 + 1, boss: true });
    return list;
  }
  function spawn(e) {
    var hp = (e.kind === 1 ? 22 : e.kind === 2 ? 60 : 200) * Math.pow(1.17, s.wave - 1) * (e.boss ? 2.5 : 1);
    s.enemies.push({ kind: e.kind, d: 0, hp: hp, max: hp, sp: e.kind === 1 ? 62 : e.kind === 2 ? 44 : 30, slow: 0, gold: e.kind === 1 ? 4 : e.kind === 2 ? 9 : 25, boss: e.boss });
  }
  function startWave() { s.wave++; s.queue = wave(s.wave); s.wt = 0; s.between = false; K.sfx("power"); }
  var NEXT = { x: W - 170, y: H - 52, w: 156, h: 40 };
  var game = {
    title: "Tower Guard", size: [W, H], bg: "#5c8a3a", accent: "#ffd23d",
    how: "Build towers on the plots to stop the creeps reaching the end of the road.",
    init: function () {
      s = { gold: 150, lives: 20, wave: 0, enemies: [], towers: [], shots: [], queue: [], wt: 0, between: true, sel: null, kills: 0, speed: 1 };
      if (K.thumb) { s.towers.push({ p: 1, type: "arrow", lvl: 1, cd: 0 }, { p: 4, type: "cannon", lvl: 2, cd: 0 }, { p: 7, type: "frost", lvl: 1, cd: 0 }); s.wave = 3; for (var i = 0; i < 6; i++) { spawn({ kind: 1 + (i % 2) }); s.enemies[i].d = 120 + i * 90; } }
    },
    cont: function () { s.lives = 5; s.enemies = []; s.queue = []; s.between = true; },
    update: function (dt) {
      if (K.thumb) return;
      dt *= s.speed;
      if (!s.between) {
        s.wt += dt; while (s.queue.length && s.queue[0].delay <= s.wt) spawn(s.queue.shift());
        if (!s.queue.length && !s.enemies.length) { s.between = true; s.gold += 20 + s.wave * 5; K.pop("Wave " + s.wave + " cleared! +" + (20 + s.wave * 5), W / 2, 60, "#ffd23d", 24); K.sfx("win"); if (s.wave >= 30) return K.over(s.wave * 100 + s.kills * 5 + s.lives * 50, { win: true, msg: "All 30 waves held!" }); }
      }
      for (var i = s.enemies.length - 1; i >= 0; i--) {
        var e = s.enemies[i]; e.slow = Math.max(0, e.slow - dt); e.d += e.sp * (e.slow > 0 ? 0.5 : 1) * dt;
        if (e.d >= total) { s.enemies.splice(i, 1); s.lives -= e.boss ? 5 : e.kind; K.sfx("hit"); K.shake(6); if (s.lives <= 0) { s.lives = 0; return K.over(s.wave * 100 + s.kills * 5, { msg: "Reached wave " + s.wave }); } }
      }
      s.towers.forEach(function (t) {
        var T = TYPES[t.type], P = PLOTS[t.p], range = T.range * (1 + 0.12 * (t.lvl - 1)); t.cd -= dt; if (t.cd > 0) return;
        var best = null; s.enemies.forEach(function (e) { var q = at(e.d); if (K.dist(q[0], q[1], P[0], P[1]) <= range && (!best || e.d > best.d)) best = e; });
        if (!best) return; t.cd = T.rate / (1 + 0.15 * (t.lvl - 1)); var q = at(best.d); t.ang = Math.atan2(q[1] - P[1], q[0] - P[0]);
        s.shots.push({ x: P[0], y: P[1] - 14, tx: q[0], ty: q[1], t: 0, type: t.type, target: best, dmg: T.dmg * (1 + 0.6 * (t.lvl - 1)) });
        K.sfx(t.type === "cannon" ? "boom" : "shoot", t.type === "frost" ? 1.6 : 1);
      });
      for (i = s.shots.length - 1; i >= 0; i--) {
        var sh = s.shots[i]; sh.t += dt * (sh.type === "cannon" ? 2.6 : 5);
        if (s.enemies.indexOf(sh.target) >= 0) { var tq = at(sh.target.d); sh.tx = tq[0]; sh.ty = tq[1]; }
        if (sh.t >= 1) {
          s.shots.splice(i, 1); var T2 = TYPES[sh.type];
          var hit = T2.splash ? s.enemies.filter(function (e) { var p = at(e.d); return K.dist(p[0], p[1], sh.tx, sh.ty) < T2.splash; }) : s.enemies.indexOf(sh.target) >= 0 ? [sh.target] : [];
          if (T2.splash) K.burst(sh.tx, sh.ty, "#ffb14d", 10, 120, 3);
          hit.forEach(function (e) { e.hp -= sh.dmg; if (T2.slow) e.slow = 1.6; if (e.hp <= 0 && s.enemies.indexOf(e) >= 0) { s.enemies.splice(s.enemies.indexOf(e), 1); s.gold += e.gold; s.kills++; var p = at(e.d); K.pop("+" + e.gold, p[0], p[1] - 20, "#ffd23d", 16); K.burst(p[0], p[1], "#c84bff", 8, 100, 3); } });
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt("map")) {
        for (var i = 0; i < 60; i++) { var r = K.rng(i + 3); K.circle(r() * W, r() * H, 6 + r() * 14, "rgba(40,90,30,.35)"); }
        c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#8a6a44"; c.lineWidth = 54; c.beginPath(); PATH.forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke();
        c.strokeStyle = "#c9a26b"; c.lineWidth = 42; c.stroke();
      }
      PLOTS.forEach(function (p, k) { var has = s.towers.some(function (t) { return t.p === k; }); if (!has) { K.circle(p[0], p[1], 24, "rgba(60,40,20,.45)", s.sel && s.sel.p === k ? "#ffd23d" : "rgba(255,255,255,.35)", 2); K.text("+", p[0], p[1], { size: 22, color: "rgba(255,255,255,.7)", shadow: false }); } });
      s.towers.forEach(function (t) {
        var P = PLOTS[t.p], T = TYPES[t.type];
        if (s.sel && s.sel.p === t.p) K.circle(P[0], P[1], T.range * (1 + 0.12 * (t.lvl - 1)), "rgba(255,255,255,.08)", "rgba(255,255,255,.4)", 2);
        if (!K.spr(T.key, P[0], P[1] - 8, 60, 60)) { K.rr(P[0] - 22, P[1] - 30, 44, 44, 10, T.color, K.shade(T.color, -0.4), 3); var a = t.ang || -Math.PI / 2; K.line(P[0], P[1] - 8, P[0] + Math.cos(a) * 24, P[1] - 8 + Math.sin(a) * 24, K.shade(T.color, -0.5), t.type === "cannon" ? 9 : 5); }
        for (var l = 0; l < t.lvl; l++) K.circle(P[0] - 10 + l * 10, P[1] + 22, 4, "#ffd23d");
      });
      s.enemies.forEach(function (e) {
        var p = at(e.d), sz = e.kind === 1 ? 32 : e.kind === 2 ? 40 : 60; if (e.boss) sz *= 1.25;
        if (!K.spr("enemy-" + e.kind, p[0], p[1], sz, sz)) { var col = e.kind === 1 ? "#c84bff" : e.kind === 2 ? "#ff5a6a" : "#5a3aa8"; K.ball(p[0], p[1], sz / 2.4, col); K.circle(p[0] + 4, p[1] - 3, sz / 9, "#fff"); K.circle(p[0] + 5, p[1] - 3, sz / 18, "#222"); }
        if (e.slow > 0) K.circle(p[0], p[1], sz / 2, null, "#bfe6ff", 2);
        K.rr(p[0] - 16, p[1] - sz / 2 - 10, 32, 5, 2, "rgba(0,0,0,.5)"); K.rr(p[0] - 16, p[1] - sz / 2 - 10, 32 * Math.max(0, e.hp / e.max), 5, 2, "#5be36a");
      });
      s.shots.forEach(function (sh) { var x = K.lerp(sh.x, sh.tx, sh.t), y = K.lerp(sh.y, sh.ty, sh.t) - (sh.type === "cannon" ? Math.sin(sh.t * Math.PI) * 40 : 0); K.circle(x, y, sh.type === "cannon" ? 7 : 4, TYPES[sh.type].color); });
      K.rr(0, 0, W, 40, 0, "rgba(0,0,0,.45)");
      K.text("🪙 " + s.gold, 16, 20, { size: 20, weight: 900, align: "left", color: "#ffd23d" }); K.text("♥ " + s.lives, 150, 20, { size: 20, weight: 900, align: "left", color: "#ff7a85" }); K.text("Wave " + s.wave + (s.between ? "" : " · " + (s.enemies.length + s.queue.length) + " left"), 260, 20, { size: 18, align: "left" });
      K.button(s.speed === 1 ? "▶ 1x" : "▶▶ 2x", 560, 4, 90, 32, { size: 14 });
      if (s.between) K.button(s.wave ? "Next wave ▶" : "Start wave ▶", NEXT.x, NEXT.y, NEXT.w, NEXT.h, { size: 16 });
      if (s.sel) {
        var P = PLOTS[s.sel.p], tw = s.towers.find(function (t) { return t.p === s.sel.p; }), px = K.clamp(P[0] - 120, 6, W - 246), py = P[1] + 34 > H - 120 ? P[1] - 150 : P[1] + 34;
        K.rr(px, py, 240, 110, 12, "rgba(20,24,30,.92)", "#ffd23d", 2);
        if (!tw) ORDER.forEach(function (k, i) { var T = TYPES[k], ok = s.gold >= T.cost, x = px + 10 + i * 76; K.rr(x, py + 10, 68, 90, 8, ok ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.03)"); K.rr(x + 20, py + 18, 28, 28, 6, T.color); K.text(T.name, x + 34, py + 62, { size: 13, color: ok ? "#fff" : "#888" }); K.text("🪙" + T.cost, x + 34, py + 84, { size: 13, color: ok ? "#ffd23d" : "#776" }); });
        else { var T = TYPES[tw.type], up = Math.round(T.cost * 0.8 * tw.lvl), sell = Math.round(T.cost * 0.6 * tw.lvl); K.text(T.name + " · level " + tw.lvl, px + 120, py + 22, { size: 16, weight: 800 });
          if (tw.lvl < 4) K.button("Upgrade 🪙" + up, px + 10, py + 44, 130, 50, { size: 14, fill: s.gold >= up ? null : "#555" }); else K.text("Max level", px + 75, py + 69, { size: 14, color: "#aaa" });
          K.button("Sell +" + sell, px + 150, py + 44, 80, 50, { size: 14, fill: "#a33" }); }
        s.sel.box = { x: px, y: py, w: 240, h: 110, tw: tw };
      }
    },
    down: function (x, y) {
      if (K.hit({ x: 560, y: 4, w: 90, h: 32 }, x, y)) { s.speed = s.speed === 1 ? 2 : 1; return; }
      if (s.between && K.hit(NEXT, x, y)) return startWave();
      if (s.sel && s.sel.box && K.hit(s.sel.box, x, y)) {
        var b = s.sel.box, tw = b.tw;
        if (!tw) { var i = Math.floor((x - b.x - 10) / 76); var k = ORDER[i]; if (k && s.gold >= TYPES[k].cost) { s.gold -= TYPES[k].cost; s.towers.push({ p: s.sel.p, type: k, lvl: 1, cd: 0 }); K.sfx("place"); s.sel = null; } else K.sfx("bad"); }
        else { var T = TYPES[tw.type], up = Math.round(T.cost * 0.8 * tw.lvl), sell = Math.round(T.cost * 0.6 * tw.lvl);
          if (x < b.x + 145 && tw.lvl < 4) { if (s.gold >= up) { s.gold -= up; tw.lvl++; K.sfx("power"); } else K.sfx("bad"); }
          else if (x >= b.x + 145) { s.gold += sell; s.towers.splice(s.towers.indexOf(tw), 1); K.sfx("coin"); s.sel = null; } }
        return;
      }
      var hit = -1; PLOTS.forEach(function (p, k) { if (K.dist(x, y, p[0], p[1]) < 30) hit = k; });
      s.sel = hit >= 0 ? { p: hit } : null; if (hit >= 0) K.sfx("click");
    },
    key: function (k, d) { if (d && (k === " " || k === "n") && s.between) startWave(); },
  };
  K.start(game);
})();
