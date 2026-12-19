(function () {
  var W = 600, H = 720, BX = 40, BY = 130, BS = 520, s;
  var BASE = { 3: 1000, 4: 2500, 5: 5000 };
  function solvedGrid(n) { var g = []; for (var i = 1; i < n * n; i++) g.push(i); g.push(0); return g; }
  function slide(idx, sound) {
    var n = s.n, e = s.g.indexOf(0), er = Math.floor(e / n), ec = e % n, r = Math.floor(idx / n), c = idx % n;
    if (r !== er && c !== ec) return false;
    var step = r === er ? (c < ec ? -1 : 1) : (r < er ? -n : n), moved = false;
    while (e !== idx) { var nxt = e + step; s.g[e] = s.g[nxt]; s.anim[s.g[e]] = { from: nxt, t: 0 }; s.g[nxt] = 0; e = nxt; moved = true; }
    if (moved && sound !== false) { s.moves++; K.sfx("place", 1.3); check(); }
    return moved;
  }
  function check() {
    var target = solvedGrid(s.n);
    if (s.g.every(function (v, i) { return v === target[i]; })) { s.won = true; K.sfx("win"); setTimeout(function () { K.over(Math.max(100, BASE[s.n] - s.moves * 8 - Math.floor(s.time) * 2), { win: true, msg: s.moves + " moves" }); }, 700); }
  }
  var game = {
    title: "Slide 15", size: [W, H], bg: ["#3a2a5c", "#1a1230"], accent: "#ffd166",
    how: "Tap a tile next to the gap, or use the arrow keys.",
    modes: [{ id: 3, label: "3 × 3" }, { id: 4, label: "4 × 4" }, { id: 5, label: "5 × 5" }],
    init: function (mode) {
      s = { n: Number(mode) || 4, moves: 0, time: 0, won: false, anim: {} };
      s.g = solvedGrid(s.n);
      var last = -1;
      for (var k = 0; k < s.n * s.n * 40; k++) {
        var e = s.g.indexOf(0), opts = [e - 1, e + 1, e - s.n, e + s.n].filter(function (i) { return i >= 0 && i < s.n * s.n && (Math.floor(i / s.n) === Math.floor(e / s.n) || i % s.n === e % s.n) && i !== last; });
        var pick = K.pick(opts); last = e; slide(pick, false);
      }
      if (s.g[s.n * s.n - 1] !== 0) { /* fine: gap can be anywhere */ }
      s.anim = {};
    },
    update: function (dt) { if (!s.won) s.time += dt; for (var k in s.anim) { s.anim[k].t += dt * 9; if (s.anim[k].t >= 1) delete s.anim[k]; } },
    draw: function (c) {
      var n = s.n, cs = BS / n, pic = K.img("picture");
      K.rr(BX - 10, BY - 10, BS + 20, BS + 20, 18, "rgba(0,0,0,.35)");
      s.g.forEach(function (v, i) {
        if (!v) return;
        var r = Math.floor(i / n), cc = i % n, x = BX + cc * cs, y = BY + r * cs, a = s.anim[v];
        if (a) { var fr = Math.floor(a.from / n), fc = a.from % n, t = K.ease(Math.min(1, a.t)); x = K.lerp(BX + fc * cs, x, t); y = K.lerp(BY + fr * cs, y, t); }
        var home = v - 1, hr = Math.floor(home / n), hc = home % n, ok = home === i;
        if (pic) { c.save(); K.rr(x + 3, y + 3, cs - 6, cs - 6, 10); c.clip(); c.drawImage(pic, (hc * pic.width) / n, (hr * pic.height) / n, pic.width / n, pic.height / n, x + 3, y + 3, cs - 6, cs - 6); c.restore(); K.text(String(v), x + 16, y + 18, { size: 14, weight: 900 }); }
        else {
          var col = K.hsl((hr * n + hc) * (300 / (n * n)), 70, ok ? 62 : 52);
          K.rr(x + 3, y + 3, cs - 6, cs - 6, 12, K.grad(x, y, x, y + cs, [K.shade(col.indexOf("#") === 0 ? col : "#888888", 0), col]));
          K.rr(x + 3, y + 3, cs - 6, cs - 6, 12, col, ok ? "#fff" : "rgba(0,0,0,.25)", ok ? 3 : 2);
          K.rr(x + 8, y + 8, cs - 16, (cs - 16) * 0.3, 8, "rgba(255,255,255,.22)");
          K.text(String(v), x + cs / 2, y + cs / 2 + 2, { size: cs * 0.42, weight: 900 });
        }
      });
      K.text("Moves " + s.moves, 40, 70, { size: 22, weight: 900, align: "left" });
      K.text(Math.floor(s.time) + "s", W - 40, 70, { size: 22, weight: 900, align: "right" });
    },
    down: function (x, y) {
      if (s.won) return;
      var cs = BS / s.n, c = Math.floor((x - BX) / cs), r = Math.floor((y - BY) / cs);
      if (r >= 0 && c >= 0 && r < s.n && c < s.n) slide(r * s.n + c);
    },
    key: function (k, d) {
      if (!d || s.won) return;
      var e = s.g.indexOf(0), n = s.n, t = { arrowleft: e + 1, arrowright: e - 1, arrowup: e + n, arrowdown: e - n }[k];
      if (t == null || t < 0 || t >= n * n) return;
      if ((k === "arrowleft" || k === "arrowright") && Math.floor(t / n) !== Math.floor(e / n)) return;
      slide(t);
    },
  };
  K.start(game);
})();
