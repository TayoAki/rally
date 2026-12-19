(function () {
  var W = 800, H = 600, GX1 = 190, GX2 = 610, GY1 = 120, GY2 = 330, SPOT = { x: W / 2, y: 520 }, s, sw = null;
  function zoneOf(x) { return x < 330 ? 0 : x > 470 ? 2 : 1; }
  function newKick() {
    s.ball = { x: SPOT.x, y: SPOT.y, t: 0, fly: false };
    s.keeper = { x: W / 2, y: 250, dive: 0, dir: 0, tx: W / 2, ty: 250 };
    s.phase = s.turn === "you" ? "aim" : "wait"; s.msg = null; s.timer = s.turn === "you" ? 0 : 1.2; s.dive = null;
    if (s.turn === "cpu") {
      var z = K.pick([0, 0, 2, 2, 1]), tx = z === 0 ? K.rand(GX1 + 25, 300) : z === 2 ? K.rand(500, GX2 - 25) : K.rand(360, 440);
      s.cpuShot = { x: tx, y: K.rand(GY1 + 25, GY2 - 20), curve: K.rand(-60, 60) };
    }
  }
  function kick(tx, ty, curve) {
    var b = s.ball; b.fly = true; b.t = 0; b.tx = tx; b.ty = ty; b.curve = curve; b.dur = 0.62;
    K.sfx("hit", 0.8);
    var k = s.keeper;
    if (s.turn === "you") {
      var counts = s.hist.slice(), guessZ;
      if (Math.random() < 0.55 && counts.some(Boolean)) guessZ = counts.indexOf(Math.max.apply(null, counts)); else guessZ = K.ri(0, 2);
      k.tx = [GX1 + 70, W / 2, GX2 - 70][guessZ]; k.ty = K.rand(170, 290);
      s.hist[zoneOf(tx)]++;
    } else if (s.dive) { k.tx = s.dive.x; k.ty = s.dive.y; } else { k.tx = W / 2; k.ty = 250; }
    k.dive = 0.01;
  }
  function resolve() {
    var b = s.ball, k = s.keeper;
    var inGoal = b.tx > GX1 + 8 && b.tx < GX2 - 8 && b.ty > GY1 + 8 && b.ty < GY2;
    var reach = s.turn === "you" ? 78 : 92;
    var saved = inGoal && K.dist(k.tx, k.ty, b.tx, b.ty) < reach;
    var goal = inGoal && !saved;
    if (s.turn === "you") { s.you.push(goal); if (goal) s.score += 100; }
    else { s.cpu.push(goal); if (!goal) s.score += 100; }
    s.msg = goal ? "GOAL!" : saved ? "Saved!" : "Missed!";
    K.sfx(goal === (s.turn === "you") ? "win" : "bad");
    if (goal) K.burst(b.tx, b.ty, "#ffd166", 24, 260, 4);
    s.phase = "result"; s.timer = 1.4;
  }
  function decided() {
    var a = s.you.filter(Boolean).length, b = s.cpu.filter(Boolean).length, na = s.you.length, nb = s.cpu.length;
    if (na <= 5 && nb <= 5) {
      if (a + (5 - na) < b || b + (5 - nb) < a) return true;
      return na === 5 && nb === 5 && a !== b;
    }
    return na === nb && a !== b;
  }
  var game = {
    title: "Penalty Kick", size: [W, H], bg: ["#4fa3e8", "#bfe2ff"], accent: "#5ee38b",
    how: "Swipe from the ball to shoot; curve your swipe to bend it. In goal, tap where to dive.",
    init: function () { s = { you: [], cpu: [], turn: "you", score: 0, hist: [0, 0, 0] }; newKick(); },
    update: function (dt) {
      var b = s.ball, k = s.keeper;
      if (s.phase === "wait") { s.timer -= dt; if (s.timer <= 0) { s.phase = "fly"; kick(s.cpuShot.x, s.cpuShot.y, s.cpuShot.curve); } }
      if (b.fly) {
        b.t += dt / b.dur;
        var t = Math.min(1, b.t), mid = { x: (SPOT.x + b.tx) / 2 + b.curve, y: (SPOT.y + b.ty) / 2 - 40 };
        b.x = (1 - t) * (1 - t) * SPOT.x + 2 * (1 - t) * t * mid.x + t * t * b.tx; b.y = (1 - t) * (1 - t) * SPOT.y + 2 * (1 - t) * t * mid.y + t * t * b.ty;
        if (k.dive) { k.dive = Math.min(1, k.dive + dt * 2.4); }
        if (b.t >= 1) { b.fly = false; resolve(); }
      }
      if (s.phase === "result") {
        s.timer -= dt;
        if (s.timer <= 0) {
          if (s.turn === "cpu" && decided()) {
            var a = s.you.filter(Boolean).length, c = s.cpu.filter(Boolean).length, win = a > c;
            return K.over(s.score + (win ? 300 : 0), { win: win, msg: (win ? "You win " : "You lose ") + a + "–" + c });
          }
          if (s.turn === "you" && s.you.length >= 9) { return K.over(s.score, { msg: "Draw" }); }
          s.turn = s.turn === "you" ? "cpu" : "you"; newKick();
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        K.rr(0, 330, W, H - 330, 0, "#4caf50"); for (var st = 0; st < 8; st++) K.rr(0, 330 + st * 34, W, 17, 0, "rgba(255,255,255,.05)");
        K.rr(0, 260, W, 70, 0, "#6c7a8f"); for (var cr = 0; cr < 40; cr++) K.circle(cr * 21 + 8, 275 + (cr % 3) * 16, 6, K.pick(["#ff5c6c", "#ffd166", "#3ccfe0", "#fff"]));
        K.line(100, 400, 700, 400, "#fff", 3); K.circle(SPOT.x, SPOT.y + 8, 5, "#fff");
      }
      c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(GX1, GY1, GX2 - GX1, GY2 - GY1);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1;
      for (var nx = GX1; nx < GX2; nx += 16) { c.beginPath(); c.moveTo(nx, GY1); c.lineTo(nx, GY2); c.stroke(); }
      for (var ny = GY1; ny < GY2; ny += 16) { c.beginPath(); c.moveTo(GX1, ny); c.lineTo(GX2, ny); c.stroke(); }
      K.rr(GX1 - 8, GY1 - 8, GX2 - GX1 + 16, 8, 3, "#fff"); K.rr(GX1 - 8, GY1, 8, GY2 - GY1, 3, "#fff"); K.rr(GX2, GY1, 8, GY2 - GY1, 3, "#fff");
      var k = s.keeper, e = K.ease(k.dive || 0), kx = K.lerp(W / 2, k.tx, e), ky = K.lerp(260, k.ty, e), rot = (k.tx - W / 2) / 260 * e * 1.2;
      if (!K.spr("keeper", kx, ky, 100, 116, { rot: rot })) {
        c.save(); c.translate(kx, ky); c.rotate(rot);
        K.rr(-20, -30, 40, 50, 12, s.turn === "you" ? "#ffd166" : "#3c7cff"); K.circle(0, -42, 14, "#ffcf9e");
        K.line(-18, -22, -50, -50, "#ffcf9e", 8); K.line(18, -22, 50, -50, "#ffcf9e", 8); K.circle(-52, -52, 9, "#5ee38b"); K.circle(52, -52, 9, "#5ee38b");
        K.line(-10, 18, -14, 60, "#1b1f2a", 9); K.line(10, 18, 14, 60, "#1b1f2a", 9);
        c.restore();
      }
      var b = s.ball, sc = b.fly ? K.lerp(1, 0.55, Math.min(1, b.t)) : 1;
      if (!K.spr("ball", b.x, b.y, 40 * sc, 40 * sc, { rot: (b.t || 0) * 12 })) { K.ball(b.x, b.y, 18 * sc, "#f4f4f4"); K.poly([b.x, b.y - 7 * sc, b.x + 6 * sc, b.y - 2 * sc, b.x + 4 * sc, b.y + 6 * sc, b.x - 4 * sc, b.y + 6 * sc, b.x - 6 * sc, b.y - 2 * sc], "#1b1f2a"); }
      if (sw && s.phase === "aim") { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); sw.pts.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p.x, p.y); }); c.stroke(); }
      if (s.phase === "wait" && s.turn === "cpu") K.text("Tap where to dive!", W / 2, 80, { size: 26, weight: 900, color: "#fff", stroke: "#1b2a44", lw: 5 });
      if (s.dive) K.circle(s.dive.x, s.dive.y, 14, null, "#ffd166", 3);
      if (s.phase === "aim" && s.you.length === 0) K.text("Swipe from the ball toward the goal", W / 2, 450, { size: 20, stroke: "#1b2a44", lw: 4 });
      if (s.msg) K.text(s.msg, W / 2, 380, { size: 54, weight: 900, color: s.msg === "GOAL!" ? "#ffd166" : "#fff", stroke: "#1b2a44", lw: 6 });
      K.rr(10, 10, 230, 64, 12, "rgba(0,0,0,.45)");
      ["you", "cpu"].forEach(function (who, r) {
        K.text(who === "you" ? "You" : "CPU", 22, 30 + r * 26, { size: 14, align: "left" });
        for (var i = 0; i < Math.max(5, s[who].length); i++) K.circle(76 + i * 18, 30 + r * 26, 6, s[who][i] == null ? "rgba(255,255,255,.2)" : s[who][i] ? "#5ee38b" : "#ff5c6c");
      });
    },
    down: function (x, y) {
      if (s.phase === "aim" && K.dist(x, y, SPOT.x, SPOT.y) < 120) sw = { pts: [{ x: x, y: y }] };
      if (s.turn === "cpu" && (s.phase === "wait" || (s.phase === "fly" && s.ball.t < 0.25)) && !s.dive && y < 400) { s.dive = { x: x, y: y }; s.keeper.tx = x; s.keeper.ty = y; K.sfx("swish"); if (s.phase === "fly") s.keeper.dive = 0.01; }
    },
    move: function (x, y, d) { if (d && sw) sw.pts.push({ x: x, y: y }); },
    up: function () {
      if (!sw) return; var p = sw.pts; sw = null;
      if (p.length < 3 || p[p.length - 1].y > SPOT.y - 60) return;
      var a = p[0], z = p[p.length - 1], m = p[Math.floor(p.length / 2)];
      var dirX = z.x - a.x, dirY = z.y - a.y, len = Math.hypot(dirX, dirY);
      var tx = a.x + dirX * Math.min(1.6, 380 / Math.max(80, -dirY)) , ty = K.clamp(a.y + dirY * Math.min(1.6, 380 / Math.max(80, -dirY)), 40, 360);
      var curve = ((m.x - (a.x + z.x) / 2) * -1.5);
      void len;
      s.phase = "fly"; kick(tx, ty, curve);
    },
  };
  K.start(game);
})();
