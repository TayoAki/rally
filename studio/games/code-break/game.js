(function () {
  var W = 540, H = 720, SLOTS = 4, ROWS = 10, s;
  var COL = ["#ff4d5e", "#3c8cff", "#3fd46a", "#ffd23d", "#b47cff", "#ff9f45"];
  function score(guess) {
    var exact = 0, color = 0, a = [], b = [];
    guess.forEach(function (g, i) { if (g === s.code[i]) exact++; else { a.push(g); b.push(s.code[i]); } });
    a.forEach(function (g) { var k = b.indexOf(g); if (k >= 0) { color++; b.splice(k, 1); } });
    return [exact, color];
  }
  var PAL = COL.map(function (c, i) { return { i: i, x: 40 + i * 78, y: 620, w: 64, h: 64 }; });
  var CHECK = { x: W / 2 - 110, y: 560, w: 100, h: 44 }, CLEAR = { x: W / 2 + 10, y: 560, w: 100, h: 44 };
  var game = {
    title: "Code Break", size: [W, H], bg: ["#3a2a1f", "#1a120c"], accent: "#ffd23d",
    how: "Guess the 4-colour code in 10 tries. ● right colour and spot, ○ right colour only.",
    init: function () { s = { code: [0, 1, 2, 3].map(function () { return K.ri(0, 5); }), rows: [], cur: [], done: false }; if (K.thumb) { s.rows = [{ g: [0, 1, 2, 3], f: [1, 1] }, { g: [0, 4, 1, 5], f: [2, 0] }]; s.cur = [0, 4]; } },
    update: function () {},
    draw: function (c) {
      var rowH = 46, top = 70;
      K.rr(30, top - 10, W - 60, ROWS * rowH + 10, 16, "rgba(0,0,0,.3)");
      for (var r = 0; r < ROWS; r++) {
        var y = top + r * rowH + rowH / 2 - 2, row = s.rows[r], active = r === s.rows.length && !s.done;
        if (active) K.rr(36, y - rowH / 2 + 2, W - 72, rowH - 4, 12, "rgba(255,210,61,.12)");
        K.text(String(r + 1), 56, y, { size: 13, color: "rgba(255,255,255,.4)" });
        for (var k = 0; k < SLOTS; k++) {
          var v = row ? row.g[k] : active ? s.cur[k] : null, x = 110 + k * 66;
          if (v == null) K.circle(x, y, 9, "rgba(255,255,255,.12)"); else K.ball(x, y, 17, COL[v]);
        }
        if (row) { var pegs = []; for (var e = 0; e < row.f[0]; e++) pegs.push("#1b1f2a"); for (var w = 0; w < row.f[1]; w++) pegs.push("#f4f4f4"); while (pegs.length < 4) pegs.push(null); pegs.forEach(function (p, i) { var px = 410 + (i % 2) * 20, py = y - 9 + Math.floor(i / 2) * 18; if (p) K.circle(px, py, 7, p, "rgba(0,0,0,.4)", 1); else K.circle(px, py, 3, "rgba(255,255,255,.15)"); }); }
      }
      if (s.done) { K.text("Code:", 110, 545, { size: 16, color: "rgba(255,255,255,.8)", align: "left" }); s.code.forEach(function (v, i) { K.ball(190 + i * 56, 545, 18, COL[v]); }); }
      else { K.button("Check", CHECK.x, CHECK.y, CHECK.w, CHECK.h, { size: 17, fill: s.cur.length === SLOTS ? "#3fd46a" : "rgba(255,255,255,.12)" }); K.button("Clear", CLEAR.x, CLEAR.y, CLEAR.w, CLEAR.h, { size: 17, fill: "rgba(255,255,255,.12)" }); }
      PAL.forEach(function (p) { K.ball(p.x + p.w / 2, p.y + p.h / 2, 26, COL[p.i]); });
      K.text("Guess " + Math.min(s.rows.length + 1, ROWS) + " of " + ROWS, W / 2, 36, { size: 18, weight: 800 });
    },
    down: function (x, y) {
      if (s.done) return;
      PAL.forEach(function (p) { if (K.hit(p, x, y) && s.cur.length < SLOTS) { s.cur.push(p.i); K.sfx("place", 1 + p.i * 0.05); } });
      if (K.hit(CLEAR, x, y)) { s.cur = []; K.sfx("click"); }
      var top = 70, r = s.rows.length, rowY = top + r * 46;
      if (y > rowY && y < rowY + 46) for (var k = 0; k < SLOTS; k++) if (Math.abs(x - (110 + k * 66)) < 24 && s.cur[k] != null) { s.cur.splice(k, 1); K.sfx("click"); }
      if (K.hit(CHECK, x, y) && s.cur.length === SLOTS) {
        var f = score(s.cur); s.rows.push({ g: s.cur.slice(), f: f }); s.cur = [];
        if (f[0] === SLOTS) { s.done = true; K.sfx("win"); setTimeout(function () { K.over((ROWS + 1 - s.rows.length) * 100, { win: true, msg: "Cracked in " + s.rows.length + "!" }); }, 800); }
        else if (s.rows.length >= ROWS) { s.done = true; K.sfx("lose"); setTimeout(function () { K.over(0, { msg: "Code not cracked" }); }, 1400); }
        else K.sfx("tick");
      }
    },
    key: function (k, d) { if (!d || s.done) return; var n = Number(k); if (n >= 1 && n <= 6 && s.cur.length < SLOTS) s.cur.push(n - 1); if (k === "backspace") s.cur.pop(); if (k === "enter" && s.cur.length === SLOTS) this.down(CHECK.x + 5, CHECK.y + 5); },
  };
  K.start(game);
})();
