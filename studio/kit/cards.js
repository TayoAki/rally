/* Rally card library: a standard 52-card deck, drawing and a few rules helpers for the card games.
 * A card is {s: 0-3 (spades, hearts, diamonds, clubs), r: 1-13 (A..K), up: bool}. */
(function () {
  var SUITS = ["♠", "♥", "♦", "♣"], RANKS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  var C = {
    SUITS: SUITS, RANKS: RANKS,
    red: function (cd) { return cd.s === 1 || cd.s === 2; },
    deck: function (n) {
      var d = [];
      for (var k = 0; k < (n || 1); k++) for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r, up: false, id: k * 52 + s * 13 + r });
      return K.shuffle(d);
    },
    name: function (cd) { return RANKS[cd.r] + SUITS[cd.s]; },
    /** Draw a card with its top-left at x,y. */
    draw: function (cd, x, y, w, h, o) {
      o = o || {};
      var c = K.c, rad = Math.max(4, w * 0.09);
      c.save();
      if (o.lift) { c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 16; c.shadowOffsetY = 8; }
      else { c.shadowColor = "rgba(0,0,0,.3)"; c.shadowBlur = 4; c.shadowOffsetY = 2; }
      if (!cd.up) {
        var bk = K.img("card-back");
        if (bk) { K.rr(x, y, w, h, rad, "#fff"); c.shadowColor = "transparent"; c.save(); K.rr(x, y, w, h, rad); c.clip(); c.drawImage(bk, x, y, w, h); c.restore(); }
        else {
          K.rr(x, y, w, h, rad, "#f4f1ea"); c.shadowColor = "transparent";
          K.rr(x + 3, y + 3, w - 6, h - 6, rad * 0.7, K.grad(x, y, x + w, y + h, ["#2d5bd7", "#1a3a99"]));
          c.save(); K.rr(x + 3, y + 3, w - 6, h - 6, rad * 0.7); c.clip();
          c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2;
          for (var i = -h; i < w + h; i += 9) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + h, y + h); c.stroke(); c.beginPath(); c.moveTo(x + i + h, y); c.lineTo(x + i, y + h); c.stroke(); }
          c.restore();
          K.circle(x + w / 2, y + h / 2, w * 0.16, "rgba(255,255,255,.25)");
        }
        c.restore();
        return;
      }
      var fr = K.img("card-front");
      K.rr(x, y, w, h, rad, o.dim ? "#cfcac0" : "#fffdf8");
      c.shadowColor = "transparent";
      if (fr) { c.save(); K.rr(x, y, w, h, rad); c.clip(); c.drawImage(fr, x, y, w, h); c.restore(); }
      K.rr(x + 0.5, y + 0.5, w - 1, h - 1, rad, null, o.sel ? "#2ed3b7" : "rgba(0,0,0,.18)", o.sel ? 3 : 1);
      var col = C.red(cd) ? "#d6283a" : "#1b1f2a";
      var fs = Math.round(w * 0.27);
      K.text(RANKS[cd.r], x + w * 0.05, y + fs * 0.62, { size: fs, color: col, align: "left", shadow: false, weight: 800 });
      K.text(SUITS[cd.s], x + w * 0.06, y + fs * 1.5, { size: fs * 0.8, color: col, align: "left", shadow: false });
      if (!o.small) {
        if (cd.r > 10) {
          K.rr(x + w * 0.22, y + h * 0.26, w * 0.56, h * 0.56, 6, C.red(cd) ? "rgba(214,40,58,.1)" : "rgba(27,31,42,.08)", col, 1.5);
          K.text(RANKS[cd.r], x + w / 2, y + h * 0.5, { size: w * 0.42, color: col, shadow: false, weight: 900 });
          K.text(SUITS[cd.s], x + w / 2, y + h * 0.7, { size: w * 0.18, color: col, shadow: false });
        } else {
          K.text(SUITS[cd.s], x + w / 2, y + h * 0.56, { size: w * (cd.r === 1 ? 0.62 : 0.44), color: col, shadow: false });
        }
      }
      if (o.dim) K.rr(x, y, w, h, rad, "rgba(0,0,0,.25)");
      c.restore();
    },
    empty: function (x, y, w, h, label) {
      K.rr(x, y, w, h, Math.max(4, w * 0.09), "rgba(255,255,255,.06)", "rgba(255,255,255,.25)", 1.5);
      if (label) K.text(label, x + w / 2, y + h / 2, { size: w * 0.3, color: "rgba(255,255,255,.3)", shadow: false });
    },
    /** Felt table background. */
    table: function () {
      if (K.bgArt("table")) return;
      var c = K.c, g = c.createRadialGradient(K.W / 2, K.H * 0.4, 50, K.W / 2, K.H / 2, K.W * 0.8);
      g.addColorStop(0, "#1f7a4d"); g.addColorStop(1, "#0d3d27");
      c.fillStyle = g; c.fillRect(0, 0, K.W, K.H);
    },
  };
  window.Cards = C;
})();
