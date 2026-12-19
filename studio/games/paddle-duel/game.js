(function () {
  var W = 800, H = 600, PH = 100, s, touches = {};
  function serve(dir) {
    var a = K.rand(-0.5, 0.5);
    s.ball = { x: W / 2, y: H / 2, vx: Math.cos(a) * 360 * dir, vy: Math.sin(a) * 360, wait: 0.8 };
  }
  var game = {
    title: "Paddle Duel", size: [W, H], bg: ["#15163a", "#0a0a1f"], accent: "#3ccfe0",
    how: "W/S or drag on the left. Arrows for player 2.",
    modes: [{ id: "ai", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function (mode) {
      s = { mode: mode || "ai", l: H / 2, r: H / 2, ls: 0, rs: 0, hits: 0, aiErr: 0 };
      serve(Math.random() < 0.5 ? 1 : -1);
    },
    update: function (dt) {
      var lv = (K.keys.s ? 1 : 0) - (K.keys.w ? 1 : 0);
      if (s.mode === "ai" && !lv) lv = (K.keys.arrowdown ? 1 : 0) - (K.keys.arrowup ? 1 : 0);
      s.l = K.clamp(s.l + lv * 520 * dt, PH / 2, H - PH / 2);
      var b = s.ball;
      if (s.mode === "pvp") {
        var rv = (K.keys.arrowdown ? 1 : 0) - (K.keys.arrowup ? 1 : 0);
        s.r = K.clamp(s.r + rv * 520 * dt, PH / 2, H - PH / 2);
      } else {
        var target = b.vx > 0 ? b.y + s.aiErr : H / 2, sp = 300 + Math.min(s.rs + s.ls, 10) * 12;
        s.r += K.clamp(target - s.r, -sp * dt, sp * dt);
        s.r = K.clamp(s.r, PH / 2, H - PH / 2);
      }
      if (b.wait > 0) { b.wait -= dt; return; }
      var steps = 3;
      for (var i = 0; i < steps; i++) {
        b.x += (b.vx * dt) / steps; b.y += (b.vy * dt) / steps;
        if (b.y < 12) { b.y = 12; b.vy = Math.abs(b.vy); K.sfx("tick"); }
        if (b.y > H - 12) { b.y = H - 12; b.vy = -Math.abs(b.vy); K.sfx("tick"); }
        var px = b.vx < 0 ? 40 : W - 40, py = b.vx < 0 ? s.l : s.r;
        if (Math.abs(b.x - px) < 18 && Math.abs(b.y - py) < PH / 2 + 12) {
          var off = (b.y - py) / (PH / 2), sp2 = Math.min(Math.hypot(b.vx, b.vy) * 1.05, 900), a = off * 0.9;
          var dir = b.vx < 0 ? 1 : -1;
          b.vx = Math.cos(a) * sp2 * dir; b.vy = Math.sin(a) * sp2; b.x = px + dir * 18;
          s.hits++; K.sfx("blip", 0.8 + Math.abs(off) * 0.5); K.burst(b.x, b.y, "#3ccfe0", 6, 140, 2);
          s.aiErr = K.rand(-1, 1) * (PH * (0.25 + Math.max(0, 0.45 - s.hits * 0.01)));
        }
      }
      if (b.x < -20 || b.x > W + 20) {
        var leftScored = b.x > W;
        if (leftScored) s.ls++; else s.rs++;
        K.sfx(leftScored ? "coin" : "bad"); K.shake(6);
        if (s.ls >= 7 || s.rs >= 7) {
          if (s.mode === "pvp") return K.over(Math.max(s.ls, s.rs) * 100, { win: true, msg: (s.ls > s.rs ? "Player 1" : "Player 2") + " wins!" });
          return K.over(s.ls * 100 + (s.ls > s.rs ? 500 : 0) + s.hits, { win: s.ls > s.rs, msg: s.ls > s.rs ? "You win!" : "Computer wins" });
        }
        serve(leftScored ? 1 : -1);
      }
    },
    draw: function (c) {
      if (!K.bgArt()) for (var y = 20; y < H; y += 36) K.rr(W / 2 - 3, y, 6, 18, 3, "rgba(255,255,255,.18)");
      K.text(String(s.ls), W / 2 - 80, 70, { size: 64, weight: 900, color: "rgba(255,255,255,.85)" });
      K.text(String(s.rs), W / 2 + 80, 70, { size: 64, weight: 900, color: "rgba(255,255,255,.85)" });
      [[40, s.l, "#3ccfe0"], [W - 40, s.r, "#ff6fb5"]].forEach(function (p) {
        if (K.spr("paddle", p[0], p[1], 18, PH)) return;
        K.glow(p[2], 16); K.rr(p[0] - 9, p[1] - PH / 2, 18, PH, 9, p[2]); K.noGlow();
      });
      var b = s.ball;
      if (!K.spr("ball", b.x, b.y, 22, 22)) { K.glow("#fff", 14); K.circle(b.x, b.y, 11, "#fff"); K.noGlow(); }
      K.text(s.mode === "pvp" ? "P1: W/S" : "You", 40, H - 20, { size: 13, align: "left", color: "rgba(255,255,255,.5)" });
      K.text(s.mode === "pvp" ? "P2: arrows" : "Computer", W - 60, H - 20, { size: 13, align: "right", color: "rgba(255,255,255,.5)" });
    },
    down: function (x, y, e) { touches[e.pointerId] = x; this.move(x, y, true, e); },
    move: function (x, y, d, e) {
      if (!d) return;
      var side = s.mode === "pvp" ? (touches[e && e.pointerId] != null ? (touches[e.pointerId] < W / 2 ? "l" : "r") : x < W / 2 ? "l" : "r") : "l";
      s[side] = K.clamp(y, PH / 2, H - PH / 2);
    },
    up: function (x, y, e) { delete touches[e && e.pointerId]; },
  };
  K.start(game);
})();
