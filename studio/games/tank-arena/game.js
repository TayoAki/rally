(function () {
  var W = 800, H = 600, WW = 1600, WH = 1200, s;
  var WALLS = [[300, 250, 200, 40], [1100, 250, 200, 40], [300, 910, 200, 40], [1100, 910, 200, 40], [760, 520, 80, 160], [560, 560, 40, 80], [1000, 560, 40, 80], [150, 560, 120, 40], [1330, 600, 120, 40], [700, 120, 200, 30], [700, 1050, 200, 30]];
  var COLS = ["#5aa0ff", "#ff6a5a", "#ffb84d", "#c77dff", "#5be3a1", "#ff7ac8"];
  function hitWall(x, y, r) { if (x < r || y < r || x > WW - r || y > WH - r) return true; for (var i = 0; i < WALLS.length; i++) { var w = WALLS[i]; if (x > w[0] - r && x < w[0] + w[2] + r && y > w[1] - r && y < w[1] + w[3] + r) return true; } return false; }
  function tank(x, y, col, bot) { return { x: x, y: y, a: 0, ta: 0, col: col, bot: bot, hp: 100, cd: 0, think: 0, tx: x, ty: y, flash: 0 }; }
  function spawnBot() { for (var t = 0; t < 50; t++) { var x = K.rand(60, WW - 60), y = K.rand(60, WH - 60); if (!hitWall(x, y, 30) && Math.hypot(x - s.me.x, y - s.me.y) > 450) { s.bots.push(tank(x, y, COLS[1 + K.ri(0, 4)], true)); return; } } }
  function los(a, b) { var n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 20); for (var i = 1; i < n; i++) if (hitWall(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, 2)) return false; return true; }
  function fire(t) { if (t.cd > 0) return; t.cd = t.bot ? K.rand(0.9, 1.5) : 0.32; s.bullets.push({ x: t.x + Math.cos(t.ta) * 30, y: t.y + Math.sin(t.ta) * 30, vx: Math.cos(t.ta) * 520, vy: Math.sin(t.ta) * 520, own: t, life: 1.4 }); if (!t.bot) K.sfx("shoot"); }
  function move(t, dx, dy, sp, dt) { if (!dx && !dy) return; var d = Math.hypot(dx, dy); dx /= d; dy /= d; var want = Math.atan2(dy, dx); t.a += Math.atan2(Math.sin(want - t.a), Math.cos(want - t.a)) * Math.min(1, dt * 10); var nx = t.x + dx * sp * dt, ny = t.y + dy * sp * dt; if (!hitWall(nx, t.y, 24)) t.x = nx; if (!hitWall(t.x, ny, 24)) t.y = ny; }
  function drawTank(t) {
    if (!K.spr("tank", t.x, t.y, 60, 60, { rot: t.a, tint: t.bot ? t.col : null })) {
      var c = K.ctx; c.save(); c.translate(t.x, t.y); c.rotate(t.a);
      K.rr(-26, -22, 52, 44, 8, K.shade(t.col, -0.35)); K.rr(-22, -17, 44, 34, 6, t.col); K.rr(-26, -24, 52, 8, 3, "#333"); K.rr(-26, 16, 52, 8, 3, "#333"); c.restore();
    }
    var c2 = K.ctx; c2.save(); c2.translate(t.x, t.y); c2.rotate(t.ta); K.rr(0, -5, 34, 10, 3, "#2b2f3a"); K.circle(0, 0, 13, K.shade(t.col, -0.15), "#2b2f3a", 2); c2.restore();
    if (t.flash > 0) K.circle(t.x, t.y, 30, "rgba(255,255,255," + t.flash + ")");
    K.rr(t.x - 24, t.y - 40, 48, 6, 3, "rgba(0,0,0,.5)"); K.rr(t.x - 24, t.y - 40, 48 * t.hp / 100, 6, 3, t.hp > 40 ? "#5be36a" : "#ff5a4e");
  }
  var game = {
    title: "Tank Arena", size: [W, H], bg: "#3d4a2e", accent: "#5aa0ff",
    how: "Drive with WASD or arrows, aim with the mouse and hold to fire. On touch: left side drives, right side aims and fires.",
    init: function () { s = { me: tank(WW / 2, WH / 2 + 200, COLS[0], false), bots: [], bullets: [], packs: [], t: 0, kills: 0, joy: null, aimT: null, dead: 0, packT: 8 }; s.me.a = -Math.PI / 2; for (var i = 0; i < 4; i++) spawnBot(); s.cam = [s.me.x, s.me.y]; },
    cont: function () { s.me.hp = 100; s.dead = 0; s.bullets = []; },
    update: function (dt) {
      if (K.thumb) return;
      s.t += dt; var me = s.me;
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) return K.over(s.kills * 100 + Math.floor(s.t) * 2, { msg: s.kills + " tanks destroyed" }); return; }
      var dx = 0, dy = 0;
      if (K.keys.a || K.keys.arrowleft) dx--; if (K.keys.d || K.keys.arrowright) dx++; if (K.keys.w || K.keys.arrowup) dy--; if (K.keys.s || K.keys.arrowdown) dy++;
      if (s.joy && s.joy.on) { dx = s.joy.dx; dy = s.joy.dy; if (Math.hypot(dx, dy) < 10) dx = dy = 0; }
      move(me, dx, dy, 200, dt);
      var ax = s.aimT ? s.aimT[0] : K.ptr.x, ay = s.aimT ? s.aimT[1] : K.ptr.y;
      me.ta = Math.atan2(ay + s.cam[1] - H / 2 - me.y, ax + s.cam[0] - W / 2 - me.x);
      if ((K.ptr.down && !s.touch) || s.aimT || K.keys[" "]) fire(me);
      me.cd -= dt; me.flash = Math.max(0, me.flash - dt * 3);
      var want = 4 + Math.floor(s.t / 40); while (s.bots.length < Math.min(9, want)) spawnBot();
      s.bots.forEach(function (b) {
        b.cd -= dt; b.flash = Math.max(0, b.flash - dt * 3); b.think -= dt;
        var d = Math.hypot(me.x - b.x, me.y - b.y), see = d < 600 && los(b, me);
        if (b.think <= 0) { b.think = K.rand(0.6, 1.4); if (see && d < 350) { var a = Math.atan2(b.y - me.y, b.x - me.x) + K.rand(-1.2, 1.2); b.tx = me.x + Math.cos(a) * 260; b.ty = me.y + Math.sin(a) * 260; } else if (see) { b.tx = me.x; b.ty = me.y; } else { b.tx = K.rand(60, WW - 60); b.ty = K.rand(60, WH - 60); } }
        var mx = b.tx - b.x, my = b.ty - b.y; if (Math.hypot(mx, my) > 20) move(b, mx, my, 120, dt);
        var aim = Math.atan2(me.y - b.y, me.x - b.x); b.ta += Math.atan2(Math.sin(aim - b.ta), Math.cos(aim - b.ta)) * Math.min(1, dt * 3);
        if (see && Math.abs(Math.atan2(Math.sin(aim - b.ta), Math.cos(aim - b.ta))) < 0.15) fire(b);
      });
      for (var i = s.bullets.length - 1; i >= 0; i--) {
        var bl = s.bullets[i]; bl.x += bl.vx * dt; bl.y += bl.vy * dt; bl.life -= dt;
        if (bl.life <= 0 || hitWall(bl.x, bl.y, 3)) { K.burst(bl.x, bl.y, "#ddd", 4, 60, 2); s.bullets.splice(i, 1); continue; }
        var targets = bl.own.bot ? [me] : s.bots;
        for (var j = 0; j < targets.length; j++) { var t = targets[j]; if (Math.hypot(t.x - bl.x, t.y - bl.y) < 26) { t.hp -= bl.own.bot ? 12 : 34; t.flash = 0.6; s.bullets.splice(i, 1); K.sfx("hit");
          if (t.hp <= 0) { K.burst(t.x, t.y, "#ff9a3a", 30, 220, 5); K.shake(t === me ? 14 : 6); K.sfx("boom"); if (t === me) { s.dead = 1.3; } else { s.bots.splice(s.bots.indexOf(t), 1); s.kills++; K.pop("+100", W / 2, 90, "#ffd23d", 24); if (Math.random() < 0.35) s.packs.push({ x: t.x, y: t.y }); } }
          break; } }
      }
      s.packT -= dt; if (s.packT <= 0) { s.packT = 14; for (var k = 0; k < 30; k++) { var px = K.rand(60, WW - 60), py = K.rand(60, WH - 60); if (!hitWall(px, py, 20)) { s.packs.push({ x: px, y: py }); break; } } }
      s.packs = s.packs.filter(function (p) { if (Math.hypot(p.x - me.x, p.y - me.y) < 34 && me.hp < 100) { me.hp = Math.min(100, me.hp + 35); K.sfx("power"); return false; } return true; });
      s.cam = [K.clamp(K.lerp(s.cam[0], me.x, 0.12), W / 2, WW - W / 2), K.clamp(K.lerp(s.cam[1], me.y, 0.12), H / 2, WH - H / 2)];
    },
    draw: function (c) {
      c.save(); c.translate(-(s.cam[0] - W / 2), -(s.cam[1] - H / 2));
      var fl = K.img("floor");
      if (fl) { for (var x = 0; x < WW; x += 256) for (var y = 0; y < WH; y += 256) c.drawImage(fl, x, y, 256, 256); }
      else { K.rr(0, 0, WW, WH, 0, "#55663d"); for (x = 0; x < WW; x += 80) for (y = 0; y < WH; y += 80) if ((x + y) / 80 % 2) K.rr(x, y, 80, 80, 0, "#5b6c42"); }
      K.rr(0, 0, WW, WH, 0, null, "#2a3320", 12);
      WALLS.forEach(function (w) { K.rr(w[0], w[1] + 6, w[2], w[3], 6, "rgba(0,0,0,.3)"); K.rr(w[0], w[1], w[2], w[3], 6, "#8a8f98", "#5c616b", 3); });
      s.packs.forEach(function (p) { K.rr(p.x - 14, p.y - 14, 28, 28, 6, "#fff", "#e33", 2); K.rr(p.x - 3, p.y - 9, 6, 18, 1, "#e33"); K.rr(p.x - 9, p.y - 3, 18, 6, 1, "#e33"); });
      s.bots.forEach(drawTank); if (s.dead <= 0) drawTank(s.me);
      s.bullets.forEach(function (b) { K.circle(b.x, b.y, 5, b.own.bot ? "#ffcf6a" : "#bfe3ff"); });
      c.restore();
      K.text("Kills " + s.kills, 20, 28, { size: 20, weight: 900, align: "left" }); K.text(Math.floor(s.t) + "s", 20, 54, { size: 15, align: "left", color: "#cde" });
      var mw = 140, mh = 105, mx = W - mw - 14, my = H - mh - 14; K.rr(mx, my, mw, mh, 8, "rgba(0,0,0,.45)");
      s.bots.forEach(function (b) { K.circle(mx + b.x / WW * mw, my + b.y / WH * mh, 3, "#ff6a5a"); }); K.circle(mx + s.me.x / WW * mw, my + s.me.y / WH * mh, 4, "#5aa0ff");
      if (s.joy && s.joy.on) { K.circle(s.joy.x, s.joy.y, 50, "rgba(255,255,255,.12)", "rgba(255,255,255,.4)", 2); K.circle(s.joy.x + K.clamp(s.joy.dx, -50, 50), s.joy.y + K.clamp(s.joy.dy, -50, 50), 22, "rgba(255,255,255,.4)"); }
    },
    down: function (x, y, e) {
      s.touch = e && e.pointerType === "touch";
      if (!s.touch) return;
      var id = e.pointerId;
      if (x < W / 2) s.joy = { on: true, x: x, y: y, dx: 0, dy: 0, id: id }; else { s.aimT = [x, y]; s.aimId = id; }
    },
    move: function (x, y, d, e) {
      if (!s.touch || !e) return;
      if (s.joy && s.joy.on && e.pointerId === s.joy.id) { s.joy.dx = x - s.joy.x; s.joy.dy = y - s.joy.y; }
      else if (s.aimT && e.pointerId === s.aimId) s.aimT = [x, y];
    },
    up: function (x, y, e) {
      if (!s.touch || !e) return;
      if (s.joy && e.pointerId === s.joy.id) s.joy.on = false;
      if (e.pointerId === s.aimId) s.aimT = null;
    },
  };
  K.start(game);
})();
