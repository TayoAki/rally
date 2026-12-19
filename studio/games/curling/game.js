(function () {
  var W = 540, H = 720, HX = W / 2, HY = 150, HR = 92, SR = 15, START = { x: W / 2, y: H - 70 }, ENDS = 4, PER = 4, s, aim = null;
  function newEnd() { s.stones = []; s.thrown = 0; s.moving = null; s.turn = s.hammer === "you" ? "cpu" : "you"; s.phase = "ready"; s.timer = 0.6; }
  function throwStone(vx, vy, curl, who) {
    var st = { x: START.x, y: START.y, vx: vx, vy: vy, curl: curl, who: who, live: true };
    s.stones.push(st); s.moving = st; s.thrown++; s.phase = "moving"; K.sfx("swish", 0.4);
  }
  function step(dt, sweeping) {
    var any = false;
    s.stones.forEach(function (st) {
      if (!st.live) return;
      var sp = Math.hypot(st.vx, st.vy);
      if (sp < 2) { st.vx = st.vy = 0; return; }
      any = true;
      var fr = (sweeping && st === s.moving ? 22 : 34) * dt;
      st.vx -= (st.vx / sp) * Math.min(fr, sp); st.vy -= (st.vy / sp) * Math.min(fr, sp);
      if (st === s.moving && st.curl) st.vx += st.curl * (sweeping ? 0.5 : 1) * 14 * dt * Math.min(1, 120 / Math.max(sp, 1));
      st.x += st.vx * dt; st.y += st.vy * dt;
      if (st.x < 40 + SR || st.x > W - 40 - SR || st.y < 20) { st.live = false; K.sfx("bad", 1.5); }
    });
    for (var i = 0; i < s.stones.length; i++) for (var j = i + 1; j < s.stones.length; j++) {
      var A = s.stones[i], B = s.stones[j]; if (!A.live || !B.live) continue;
      var dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
      if (d < SR * 2 && d > 0) {
        var nx = dx / d, ny = dy / d, rel = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
        if (rel > 0) { A.vx -= rel * nx * 0.95; A.vy -= rel * ny * 0.95; B.vx += rel * nx * 0.95; B.vy += rel * ny * 0.95; K.sfx("hit", 1.6); }
        var p = (SR * 2 - d) / 2; A.x -= nx * p; A.y -= ny * p; B.x += nx * p; B.y += ny * p;
      }
    }
    return any;
  }
  function scoreEnd() {
    var inHouse = s.stones.filter(function (st) { return st.live && K.dist(st.x, st.y, HX, HY) < HR + SR; }).sort(function (a, b) { return K.dist(a.x, a.y, HX, HY) - K.dist(b.x, b.y, HX, HY); });
    if (!inHouse.length) return { who: null, n: 0 };
    var who = inHouse[0].who, n = 0;
    for (var i = 0; i < inHouse.length && inHouse[i].who === who; i++) n++;
    return { who: who, n: n };
  }
  function cpuThrow() {
    var mine = s.stones.filter(function (st) { return st.live && st.who === "you"; }).sort(function (a, b) { return K.dist(a.x, a.y, HX, HY) - K.dist(b.x, b.y, HX, HY); });
    var target = { x: HX + K.rand(-20, 20), y: HY + K.rand(-15, 15) }, extra = 0;
    if (mine.length && K.dist(mine[0].x, mine[0].y, HX, HY) < 60 && Math.random() < 0.65) { target = mine[0]; extra = 90; }
    var dy = START.y - target.y, dx = target.x - START.x, dist = Math.hypot(dx, dy);
    var v = Math.sqrt(2 * 34 * dist) + extra, err = Math.max(0.02, 0.08 - s.end * 0.01);
    v *= 1 + K.rand(-err, err);
    throwStone((dx / dist) * v + K.rand(-6, 6), -(dy / dist) * v, 0, "cpu");
  }
  var game = {
    title: "Curling", size: [W, H], bg: "#e8f1f8", accent: "#ff5c6c",
    how: "Drag back from the stone and release. Hold the screen while it slides to sweep it further.",
    init: function () { s = { end: 0, you: 0, cpu: 0, hammer: "cpu", msg: null, msgT: 0, sweeping: false }; newEnd(); },
    update: function (dt) {
      s.msgT -= dt;
      if (s.phase === "ready") {
        s.timer -= dt;
        if (s.turn === "cpu" && s.timer <= 0) cpuThrow();
        return;
      }
      if (s.phase === "moving") {
        var sweeping = s.sweeping && s.moving && s.moving.who === "you";
        if (sweeping && Math.random() < 0.4) K.tone(2000, 1500, 0.05, "noise", 0.03);
        if (!step(dt, sweeping)) {
          s.moving = null;
          if (s.thrown >= PER * 2) {
            var r = scoreEnd();
            if (r.who === "you") s.you += r.n; else if (r.who === "cpu") s.cpu += r.n;
            s.msg = r.who ? (r.who === "you" ? "You score " : "Computer scores ") + r.n : "Blank end"; s.msgT = 2; K.sfx(r.who === "you" ? "win" : "coin");
            s.hammer = r.who === "you" ? "cpu" : r.who === "cpu" ? "you" : s.hammer;
            s.end++; s.phase = "between"; s.timer = 2;
          } else { s.turn = s.turn === "you" ? "cpu" : "you"; s.phase = "ready"; s.timer = 0.8; }
        }
        return;
      }
      if (s.phase === "between") {
        s.timer -= dt;
        if (s.timer <= 0) {
          if (s.end >= ENDS && s.you !== s.cpu) return K.over(s.you * 100 + (s.you > s.cpu ? 500 : 0), { win: s.you > s.cpu, msg: (s.you > s.cpu ? "You win " : "You lose ") + s.you + "–" + s.cpu });
          if (s.end >= ENDS + 2) return K.over(s.you * 100, { msg: "Tied " + s.you + "–" + s.cpu });
          newEnd();
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt("ice")) {
        K.rr(40, 0, W - 80, H, 0, "#f6fbff"); K.rr(36, 0, 4, H, 0, "#a8c4dd"); K.rr(W - 40, 0, 4, H, 0, "#a8c4dd");
        [[HR, "#3c7cff"], [HR * 0.68, "#f6fbff"], [HR * 0.38, "#ff5c6c"], [HR * 0.14, "#f6fbff"]].forEach(function (r) { K.circle(HX, HY, r[0], r[1]); });
        K.line(40, HY, W - 40, HY, "rgba(60,80,120,.3)", 2); K.line(HX, 0, HX, H, "rgba(60,80,120,.15)", 2); K.line(40, 330, W - 40, 330, "#ff5c6c", 3); K.line(40, 40, W - 40, 40, "rgba(60,80,120,.4)", 2);
      }
      s.stones.forEach(function (st) {
        if (!st.live) return;
        var col = st.who === "you" ? "#ff5c6c" : "#ffd166";
        if (K.spr("stone", st.x, st.y, SR * 2.3, SR * 2.3)) { c.globalCompositeOperation = "multiply"; K.circle(st.x, st.y, SR * 0.45, col); c.globalCompositeOperation = "source-over"; return; }
        K.circle(st.x + 2, st.y + 3, SR, "rgba(0,0,0,.2)"); K.circle(st.x, st.y, SR, "#8a92a6", "#5b6478", 2); K.circle(st.x, st.y, SR * 0.62, col); K.rr(st.x - 3, st.y - 9, 6, 12, 3, K.shade(col, -0.3));
      });
      if (s.phase === "ready" && s.turn === "you") {
        K.circle(START.x, START.y, SR, "#8a92a6", "#5b6478", 2); K.circle(START.x, START.y, SR * 0.62, "#ff5c6c");
        if (aim) {
          var dx = aim.x - K.ptr.x, dy = aim.y - K.ptr.y, pw = Math.min(Math.hypot(dx, dy), 220);
          c.setLineDash([6, 8]); K.line(START.x, START.y, START.x + dx * 1.5, START.y + dy * 1.5, "rgba(60,80,120,.6)", 3); c.setLineDash([]);
          K.rr(START.x - 40, START.y + 24, 80, 8, 4, "rgba(0,0,0,.15)"); K.rr(START.x - 40, START.y + 24, 80 * pw / 220, 8, 4, "#3c7cff");
        }
      }
      if (s.sweeping && s.moving && s.moving.who === "you") { var m = s.moving; for (var b = 0; b < 2; b++) K.rr(m.x - 22 + b * 30, m.y - 36 + Math.sin(K.t * 30 + b) * 6, 14, 6, 3, "#3c7cff"); }
      K.rr(48, H - 46, 180, 36, 12, "rgba(20,40,70,.8)");
      K.text("You " + s.you + " – " + s.cpu + " CPU", 60, H - 27, { size: 16, align: "left", weight: 900 });
      K.text("End " + Math.min(s.end + 1, ENDS) + "/" + ENDS + "  ·  stones left " + Math.max(0, PER - Math.ceil(s.thrown / 2)), W - 52, H - 27, { size: 13, align: "right", color: "#1b2a44", shadow: false });
      if (s.turn === "cpu" && s.phase === "ready") K.text("Computer's throw", W / 2, H - 120, { size: 18, color: "#1b2a44", shadow: false });
      if (s.msgT > 0) K.text(s.msg, W / 2, H / 2, { size: 36, weight: 900, color: "#1b2a44", shadow: false });
    },
    down: function (x, y) { if (s.phase === "ready" && s.turn === "you") aim = { x: x, y: y }; else if (s.phase === "moving") s.sweeping = true; },
    up: function (x, y) {
      s.sweeping = false;
      if (!aim) return; var dx = aim.x - x, dy = aim.y - y, d = Math.min(Math.hypot(dx, dy), 220); aim = null;
      if (d < 20 || dy > -10) return;
      var v = d * 1.12, nx = dx / Math.hypot(dx, dy), ny = dy / Math.hypot(dx, dy);
      throwStone(nx * v, ny * v, K.clamp(-nx * 4, -1, 1), "you");
    },
  };
  K.start(game);
})();
