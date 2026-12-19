(function () {
  var W = 540, H = 720, LIVES = 6, s;
  var BAL = ["#ff4d5e", "#ffb347", "#ffd23d", "#3fd46a", "#3c8cff", "#b47cff"];
  function next() {
    var themes = Object.keys(WORDS.themes), t = K.pick(themes);
    s.theme = t; s.word = K.pick(WORDS.themes[t]); s.guessed = {}; s.wrong = 0; s.solved = false; s.pops = [];
  }
  function guess(ch) {
    if (s.solved || s.guessed[ch] || !/^[a-z]$/.test(ch) || s.dead) return;
    s.guessed[ch] = true;
    if (s.word.indexOf(ch) >= 0) {
      K.sfx("coin", 1.2);
      if (s.word.split("").every(function (c) { return s.guessed[c]; })) {
        s.solved = true; var pts = 50 + (LIVES - s.wrong) * 20 + s.word.length * 5; s.score += pts; s.streak++; K.sfx("win"); K.pop("+" + pts, W / 2, 330, "#3fd46a", 30);
        setTimeout(next, 1100);
      }
    } else {
      s.wrong++; K.sfx("pop", 0.6); s.pops.push({ i: LIVES - s.wrong, t: 0.4 });
      if (s.wrong >= LIVES) { s.dead = true; K.sfx("lose"); setTimeout(function () { K.over(s.score, { msg: "It was " + s.word.toUpperCase() }); }, 1400); }
    }
  }
  var game = {
    title: "Letter Guess", size: [W, H], bg: ["#9ed8ff", "#e6f6ff"], accent: "#ff4d5e", typing: true,
    how: "Guess the word one letter at a time before all your balloons pop.",
    init: function () { s = { score: 0, streak: 0, dead: false }; next(); if (K.thumb) "aeiost".split("").forEach(function (c) { s.guessed[c] = true; }); },
    update: function (dt) { s.pops.forEach(function (p) { p.t -= dt; }); },
    draw: function (c) {
      var bx = W / 2, by = 260, sink = s.wrong * 12;
      for (var i = 0; i < LIVES; i++) {
        var a = -Math.PI / 2 + (i - (LIVES - 1) / 2) * 0.32, x = bx + Math.cos(a) * 150, y = by - 70 + Math.sin(a) * 60 + sink + Math.sin(K.t * 2 + i) * 4;
        var alive = i < LIVES - s.wrong, pop = s.pops.find(function (p) { return p.i === i && p.t > 0; });
        if (alive) {
          c.strokeStyle = "rgba(80,80,80,.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 30); c.lineTo(bx, by + 60 + sink); c.stroke();
          if (!K.spr("balloon", x, y, 52, 66)) { K.ball(x, y, 26, BAL[i]); K.poly([x - 5, y + 28, x + 5, y + 28, x, y + 34], K.shade(BAL[i], -0.3)); }
          else { c.globalCompositeOperation = "multiply"; K.circle(x, y - 4, 24, BAL[i]); c.globalCompositeOperation = "source-over"; }
        } else if (pop) K.burst(x, y, BAL[i], 2, 120, 3);
      }
      if (!K.spr("basket", bx, by + 80 + sink, 110, 74)) { K.rr(bx - 46, by + 56 + sink, 92, 56, 10, "#c48a55", "#8a5a33", 3); K.line(bx - 46, by + 74 + sink, bx + 46, by + 74 + sink, "#8a5a33", 2); K.circle(bx, by + 44 + sink, 14, "#ffcf9e"); }
      K.text(s.theme, W / 2, 50, { size: 18, weight: 800, color: "#1b3f99", shadow: false });
      var letters = s.word.split(""), lw = Math.min(42, (W - 40) / letters.length);
      letters.forEach(function (ch, i) {
        var x = W / 2 - (letters.length * lw) / 2 + i * lw + lw / 2, y = 450;
        K.line(x - lw * 0.38, y + 20, x + lw * 0.38, y + 20, "#1b3f99", 3);
        if (s.guessed[ch] || s.dead) K.text(ch.toUpperCase(), x, y, { size: 30, weight: 900, color: s.guessed[ch] ? "#1b3f99" : "#d6283a", shadow: false });
      });
      var colors = {}; Object.keys(s.guessed).forEach(function (k) { colors[k] = s.word.indexOf(k) >= 0 ? "#3fae5f" : "#8a92a6"; });
      Kbd.draw(H - 200, colors);
      K.text(String(s.score), 24, 90, { size: 24, weight: 900, align: "left", color: "#1b3f99", shadow: false });
    },
    down: function (x, y) { var k = Kbd.hit(x, y); if (k && k.length === 1) guess(k); },
    key: function (k, d) { if (d) guess(k); },
  };
  Kbd.key = "#ffffff"; Kbd.ink = "#1b3f99";
  K.start(game);
})();
