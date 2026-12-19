(function () {
  var W = 800, H = 500, PX = 140, BX = 600, BY = 360, ZONE = BX - 8, s;
  function pitch() {
    var kind = K.pick(["fast", "fast", "change", "curve"]), sp = kind === "fast" ? K.rand(780, 900) : kind === "change" ? K.rand(520, 600) : K.rand(620, 700);
    s.ball = { x: PX + 20, y: 330, vx: sp, vy: kind === "curve" ? -40 : -10, kind: kind, state: "pitch" };
    s.wind = 0.6; s.swing = null; s.result = null; K.sfx("swish", 0.6);
  }
  function swing() {
    if (s.swing || !s.ball || s.ball.state !== "pitch") return;
    s.swing = { t: 0 };
    var b = s.ball, dx = ZONE - b.x, tReach = dx / b.vx;
    // Perfect contact when the ball arrives ~0.09s into the swing.
    var err = tReach - 0.09, q = 1 - Math.min(1, Math.abs(err) / 0.12), yErr = Math.abs((b.y + b.vy * Math.max(tReach, 0)) - (BY - 30));
    if (tReach < -0.02 || q <= 0 || yErr > 46) { s.pending = { miss: true, at: Math.max(0, tReach) }; return; }
    q *= 1 - Math.min(0.5, yErr / 120);
    s.pending = { at: Math.max(0, tReach), q: q, early: err < 0 };
  }
  var game = {
    title: "Home Run Derby", size: [W, H], bg: ["#2a6fd6", "#8fd0ff"], accent: "#ffd166",
    how: "Tap, click or press Space to swing. Time it to the pitch.",
    init: function () { s = { n: 0, score: 0, hrs: 0, ball: null, wait: 1, log: [], best: 0 }; },
    update: function (dt) {
      if (!s.ball) { s.wait -= dt; if (s.wait <= 0) { if (s.n >= 10) return K.over(s.score, { msg: s.hrs + " home runs" }); pitch(); } return; }
      var b = s.ball;
      if (s.swing) s.swing.t += dt;
      if (b.state === "pitch") {
        if (b.kind === "curve") b.vy += 140 * dt; else b.vy += 40 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (s.pending && !s.pending.miss && s.swing && s.swing.t >= s.pending.at) {
          var q = s.pending.q, ev = 60 + q * 50 + K.rand(-4, 4), la = s.pending.early ? 18 + q * 18 : 8 + q * 26;
          var dist = Math.round(ev * ev * Math.sin((2 * la * Math.PI) / 180) / 30 + q * 40);
          var foul = (s.pending.early && q < 0.35) || (!s.pending.early && q < 0.3);
          b.state = "hit"; b.vx = -ev * 7 * Math.cos((la * Math.PI) / 180); b.vy = -ev * 7 * Math.sin((la * Math.PI) / 180);
          s.n++;
          if (foul) { s.result = "Foul ball"; s.log.push(0); K.sfx("tick"); }
          else if (dist >= 400) { s.hrs++; s.score += dist + 500; s.result = "HOME RUN! " + dist + " ft"; s.log.push(2); K.sfx("win"); K.shake(8); s.best = Math.max(s.best, dist); }
          else { s.score += Math.round(dist / 2); s.result = (dist > 250 ? "Deep fly " : dist > 120 ? "Base hit " : "Grounder ") + dist + " ft"; s.log.push(1); K.sfx("hit", 1.2); }
          K.burst(ZONE, b.y, "#fff", 14, 220, 3);
        }
        if (b.x > W + 30) { s.n++; s.result = s.swing ? "Strike — swing and miss" : "Strike — looking"; s.log.push(-1); K.sfx("bad"); s.ball = null; s.wait = 1.4; }
      } else {
        b.vy += 380 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < -60 || b.y > H + 40 || b.y < -400) { s.ball = null; s.wait = 1.6; }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        K.rr(0, 0, W, 170, 0, "#24345a"); for (var r = 0; r < 4; r++) for (var k = 0; k < 40; k++) K.circle(k * 21 + (r % 2) * 10, 70 + r * 26, 7, K.pick(["#ff5c6c", "#ffd166", "#3ccfe0", "#fff", "#b47cff"]));
        K.rr(0, 170, W, 14, 0, "#2e5a3a"); K.text("400", 60, 200, { size: 14, color: "#fff" });
        K.rr(0, 184, W, H - 184, 0, "#4caf50"); for (var st = 0; st < 10; st++) K.rr(st * 90, 184, 45, H - 184, 0, "rgba(255,255,255,.04)");
        c.save(); c.scale(1, 0.35); K.circle(PX, 380 / 0.35 + 40, 60, "#c9844a"); K.circle(BX + 20, 395 / 0.35, 90, "#c9844a"); c.restore();
        K.rr(BX + 6, 388, 26, 8, 2, "#fff");
      }
      K.circle(PX, 300, 16, "#ffcf9e"); K.rr(PX - 16, 314, 32, 46, 10, "#3c7cff"); K.rr(PX - 14, 360, 10, 28, 4, "#e6e6e6"); K.rr(PX + 4, 360, 10, 28, 4, "#e6e6e6");
      var sw = s.swing ? Math.min(1, s.swing.t / 0.18) : 0, batA = -2.2 + sw * 3.1;
      if (!K.spr("batter", BX + 40, BY - 30, 120, 160)) {
        K.rr(BX + 30, BY - 50, 34, 52, 12, "#ff5c6c"); K.circle(BX + 46, BY - 66, 15, "#ffcf9e"); K.rr(BX + 30, BY - 84, 32, 12, 6, "#1b2a44");
        K.rr(BX + 32, BY, 12, 34, 4, "#e6e6e6"); K.rr(BX + 50, BY, 12, 34, 4, "#e6e6e6");
      }
      c.save(); c.translate(BX + 34, BY - 34); c.rotate(batA); K.rr(-4, -70, 8, 70, 4, "#c48a55", "#8a5a33", 1.5); c.restore();
      if (s.ball && !K.spr("ball", s.ball.x, s.ball.y, 16, 16)) { K.circle(s.ball.x, s.ball.y, 7, "#fff", "#d6283a", 1.5); }
      K.rr(10, 10, 230, 64, 12, "rgba(0,0,0,.45)");
      K.text(String(s.score), 22, 32, { size: 22, align: "left", weight: 900 });
      K.text("Pitch " + Math.min(s.n + 1, 10) + "/10  ·  HR " + s.hrs, 22, 58, { size: 14, align: "left", color: "rgba(255,255,255,.85)" });
      s.log.forEach(function (l, i) { K.circle(W - 200 + i * 18, 26, 6, l === 2 ? "#ffd166" : l === 1 ? "#5ee38b" : l === 0 ? "#8a92a6" : "#ff5c6c"); });
      if (s.result) K.text(s.result, W / 2, 130, { size: s.result.indexOf("HOME") === 0 ? 40 : 28, weight: 900, color: s.result.indexOf("HOME") === 0 ? "#ffd166" : "#fff", stroke: "#1b2a44", lw: 5 });
    },
    down: function () { swing(); },
    key: function (k, d) { if (d && (k === " " || k === "enter")) swing(); },
  };
  K.start(game);
})();
