(function () {
  var W = 600, H = 720, CX = 300, CY = 330, R = 240, s;
  var ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  var MM = R / 170;
  function evalHit(x, y) {
    var dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy) / MM;
    if (r > 170) return { v: 0, m: 0, label: "Miss" };
    if (r < 6.35) return { v: 50, m: 2, label: "Bull 50" };
    if (r < 16) return { v: 25, m: 1, label: "25" };
    var a = (Math.atan2(dx, -dy) * 180) / Math.PI; a = (a + 360 + 9) % 360;
    var n = ORDER[Math.floor(a / 18)], m = r >= 99 && r <= 107 ? 3 : r >= 162 ? 2 : 1;
    return { v: n * m, m: m, label: (m === 3 ? "Triple " : m === 2 ? "Double " : "") + n };
  }
  var game = {
    title: "Darts", size: [W, H], bg: ["#2a1f33", "#120c18"], accent: "#ff5c6c",
    how: "Hold to aim (your hand drifts), release to throw. Hit exactly zero, finishing on a double.",
    init: function () { s = { left: 301, turnStart: 301, darts: [], thrown: 0, inTurn: 0, holding: null, msg: null, msgT: 0, wobble: 0 }; },
    update: function (dt) {
      s.msgT -= dt;
      if (s.holding) { s.wobble += dt; s.holding.t += dt; }
      if (s.thrown >= 60) return K.over(Math.max(0, 301 - s.left), { msg: "Out of darts" });
    },
    draw: function (c) {
      K.circle(CX, CY, R + 40, "#1b1f2a", "#3a3f4d", 6);
      if (!K.spr("board", CX, CY, R * 2 + 60, R * 2 + 60)) {
        for (var i = 0; i < 20; i++) {
          var a0 = ((i * 18 - 9 - 90) * Math.PI) / 180, a1 = (((i + 1) * 18 - 9 - 90) * Math.PI) / 180;
          [[170, 162, i % 2 ? "#2e8b57" : "#d6283a"], [162, 107, i % 2 ? "#f3e6c4" : "#1b1f2a"], [107, 99, i % 2 ? "#2e8b57" : "#d6283a"], [99, 16, i % 2 ? "#f3e6c4" : "#1b1f2a"]].forEach(function (ring) {
            c.beginPath(); c.arc(CX, CY, ring[0] * MM, a0, a1); c.arc(CX, CY, ring[1] * MM, a1, a0, true); c.closePath(); c.fillStyle = ring[2]; c.fill();
          });
          var am = ((i * 18 - 90) * Math.PI) / 180;
          K.text(String(ORDER[i]), CX + Math.cos(am) * (R + 22), CY + Math.sin(am) * (R + 22), { size: 18, weight: 800, color: "#fff", shadow: false });
        }
        K.circle(CX, CY, 16 * MM, "#2e8b57"); K.circle(CX, CY, 6.35 * MM, "#d6283a");
      }
      s.darts.forEach(function (d) { if (!K.spr("dart", d.x + 6, d.y - 22, 14, 44, { rot: 0.25 })) { K.line(d.x, d.y, d.x + 10, d.y - 34, "#c9ced8", 3); K.poly([d.x + 8, d.y - 32, d.x + 18, d.y - 46, d.x + 4, d.y - 42], "#ff5c6c"); K.circle(d.x, d.y, 3, "#10131c"); } });
      if (s.holding) {
        var p = aimPoint();
        K.circle(p.x, p.y, 14, null, "#fff", 2); K.line(p.x - 22, p.y, p.x + 22, p.y, "#fff", 1.5); K.line(p.x, p.y - 22, p.x, p.y + 22, "#fff", 1.5);
      }
      K.rr(16, H - 110, W - 32, 94, 16, "rgba(0,0,0,.45)");
      K.text(String(s.left), 40, H - 62, { size: 54, weight: 900, align: "left", color: "#ffd166" });
      K.text("Dart " + (s.inTurn + 1) + " of 3", W - 40, H - 80, { size: 16, align: "right", color: "rgba(255,255,255,.75)" });
      K.text("Darts thrown " + s.thrown, W - 40, H - 50, { size: 14, align: "right", color: "rgba(255,255,255,.6)" });
      var hint = finishHint(s.left); if (hint) K.text("Checkout: " + hint, W / 2, 46, { size: 18, color: "#7cf7ff" });
      if (s.msgT > 0) K.text(s.msg, W / 2, 90, { size: 32, weight: 900, color: "#fff", stroke: "#120c18", lw: 6 });
    },
    down: function (x, y) { s.holding = { x: x, y: y, t: 0, seed: Math.random() * 10 }; },
    move: function (x, y, d) { if (d && s.holding) { s.holding.x = x; s.holding.y = y; } },
    up: function () {
      if (!s.holding) return;
      var p = aimPoint(); s.holding = null;
      var hx = p.x + K.rand(-6, 6), hy = p.y + K.rand(-6, 6), h = evalHit(hx, hy);
      s.darts.push({ x: hx, y: hy }); s.thrown++; K.sfx("place", 1.5);
      var after = s.left - h.v;
      if (after < 0 || after === 1 || (after === 0 && h.m !== 2)) {
        s.msg = "Bust! (" + h.label + ")"; s.msgT = 1.4; K.sfx("bad"); s.left = s.turnStart; endTurn(); return;
      }
      s.left = after; s.msg = h.label; s.msgT = 0.9; if (h.v >= 50) K.sfx("coin");
      if (s.left === 0) { K.sfx("win"); return K.over(Math.max(100, 2400 - s.thrown * 60), { win: true, msg: "Checked out in " + s.thrown + " darts!" }); }
      s.inTurn++; if (s.inTurn >= 3) endTurn();
    },
  };
  function endTurn() { s.inTurn = 0; s.turnStart = s.left; setTimeout(function () { s.darts = []; }, 600); }
  function aimPoint() {
    var h = s.holding, t = h.t + h.seed, amp = 10 + Math.min(h.t, 3) * 6;
    return { x: h.x + Math.sin(t * 2.3) * amp + Math.sin(t * 5.1) * amp * 0.4, y: h.y - 60 + Math.cos(t * 1.7) * amp + Math.sin(t * 4.3) * amp * 0.3 };
  }
  function finishHint(n) {
    if (n > 170 || n < 2) return null;
    if (n === 50) return "Bull";
    if (n <= 40 && n % 2 === 0) return "D" + n / 2;
    for (var a = 20; a >= 1; a--) for (var m = 3; m >= 1; m--) { var r = n - a * m; if (r > 1 && r <= 40 && r % 2 === 0) return (m === 3 ? "T" : m === 2 ? "D" : "") + a + ", D" + r / 2; }
    return null;
  }
  K.start(game);
})();
