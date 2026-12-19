(function () {
  var W = 600, H = 720, s;
  var SIZES = { small: [4, 3, 600], medium: [4, 4, 1200], large: [4, 6, 2400] };
  var ICON = ["#ff5c6c", "#ffb347", "#ffd166", "#5ee38b", "#3ccfe0", "#3c7cff", "#b47cff", "#ff6fb5", "#8a5a33", "#1b8a5a", "#6b7280", "#d6283a"];
  function icon(n, cx, cy, r) {
    var col = ICON[n], k = n % 6;
    if (k === 0) K.circle(cx, cy, r, col);
    if (k === 1) K.poly([cx, cy - r, cx + r, cy + r * 0.8, cx - r, cy + r * 0.8], col);
    if (k === 2) K.rr(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, 8, col);
    if (k === 3) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } K.poly(p, col); }
    if (k === 4) { K.circle(cx - r * 0.35, cy - r * 0.2, r * 0.5, col); K.circle(cx + r * 0.35, cy - r * 0.2, r * 0.5, col); K.poly([cx - r * 0.82, cy, cx + r * 0.82, cy, cx, cy + r], col); }
    if (k === 5) K.poly([cx, cy - r, cx + r * 0.8, cy, cx, cy + r, cx - r * 0.8, cy], col);
    if (n >= 6) K.circle(cx, cy, r * 0.28, "#fff");
  }
  function geo() { var cols = s.cols, rows = s.rows, cw = Math.min(130, (W - 40) / cols - 12), ch = Math.min(cw * 1.3, (H - 170) / rows - 12); return { cw: cw, ch: ch, x: (W - cols * (cw + 12) + 12) / 2, y: 120 + (H - 150 - rows * (ch + 12)) / 2 }; }
  var game = {
    title: "Memory Match", size: [W, H], bg: ["#2a4a7a", "#142540"], accent: "#ffd166",
    how: "Flip two cards at a time and find every pair.",
    modes: [{ id: "small", label: "6 pairs" }, { id: "medium", label: "8 pairs" }, { id: "large", label: "12 pairs" }],
    init: function (mode) {
      s = { mode: mode || "small", flips: 0, open: [], wait: 0, matched: 0, time: 0 };
      var sz = SIZES[s.mode]; s.cols = sz[0]; s.rows = sz[1];
      var n = (s.cols * s.rows) / 2, ids = K.shuffle(Array.from({ length: 12 }, function (_, i) { return i; })).slice(0, n), deck = [];
      ids.forEach(function (id) { deck.push({ id: id, up: false, done: false, flip: 0 }, { id: id, up: false, done: false, flip: 0 }); });
      s.cards = K.shuffle(deck);
      if (K.thumb) { s.cards[1].up = s.cards[1].flip = 1; s.cards[5].up = s.cards[5].flip = 1; }
    },
    update: function (dt) {
      s.time += dt;
      s.cards.forEach(function (cd) { cd.flip += ((cd.up || cd.done ? 1 : 0) - cd.flip) * Math.min(1, dt * 14); });
      if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { s.open.forEach(function (cd) { cd.up = false; }); s.open = []; } }
    },
    draw: function (c) {
      var g = geo();
      s.cards.forEach(function (cd, i) {
        var x = g.x + (i % s.cols) * (g.cw + 12), y = g.y + Math.floor(i / s.cols) * (g.ch + 12), f = cd.flip, sx = Math.abs(Math.cos(f * Math.PI));
        var showFace = f > 0.5;
        c.save(); c.translate(x + g.cw / 2, y + g.ch / 2); c.scale(Math.max(0.02, sx), 1);
        if (showFace) {
          K.rr(-g.cw / 2, -g.ch / 2, g.cw, g.ch, 12, cd.done ? "#e6fbef" : "#fffdf8", cd.done ? "#5ee38b" : "#d8d2c4", 3);
          if (!K.spr("face-" + (cd.id + 1), 0, 0, g.cw * 0.8, g.cw * 0.8)) icon(cd.id, 0, 0, g.cw * 0.3);
        } else if (!K.spr("card-back", 0, 0, g.cw, g.ch)) {
          K.rr(-g.cw / 2, -g.ch / 2, g.cw, g.ch, 12, K.grad(0, -g.ch / 2, 0, g.ch / 2, ["#ff8a5c", "#e0507a"]), "#fff", 3);
          K.circle(0, 0, g.cw * 0.22, "rgba(255,255,255,.25)"); K.text("?", 0, 2, { size: g.cw * 0.3, weight: 900, color: "rgba(255,255,255,.85)", shadow: false });
        }
        c.restore();
      });
      K.text("Flips " + s.flips, 30, 50, { size: 22, weight: 900, align: "left" });
      K.text(s.matched + "/" + s.cards.length / 2 + " pairs", W / 2, 50, { size: 20 });
      K.text(Math.floor(s.time) + "s", W - 70, 50, { size: 20, align: "right" });
    },
    down: function (x, y) {
      if (s.wait > 0) return;
      var g = geo();
      s.cards.forEach(function (cd, i) {
        var cx = g.x + (i % s.cols) * (g.cw + 12), cy = g.y + Math.floor(i / s.cols) * (g.ch + 12);
        if (x < cx || x > cx + g.cw || y < cy || y > cy + g.ch || cd.up || cd.done || s.open.length >= 2) return;
        cd.up = true; s.open.push(cd); s.flips++; K.sfx("swish", 1.6);
        if (s.open.length === 2) {
          if (s.open[0].id === s.open[1].id) {
            s.open.forEach(function (q) { q.done = true; }); s.open = []; s.matched++; K.sfx("coin");
            if (s.matched === s.cards.length / 2) {
              var n = s.cards.length / 2, perfect = n * 2;
              K.sfx("win"); setTimeout(function () { K.over(Math.max(50, SIZES[s.mode][2] - (s.flips - perfect) * 15 - Math.floor(s.time) * 2), { win: true, msg: s.flips + " flips" }); }, 500);
            }
          } else s.wait = 0.8;
        }
      });
    },
  };
  K.start(game);
})();
