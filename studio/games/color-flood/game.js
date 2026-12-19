(function () {
  var W = 540, H = 720, N = 14, CS = 34, GX = (W - N * CS) / 2, GY = 110, MAXM = 25, s;
  var COL = ["#ff4d5e", "#3c8cff", "#3fd46a", "#ffd23d", "#b47cff", "#ff9f45"];
  function region() { var t = s.g[0], seen = {}, q = [0]; seen[0] = 1; while (q.length) { var i = q.pop(), r = Math.floor(i / N), c = i % N; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var r2 = r + d[0], c2 = c + d[1], k = r2 * N + c2; if (r2 >= 0 && c2 >= 0 && r2 < N && c2 < N && !seen[k] && s.g[k] === t) { seen[k] = 1; q.push(k); } }); } return seen; }
  function pick(col) {
    if (col === s.g[0] || s.done) return;
    var reg = region(); for (var k in reg) { s.g[k] = col; s.wave[k] = 0.25; }
    s.moves++; K.sfx("pop", 0.8 + Object.keys(region()).length / (N * N) * 0.8);
    var size = Object.keys(region()).length;
    if (size === N * N) { s.done = true; K.sfx("win"); setTimeout(function () { K.over(500 + (MAXM - s.moves) * 50, { win: true, msg: "Flooded in " + s.moves + " moves!" }); }, 600); }
    else if (s.moves >= MAXM) { s.done = true; K.sfx("lose"); setTimeout(function () { K.over(Math.floor((size / (N * N)) * 300), { msg: Math.round((size / (N * N)) * 100) + "% flooded" }); }, 600); }
  }
  var BTN = COL.map(function (c, i) { return { i: i, x: 30 + i * 82, y: 620, w: 70, h: 70 }; });
  var game = {
    title: "Color Flood", size: [W, H], bg: ["#232847", "#111426"], accent: "#3fd46a",
    how: "Change the top-left colour to swallow its neighbours. Fill the board in 25 moves.",
    init: function () { s = { g: [], moves: 0, wave: {}, done: false }; for (var i = 0; i < N * N; i++) s.g.push(K.ri(0, 5)); },
    update: function (dt) { for (var k in s.wave) { s.wave[k] -= dt; if (s.wave[k] <= 0) delete s.wave[k]; } },
    draw: function (c) {
      var reg = region();
      for (var i = 0; i < N * N; i++) {
        var x = GX + (i % N) * CS, y = GY + Math.floor(i / N) * CS, w = s.wave[i] ? 1 - s.wave[i] * 2 : 1;
        K.rr(x + 1 + (1 - w) * 6, y + 1 + (1 - w) * 6, (CS - 2) * w, (CS - 2) * w, 5, COL[s.g[i]]);
        if (reg[i]) K.rr(x + 1, y + 1, CS - 2, CS - 2, 5, "rgba(255,255,255,.12)");
      }
      BTN.forEach(function (b) { K.ball(b.x + b.w / 2, b.y + b.h / 2, 30, COL[b.i]); if (b.i === s.g[0]) K.circle(b.x + b.w / 2, b.y + b.h / 2, 36, null, "#fff", 3); });
      K.text(s.moves + " / " + MAXM + " moves", W / 2, 50, { size: 24, weight: 900, color: s.moves > MAXM - 5 ? "#ff8a8a" : "#fff" });
      K.text(Math.round((Object.keys(reg).length / (N * N)) * 100) + "%", W - 40, 50, { size: 18, align: "right", color: "#5ee38b" });
    },
    down: function (x, y) {
      BTN.forEach(function (b) { if (K.hit(b, x, y)) pick(b.i); });
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS);
      if (r >= 0 && c >= 0 && r < N && c < N) pick(s.g[r * N + c]);
    },
    key: function (k, d) { var n = Number(k); if (d && n >= 1 && n <= 6) pick(n - 1); },
  };
  K.start(game);
})();
