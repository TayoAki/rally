(function () {
  var W = 600, H = 720, CX = 300, CY = 380, R = 250, s;
  var COL = ["#3fd46a", "#ff4d5e", "#ffd23d", "#3c8cff"], FREQ = [329.6, 261.6, 220, 164.8];
  function padAt(x, y) {
    var dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
    if (d < 70 || d > R) return -1;
    return dy < 0 ? (dx < 0 ? 0 : 1) : (dx < 0 ? 2 : 3);
  }
  function nextRound() { s.seq.push(K.ri(0, 3)); s.phase = "show"; s.i = 0; s.t = -0.6; s.input = 0; }
  function light(p, dur) { s.lit[p] = dur; K.note(FREQ[p], dur * 0.9, "triangle", 0.16); }
  function press(p) {
    if (s.phase !== "input" || p < 0) return;
    light(p, 0.25);
    if (p !== s.seq[s.input]) { s.phase = "dead"; K.sfx("lose"); K.shake(10); setTimeout(function () { K.over((s.seq.length - 1) * 10, { msg: "Sequence of " + (s.seq.length - 1) }); }, 600); return; }
    s.input++;
    if (s.input >= s.seq.length) { s.phase = "wait"; s.t = 0; if (s.seq.length % 5 === 0) { K.pop("Streak " + s.seq.length + "!", CX, 110, "#ffd166", 28); } }
  }
  var game = {
    title: "Echo", size: [W, H], bg: ["#1d1f33", "#0c0d18"], accent: "#3c8cff",
    how: "Watch the pads light up, then repeat the sequence.",
    init: function () { s = { seq: [], lit: [0, 0, 0, 0], phase: "show", i: 0, t: 0 }; nextRound(); if (K.thumb) s.lit = [0.5, 0, 0.5, 0]; },
    update: function (dt) {
      for (var k = 0; k < 4; k++) s.lit[k] = Math.max(0, s.lit[k] - dt);
      var gap = Math.max(0.22, 0.6 - s.seq.length * 0.025);
      if (s.phase === "show") {
        s.t += dt;
        if (s.t >= gap) { s.t = 0; if (s.i < s.seq.length) { light(s.seq[s.i], gap * 0.7); s.i++; } else { s.phase = "input"; } }
      } else if (s.phase === "wait") { s.t += dt; if (s.t > 0.7) nextRound(); }
    },
    draw: function (c) {
      for (var p = 0; p < 4; p++) {
        var a0 = [Math.PI, -Math.PI / 2, Math.PI / 2, 0][p], on = s.lit[p] > 0;
        c.beginPath(); c.arc(CX, CY, R, a0 + 0.04, a0 + Math.PI / 2 - 0.04); c.arc(CX, CY, 80, a0 + Math.PI / 2 - 0.1, a0 + 0.1, true); c.closePath();
        if (on) { K.glow(COL[p], 40); c.fillStyle = K.shade(COL[p], 0.35); } else c.fillStyle = K.shade(COL[p], -0.45);
        c.fill(); K.noGlow();
      }
      K.circle(CX, CY, 74, "#12131f", "#2a2c44", 4);
      K.text(String(Math.max(0, s.seq.length - (s.phase === "input" || s.phase === "dead" ? 1 : 1))), CX, CY - 6, { size: 44, weight: 900 });
      K.text(s.phase === "input" ? "Your turn" : s.phase === "show" ? "Watch…" : "", CX, CY + 30, { size: 14, color: "rgba(255,255,255,.7)" });
      K.text("Keys 1 2 3 4 work too", W / 2, H - 30, { size: 14, color: "rgba(255,255,255,.45)" });
    },
    down: function (x, y) { press(padAt(x, y)); },
    key: function (k, d) { var i = "1234".indexOf(k); if (d && i >= 0) press(i); },
  };
  K.start(game);
})();
