(function () {
  var W = 540, H = 720, PY = H - 150, s, drag = null;
  function bank(y) {
    var c = W / 2 + Math.sin(y / 420) * 120 + Math.sin(y / 170) * 40;
    var w = 260 - Math.min(s.dist / 400, 90) + Math.sin(y / 300) * 40;
    return [c - w / 2, c + w / 2];
  }
  function spawn() {
    var wy = s.dist + H + 40, b = bank(wy), r = Math.random(), x = K.rand(b[0] + 30, b[1] - 30);
    if (r < 0.5) s.obj.push({ t: "rock", wy: wy, x: x, r: 24 });
    else if (r < 0.75) s.obj.push({ t: "log", wy: wy, x: x, vx: K.rand(-40, 40) });
    else if (r < 0.9) s.obj.push({ t: "fuel", wy: wy, x: x });
    else s.obj.push({ t: "ramp", wy: wy, x: x });
  }
  var game = {
    title: "River Dash", size: [W, H], bg: "#3f8f46", accent: "#ff9f45",
    how: "Steer with left/right or drag. Grab fuel, hit the ramps.",
    init: function () {
      s = { dist: 0, x: W / 2, vx: 0, speed: 260, fuel: 100, obj: [], next: 0, air: 0, dead: false, tx: null, score: 0 };
      s.x = (bank(PY)[0] + bank(PY)[1]) / 2;
    },
    cont: function () { s.dead = false; s.fuel = Math.max(s.fuel, 60); var b = bank(s.dist + (H - PY)); s.x = (b[0] + b[1]) / 2; s.obj = s.obj.filter(function (o) { return o.wy > s.dist + (H - PY) + 200; }); s.air = 1.2; },
    update: function (dt) {
      if (s.dead) return;
      s.speed = Math.min(260 + s.dist / 60, 560);
      s.dist += s.speed * dt; s.fuel -= dt * 4.2;
      var dir = (K.keys.arrowright || K.keys.d ? 1 : 0) - (K.keys.arrowleft || K.keys.a ? 1 : 0);
      if (s.tx != null) dir = K.clamp((s.tx - s.x) / 50, -1, 1);
      s.vx += (dir * 420 - s.vx) * Math.min(1, dt * 6); s.x += s.vx * dt;
      s.next -= dt * s.speed;
      if (s.next <= 0) { spawn(); s.next = K.rand(90, 190) * Math.max(0.6, 1 - s.dist / 40000); }
      s.air = Math.max(0, s.air - dt);
      var wyBoat = s.dist + (H - PY), b = bank(wyBoat);
      if (s.air <= 0 && (s.x - 16 < b[0] || s.x + 16 > b[1])) return crash();
      for (var i = s.obj.length - 1; i >= 0; i--) {
        var o = s.obj[i], sy = H - (o.wy - s.dist);
        if (o.vx) { o.x += o.vx * dt; var ob = bank(o.wy); if (o.x < ob[0] + 50 || o.x > ob[1] - 50) o.vx *= -1; }
        if (sy > H + 60) { s.obj.splice(i, 1); continue; }
        var dy = Math.abs(sy - PY), dx = Math.abs(o.x - s.x);
        if (o.t === "fuel" && dy < 34 && dx < 30) { s.obj.splice(i, 1); s.fuel = Math.min(100, s.fuel + 30); K.sfx("coin"); K.pop("+Fuel", s.x, PY - 50, "#ffd166"); }
        else if (o.t === "ramp" && dy < 30 && dx < 34 && s.air <= 0) { s.air = 1.1; s.score += 50; K.sfx("jump"); K.pop("Air! +50", s.x, PY - 60, "#7cf7ff"); }
        else if (s.air <= 0 && ((o.t === "rock" && dy < 34 && dx < 30) || (o.t === "log" && dy < 26 && dx < 64))) return crash();
      }
      if (s.fuel <= 0) { s.dead = true; K.sfx("lose"); return K.over(Math.floor(s.dist / 10) + s.score, { msg: "Out of fuel" }); }
    },
    draw: function (c) {
      for (var y = 0; y <= H; y += 8) {
        var wy = s.dist + (H - y), b = bank(wy);
        c.fillStyle = "#3a9adf"; c.fillRect(b[0], y, b[1] - b[0], 9);
        c.fillStyle = "#d9c27a"; c.fillRect(b[0] - 10, y, 10, 9); c.fillRect(b[1], y, 10, 9);
        if (Math.floor(wy / 8) % 9 === 0) { K.rr(b[0] + ((wy * 7) % (b[1] - b[0] - 40)), y, 28, 3, 2, "rgba(255,255,255,.35)"); }
        if (Math.floor(wy / 8) % 23 === 0) { K.circle(b[0] - 40, y, 18, "#2f7a3a"); K.circle(b[1] + 40, y + 10, 18, "#2f7a3a"); }
      }
      s.obj.forEach(function (o) {
        var sy = H - (o.wy - s.dist);
        if (o.t === "rock" && !K.spr("rock", o.x, sy, 52, 52)) { K.circle(o.x, sy, 24, "#7a7f8f", "#4a4f5f", 3); K.circle(o.x - 7, sy - 7, 7, "rgba(255,255,255,.25)"); K.circle(o.x, sy, 30, null, "rgba(255,255,255,.35)", 2); }
        if (o.t === "log" && !K.spr("log", o.x, sy, 120, 36)) { K.rr(o.x - 60, sy - 16, 120, 32, 16, "#8a5a33", "#5a3a1f", 2); K.circle(o.x + 48, sy, 10, "#c48a55"); }
        if (o.t === "fuel" && !K.spr("fuel", o.x, sy, 32, 32)) { K.rr(o.x - 14, sy - 16, 28, 32, 6, "#ff5c6c", "#fff", 2); K.text("F", o.x, sy + 1, { size: 16, shadow: false }); }
        if (o.t === "ramp") { K.poly([o.x - 34, sy + 20, o.x + 34, sy + 20, o.x + 26, sy - 20, o.x - 26, sy - 20], "#ffd166", "#b8860b", 2); for (var k = -1; k <= 1; k++) K.poly([o.x + k * 18 - 6, sy + 8, o.x + k * 18 + 6, sy + 8, o.x + k * 18, sy - 6], "#b8860b"); }
      });
      var lift = s.air > 0 ? Math.sin((s.air / 1.1) * Math.PI) * 18 : 0, sc = 1 + lift / 60;
      if (s.air <= 0) for (var w = 0; w < 2; w++) K.poly([s.x - 14, PY + 40, s.x - 26 - w * 6, PY + 70 + w * 16, s.x - 8, PY + 50], "rgba(255,255,255,.4)"), K.poly([s.x + 14, PY + 40, s.x + 26 + w * 6, PY + 70 + w * 16, s.x + 8, PY + 50], "rgba(255,255,255,.4)");
      if (lift) K.circle(s.x, PY + 20, 18, "rgba(0,0,0,.2)");
      if (!K.spr("boat", s.x, PY - lift, 44 * sc, 80 * sc, { rot: s.vx / 1500 })) {
        c.save(); c.translate(s.x, PY - lift); c.rotate(s.vx / 1500); c.scale(sc, sc);
        K.poly([0, -40, 20, -10, 18, 38, -18, 38, -20, -10], "#ff9f45", "#b8651f", 2); K.rr(-12, -6, 24, 24, 6, "#fff3e0"); K.rr(-8, 0, 16, 10, 4, "rgba(20,30,50,.7)");
        c.restore();
      }
      K.rr(10, 10, 180, 60, 12, "rgba(0,0,0,.4)");
      K.text(Math.floor(s.dist / 10) + s.score + "", 22, 32, { size: 22, align: "left", weight: 900 });
      K.rr(22, 48, 150, 10, 5, "rgba(255,255,255,.2)"); K.rr(22, 48, 1.5 * Math.max(0, s.fuel), 10, 5, s.fuel < 25 ? "#ff5c6c" : "#ffd166");
    },
    down: function (x) { s.tx = x; },
    move: function (x, y, d) { if (d) s.tx = x; },
    up: function () { s.tx = null; },
  };
  function crash() { s.dead = true; K.sfx("boom"); K.shake(14); K.burst(s.x, PY, "#ff9f45", 24, 240, 4); K.burst(s.x, PY, "#ffffff", 16, 200, 3); setTimeout(function () { K.over(Math.floor(s.dist / 10) + s.score); }, 500); }
  K.start(game);
})();
