(function () {
  var W = 540, H = 720, LX = W / 2, LY = 250, LR = 110, s;
  function level() {
    s.knivesLeft = 5 + Math.min(s.level, 6); s.stuck = []; s.apples = []; s.rot = 0; s.t = 0; s.fly = null; s.broken = 0;
    var pre = Math.min(Math.floor(s.level / 2), 4);
    for (var i = 0; i < pre; i++) s.stuck.push(K.rand(0, Math.PI * 2));
    var na = Math.random() < 0.7 ? K.ri(1, 2) : 0;
    for (var j = 0; j < na; j++) { var a; do { a = K.rand(0, Math.PI * 2); } while (s.stuck.some(function (k) { return angDiff(k, a) < 0.4; })); s.apples.push(a); }
    s.boss = s.level % 5 === 0;
  }
  function angDiff(a, b) { var d = Math.abs(((a - b) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); return d; }
  function spin(t) {
    if (s.boss) return Math.sin(t * 1.3) * 3.2 + Math.sin(t * 0.47) * 1.5;
    var base = 1.4 + s.level * 0.12;
    return s.level % 3 === 2 ? base * Math.sign(Math.sin(t * 0.6) + 0.2) : s.level % 3 === 1 ? base * (0.6 + 0.6 * Math.abs(Math.sin(t * 0.9))) : base;
  }
  function throwKnife() { if (s.fly || s.broken || s.knivesLeft <= 0 || s.dead) return; s.fly = { y: H - 120 }; s.knivesLeft--; K.sfx("swish", 1.3); }
  var game = {
    title: "Log Toss", size: [W, H], bg: ["#3b2a2a", "#1a1012"], accent: "#ffb347",
    how: "Tap, click or press Space to throw. Don't hit another knife.",
    init: function () {
      s = { level: 1, score: 0, apples: [], dead: false };
      level();
      if (K.thumb) { s.stuck = [0.3, 1.4, 2.6, 3.9, 5.1]; s.fly = { y: 520 }; }
    },
    cont: function () { s.dead = false; s.fly = null; s.knivesLeft = Math.max(s.knivesLeft, 1); },
    update: function (dt) {
      s.t += dt;
      if (s.broken) { s.broken -= dt; if (s.broken <= 0) { s.level++; level(); } return; }
      if (s.dead) return;
      s.rot += spin(s.t) * dt;
      if (s.fly) {
        s.fly.y -= 2200 * dt;
        if (s.fly.y <= LY + LR) {
          var hitAng = Math.PI / 2 - s.rot; // angle on the log (log-local) where the knife lands
          if (s.stuck.some(function (k) { return angDiff(k, hitAng) < 0.17; })) {
            s.dead = true; s.fly = null; K.sfx("hit"); K.shake(12); K.vibrate(60);
            s.bounce = { x: LX, y: LY + LR + 40, vx: K.rand(-200, 200), vy: 300, r: 0 };
            setTimeout(function () { K.over(s.score); }, 700);
            return;
          }
          s.stuck.push(hitAng); s.fly = null; s.score += 1; K.sfx("place", 0.9); K.shake(3);
          K.burst(LX, LY + LR, "#d9a066", 6, 120, 3);
          for (var i = s.apples.length - 1; i >= 0; i--) if (angDiff(s.apples[i], hitAng) < 0.25) { s.apples.splice(i, 1); s.score += 5; K.sfx("coin"); K.pop("+5", LX + 40, LY + LR - 20, "#ff5c6c"); }
          if (s.knivesLeft <= 0) { s.broken = 1.1; s.score += 10 * s.level; K.sfx("boom", 1.5); K.burst(LX, LY, "#c48a55", 40, 360, 6); K.pop("Stage " + (s.level + 1), W / 2, H / 2, "#ffd166", 32); }
        }
      }
      if (s.bounce) { s.bounce.vy += 1500 * dt; s.bounce.x += s.bounce.vx * dt; s.bounce.y += s.bounce.vy * dt; s.bounce.r += 12 * dt; }
    },
    draw: function (c) {
      K.bgArt();
      function knife(x, y, rot) {
        if (K.spr("knife", x, y, 20, 96, { rot: rot })) return;
        c.save(); c.translate(x, y); c.rotate(rot);
        K.poly([0, -48, 7, -16, 7, 6, -7, 6, -7, -16], K.grad(-7, 0, 7, 0, ["#f1f5fb", "#a9b5c7"]), "#7d8899", 1);
        K.rr(-9, 6, 18, 6, 2, "#555c6b"); K.rr(-6, 12, 12, 34, 5, "#7a3f2a"); K.rr(-6, 18, 12, 3, 1, "#5a2e1f"); K.rr(-6, 30, 12, 3, 1, "#5a2e1f");
        c.restore();
      }
      if (!s.broken) {
        c.save(); c.translate(LX, LY); c.rotate(s.rot);
        s.stuck.forEach(function (a) { knife(Math.cos(a) * (LR + 36), Math.sin(a) * (LR + 36), a - Math.PI / 2); });
        s.apples.forEach(function (a) { var x = Math.cos(a) * (LR + 14), y = Math.sin(a) * (LR + 14); if (!K.spr("apple", x, y, 30, 30, { rot: a + Math.PI / 2 })) { K.ball(x, y, 13, "#ff4d5e"); K.rr(x - 1, y - 18, 3, 7, 1, "#6b4a2a"); } });
        if (!K.spr("log", 0, 0, LR * 2.3, LR * 2.3)) {
          K.circle(0, 0, LR, s.boss ? "#7a4a8a" : "#b07842", "#6b4423", 6);
          for (var r = LR - 16; r > 8; r -= 18) K.circle(0, 0, r, null, "rgba(80,45,20,.35)", 3);
          K.circle(0, 0, 10, "#6b4423");
        }
        c.restore();
      }
      if (s.fly) knife(LX, s.fly.y, 0);
      else if (!s.dead && !s.broken && s.knivesLeft > 0) knife(LX, H - 120, 0);
      if (s.bounce) knife(s.bounce.x, s.bounce.y, s.bounce.r);
      for (var i = 0; i < s.knivesLeft; i++) K.rr(20, H - 40 - i * 22, 26, 8, 4, "rgba(255,255,255,.75)");
      K.text(String(s.score), 20, 34, { size: 30, align: "left", weight: 900 });
      K.text(s.boss ? "Boss stage" : "Stage " + s.level, W / 2, 34, { size: 20, color: s.boss ? "#ff6fb5" : "rgba(255,255,255,.85)" });
    },
    down: function () { throwKnife(); },
    key: function (k, d) { if (d && (k === " " || k === "arrowup")) throwKnife(); },
  };
  K.start(game);
})();
