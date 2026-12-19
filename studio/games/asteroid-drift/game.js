(function () {
  var W = 800, H = 600, s, stars = [];
  for (var i = 0; i < 120; i++) stars.push([Math.random() * W, Math.random() * H, Math.random() * 1.5 + 0.3]);
  function rock(x, y, size, v) {
    var a = Math.random() * Math.PI * 2, sp = (v || 60) * (0.6 + Math.random() * 0.8) * (4 - size) * 0.6, pts = [];
    for (var k = 0; k < 11; k++) pts.push(0.75 + Math.random() * 0.3);
    return { x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: size, r: [0, 16, 30, 52][size], rot: 0, vr: K.rand(-1, 1), pts: pts };
  }
  function wave() {
    s.wave++;
    for (var i = 0; i < 2 + s.wave; i++) {
      var x, y;
      do { x = Math.random() * W; y = Math.random() * H; } while (K.dist(x, y, s.ship.x, s.ship.y) < 200);
      s.rocks.push(rock(x, y, 3, 50 + s.wave * 6));
    }
  }
  function wrap(o) { if (o.x < -60) o.x += W + 120; if (o.x > W + 60) o.x -= W + 120; if (o.y < -60) o.y += H + 120; if (o.y > H + 60) o.y -= H + 120; }
  function fire() {
    if (s.cool > 0 || !s.ship.alive) return;
    s.cool = 0.18;
    var sh = s.ship;
    s.shots.push({ x: sh.x + Math.cos(sh.a) * 18, y: sh.y + Math.sin(sh.a) * 18, vx: Math.cos(sh.a) * 560 + sh.vx, vy: Math.sin(sh.a) * 560 + sh.vy, life: 0.9 });
    K.sfx("shoot");
  }
  function split(r, i) {
    s.rocks.splice(i, 1);
    s.score += [0, 100, 50, 20][r.size];
    K.burst(r.x, r.y, "#c9b8a8", 8 + r.size * 4, 160, 3);
    K.sfx("boom", 1.4 - r.size * 0.2);
    if (r.size > 1) for (var k = 0; k < 2; k++) s.rocks.push(rock(r.x, r.y, r.size - 1, 70 + s.wave * 6));
    if (Math.random() < 0.06) s.pick.push({ x: r.x, y: r.y, life: 8 });
  }
  function respawn() { s.ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, alive: true, shield: 2.5 }; }
  var game = {
    title: "Asteroid Drift", size: [W, H], bg: ["#0d1030", "#05060f"], accent: "#7c8cff",
    how: "Arrows/WASD to fly, Space to fire. Touch: hold to fly toward your finger.",
    init: function () {
      s = { rocks: [], shots: [], pick: [], score: 0, lives: 3, wave: 0, cool: 0, touch: null };
      respawn(); wave();
    },
    cont: function () { s.lives = 1; respawn(); },
    update: function (dt) {
      var sh = s.ship;
      s.cool -= dt;
      if (sh.alive) {
        var turn = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0);
        var thrust = K.keys.arrowup || K.keys.w;
        if (s.touch) {
          var ta = Math.atan2(s.touch.y - sh.y, s.touch.x - sh.x), da = Math.atan2(Math.sin(ta - sh.a), Math.cos(ta - sh.a));
          turn = K.clamp(da * 3, -1, 1);
          thrust = K.dist(sh.x, sh.y, s.touch.x, s.touch.y) > 70;
          fire();
        }
        sh.a += turn * 4.2 * dt;
        if (thrust) { sh.vx += Math.cos(sh.a) * 340 * dt; sh.vy += Math.sin(sh.a) * 340 * dt; if (Math.random() < 0.5) K.burst(sh.x - Math.cos(sh.a) * 14, sh.y - Math.sin(sh.a) * 14, "#ffb347", 1, 60, 2); }
        sh.vx *= Math.pow(0.55, dt); sh.vy *= Math.pow(0.55, dt);
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; wrap(sh);
        if (K.keys[" "]) fire();
        sh.shield -= dt;
      } else {
        s.dead -= dt;
        if (s.dead <= 0) { if (s.lives <= 0) return K.over(s.score); respawn(); }
      }
      for (var i = s.shots.length - 1; i >= 0; i--) {
        var b = s.shots[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; wrap(b);
        if (b.life <= 0) { s.shots.splice(i, 1); continue; }
        for (var j = s.rocks.length - 1; j >= 0; j--) {
          var r = s.rocks[j];
          if (K.dist(b.x, b.y, r.x, r.y) < r.r) { s.shots.splice(i, 1); split(r, j); break; }
        }
      }
      for (var k = s.rocks.length - 1; k >= 0; k--) {
        var q = s.rocks[k]; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; wrap(q);
        if (sh.alive && sh.shield <= 0 && K.dist(q.x, q.y, sh.x, sh.y) < q.r + 10) {
          sh.alive = false; s.lives--; s.dead = 1.4;
          K.burst(sh.x, sh.y, "#ffb347", 30, 260, 4); K.sfx("boom"); K.shake(14);
        }
      }
      for (var p = s.pick.length - 1; p >= 0; p--) {
        var pk = s.pick[p]; pk.life -= dt;
        if (pk.life <= 0) s.pick.splice(p, 1);
        else if (sh.alive && K.dist(pk.x, pk.y, sh.x, sh.y) < 26) { s.pick.splice(p, 1); sh.shield = 6; K.sfx("power"); K.pop("Shield!", sh.x, sh.y - 30, "#7cf7ff"); }
      }
      if (!s.rocks.length) { s.score += 250; K.pop("Wave " + (s.wave + 1), W / 2, H / 2, "#ffd166", 34); K.sfx("win"); wave(); }
    },
    draw: function (c) {
      if (!K.bgArt()) stars.forEach(function (st) { K.circle(st[0], st[1], st[2], "rgba(255,255,255," + (0.3 + st[2] * 0.3) + ")"); });
      s.rocks.forEach(function (r) {
        if (K.spr("rock", r.x, r.y, r.r * 2.2, r.r * 2.2, { rot: r.rot })) return;
        c.save(); c.translate(r.x, r.y); c.rotate(r.rot);
        c.beginPath();
        r.pts.forEach(function (m, k) { var a = (k / r.pts.length) * Math.PI * 2; c[k ? "lineTo" : "moveTo"](Math.cos(a) * r.r * m, Math.sin(a) * r.r * m); });
        c.closePath(); c.fillStyle = K.grad(-r.r, -r.r, r.r, r.r, ["#8f8270", "#5b5045"]); c.fill(); c.strokeStyle = "#c9b8a8"; c.lineWidth = 2; c.stroke();
        K.circle(r.r * 0.25, -r.r * 0.2, r.r * 0.18, "rgba(0,0,0,.18)"); K.circle(-r.r * 0.3, r.r * 0.25, r.r * 0.12, "rgba(0,0,0,.18)");
        c.restore();
      });
      s.pick.forEach(function (pk) { K.glow("#7cf7ff", 14); K.circle(pk.x, pk.y, 11, "rgba(124,247,255,.25)", "#7cf7ff", 2); K.noGlow(); K.text("S", pk.x, pk.y + 1, { size: 12, shadow: false }); });
      s.shots.forEach(function (b) { K.glow("#fff27a", 10); K.circle(b.x, b.y, 3, "#fff27a"); K.noGlow(); });
      var sh = s.ship;
      if (sh.alive && !(sh.shield > 0 && Math.floor(K.t * 10) % 2 && sh.shield < 1.5)) {
        if (!K.spr("ship", sh.x, sh.y, 40, 40, { rot: sh.a })) {
          c.save(); c.translate(sh.x, sh.y); c.rotate(sh.a);
          K.poly([18, 0, -12, -12, -6, 0, -12, 12], K.grad(-12, -12, 18, 12, ["#dfe6ff", "#7c8cff"]), "#fff", 1.5);
          c.restore();
        }
        if (sh.shield > 0) K.circle(sh.x, sh.y, 24, null, "rgba(124,247,255,.6)", 2);
      }
      K.text(String(s.score), 16, 26, { size: 24, align: "left", weight: 900 });
      K.text("Wave " + s.wave, W / 2, 26, { size: 18, color: "rgba(255,255,255,.8)" });
      for (var l = 0; l < s.lives; l++) { c.save(); c.translate(22 + l * 22, 56); c.rotate(-Math.PI / 2); K.poly([9, 0, -6, -6, -3, 0, -6, 6], "#aab4ff"); c.restore(); }
    },
    down: function (x, y) { s.touch = { x: x, y: y }; },
    move: function (x, y, d) { if (d) s.touch = { x: x, y: y }; },
    up: function () { s.touch = null; },
    key: function (k, d) { if (d && k === " ") fire(); },
  };
  K.start(game);
})();
