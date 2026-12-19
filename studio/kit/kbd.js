/* On-screen QWERTY keyboard for word games. Kbd.draw(y, w, colors) lays it out; Kbd.hit(x, y) returns "a".."z", "enter", "back" or null. */
(function () {
  var ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"], keys = [];
  window.Kbd = {
    draw: function (top, colors, h) {
      keys = []; h = h || 54;
      var W = K.W, gap = 6, kw = (W - 16 - gap * 9) / 10;
      ROWS.forEach(function (row, r) {
        var y = top + r * (h + 8), extra = r === 2 ? kw * 1.5 + gap : 0, total = row.length * kw + (row.length - 1) * gap + (r === 2 ? (kw * 1.5 + gap) * 2 : 0), x = (W - total) / 2;
        if (r === 2) { keys.push({ k: "enter", x: x, y: y, w: kw * 1.5, h: h }); x += kw * 1.5 + gap; }
        for (var i = 0; i < row.length; i++) { keys.push({ k: row[i], x: x, y: y, w: kw, h: h }); x += kw + gap; }
        if (r === 2) keys.push({ k: "back", x: x, y: y, w: kw * 1.5, h: h });
        void extra;
      });
      keys.forEach(function (b) {
        var set = colors && colors[b.k], col = set || Kbd.key || "rgba(255,255,255,.16)";
        K.rr(b.x, b.y, b.w, b.h, 8, col);
        K.text(b.k === "enter" ? "Enter" : b.k === "back" ? "⌫" : b.k.toUpperCase(), b.x + b.w / 2, b.y + b.h / 2 + 1, { size: b.k.length > 1 ? 14 : 20, weight: 800, shadow: false, color: set ? "#fff" : Kbd.ink || "#fff" });
      });
    },
    hit: function (x, y) { for (var i = 0; i < keys.length; i++) if (K.hit(keys[i], x, y)) return keys[i].k; return null; },
  };
})();
