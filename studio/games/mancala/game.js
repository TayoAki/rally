(function () {
  // Pits 0-5 are player 1 (bottom, left→right), 6 is player 1's store, 7-12 player 2 (top, right→left), 13 player 2's store.
  var W = 720, H = 480, BY = 120, BH = 300, s;
  function pitPos(i) {
    if (i === 6) return { x: W - 62, y: BY + BH / 2, store: true };
    if (i === 13) return { x: 62, y: BY + BH / 2, store: true };
    if (i < 6) return { x: 165 + i * 78, y: BY + BH - 70 };
    return { x: 165 + (12 - i) * 78, y: BY + 70 };
  }
  function sow(b, i, p) {
    var n = b[i]; b[i] = 0; var j = i, skip = p === 1 ? 13 : 6;
    while (n > 0) { j = (j + 1) % 14; if (j === skip) continue; b[j]++; n--; }
    var own = p === 1 ? j < 6 : j > 6 && j < 13, store = p === 1 ? 6 : 13;
    if (own && b[j] === 1 && b[12 - j] > 0) { b[store] += b[12 - j] + 1; b[j] = 0; b[12 - j] = 0; }
    return { last: j, again: j === store };
  }
  function over(b) { var a = 0, c = 0; for (var i = 0; i < 6; i++) { a += b[i]; c += b[7 + i]; } return a === 0 || c === 0; }
  function finish(b) { for (var i = 0; i < 6; i++) { b[6] += b[i]; b[i] = 0; b[13] += b[7 + i]; b[7 + i] = 0; } }
  function legal(b, p) { var out = []; for (var i = 0; i < 6; i++) { var k = p === 1 ? i : 7 + i; if (b[k]) out.push(k); } return out; }
  function search(b, p, d, a, bt) {
    if (over(b) || d === 0) { var c = b.slice(); if (over(c)) finish(c); return (c[13] - c[6]) * (p === 2 ? 1 : -1); }
    var best = -1e9, ms = legal(b, p);
    for (var i = 0; i < ms.length; i++) { var c2 = b.slice(), r = sow(c2, ms[i], p), v = r.again ? search(c2, p, d - 1, a, bt) : -search(c2, 3 - p, d - 1, -bt, -a); if (v > best) best = v; if (v > a) a = v; if (a >= bt) break; }
    return best;
  }
  function cpu() { var best = -1e9, pick = null; legal(s.b, 2).forEach(function (m) { var c = s.b.slice(), r = sow(c, m, 2), v = (r.again ? search(c, 2, 6, -1e9, 1e9) : -search(c, 1, 6, -1e9, 1e9)) + K.rand(0, 0.5); if (v > best) { best = v; pick = m; } }); return pick; }
  function play(i) {
    var before = s.b.slice(), r = sow(s.b, i, s.turn); s.anim = 0.35; K.sfx("place", 0.8 + Math.random() * 0.4);
    if (before[6] + before[13] + 1 < s.b[6] + s.b[13] && !r.again) { K.sfx("coin"); K.pop("Capture!", pitPos(s.turn === 1 ? 6 : 13).x, BY - 10, "#ffd23d", 22); }
    s.lastPit = r.last;
    if (over(s.b)) { finish(s.b); s.done = true; var cpuMode = K.mode === "cpu", a = s.b[6], b = s.b[13];
      K.sfx(a >= b || !cpuMode ? "win" : "lose");
      setTimeout(function () { K.over(cpuMode ? (a > b ? 500 + (a - b) * 20 : a === b ? 200 : 0) : 0, { win: cpuMode && a > b, final: true, msg: a === b ? "Draw " + a + "–" + b : (a > b ? (cpuMode ? "You win " : "Player 1 wins ") : (cpuMode ? "Computer wins " : "Player 2 wins ")) + Math.max(a, b) + "–" + Math.min(a, b) }); }, 1300); return; }
    if (!r.again) s.turn = 3 - s.turn; else s.msg = { t: 1, m: "Extra turn!" };
    if (K.mode === "cpu" && s.turn === 2) s.think = 0.8;
  }
  var game = {
    title: "Mancala", size: [W, H], bg: ["#3b2a20", "#1c130e"], accent: "#e8b04b",
    how: "Pick up a pit and sow one stone into each pit around the board. Land in your store for another turn.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () { s = { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: 1, done: false, think: 0, anim: 0, msg: null, lastPit: -1 }; if (K.thumb) s.b = [3, 0, 6, 5, 5, 1, 4, 5, 5, 5, 0, 6, 1, 2]; },
    update: function (dt) { s.anim = Math.max(0, s.anim - dt); if (s.msg) { s.msg.t -= dt; if (s.msg.t <= 0) s.msg = null; } if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) { var m = cpu(); if (m != null) play(m); } } },
    draw: function (c) {
      if (!K.spr("board", W / 2, BY + BH / 2, W - 20, BH + 20)) K.rr(10, BY - 10, W - 20, BH + 20, 60, "#a8692f", "#6b3e17", 5);
      for (var i = 0; i < 14; i++) {
        var p = pitPos(i), active = !s.done && ((s.turn === 1 && i < 6) || (s.turn === 2 && i > 6 && i < 13 && K.mode === "pvp")) && s.b[i];
        if (p.store) K.rr(p.x - 40, p.y - 120, 80, 240, 40, "rgba(60,30,10,.45)", null); else K.circle(p.x, p.y, 38, active ? "rgba(255,220,120,.25)" : "rgba(60,30,10,.45)", i === s.lastPit ? "#ffd23d" : null, 3);
        var n = s.b[i];
        for (var k = 0; k < Math.min(n, 36); k++) {
          var sx, sy;
          if (p.store) { sx = p.x + ((k % 3) - 1) * 20 + (Math.floor(k / 3) % 2) * 6; sy = p.y + 95 - Math.floor(k / 3) * 16; }
          else { var a = k * 2.4, rr = k ? 8 * Math.sqrt(k) : 0; sx = p.x + Math.cos(a) * Math.min(28, rr); sy = p.y + Math.sin(a) * Math.min(28, rr); }
          if (!K.spr("stone", sx, sy, 18, 18)) K.ball(sx, sy, 8, K.hsl((i * 47 + k * 83) % 360, 60, 62));
        }
        K.text(String(n), p.x, p.store ? p.y + (i === 6 ? 140 : -140) : p.y + (i < 6 ? 54 : -54), { size: 20, weight: 900 });
      }
      var tl = K.mode === "cpu" ? (s.turn === 1 ? "Your turn — bottom row" : "Computer…") : "Player " + s.turn + "'s turn — " + (s.turn === 1 ? "bottom" : "top") + " row";
      if (!s.done) K.text(tl, W / 2, 50, { size: 22, weight: 800 });
      K.text(K.mode === "cpu" ? "You" : "P1", W - 70, BY + BH + 40, { size: 16, color: "#e8b04b" }); K.text(K.mode === "cpu" ? "CPU" : "P2", 70, BY - 40, { size: 16, color: "#e8b04b" });
      if (s.msg) K.text(s.msg.m, W / 2, BY + BH / 2, { size: 26, weight: 900, color: "#ffd23d", stroke: "#3b2a20", lw: 6 });
    },
    down: function (x, y) {
      if (s.done || (K.mode === "cpu" && s.turn === 2)) return;
      for (var i = 0; i < 13; i++) { if (i === 6) continue; var p = pitPos(i); if (K.dist(x, y, p.x, p.y) < 42) { var own = s.turn === 1 ? i < 6 : i > 6; if (own && s.b[i]) play(i); else K.sfx("bad"); return; } }
    },
  };
  K.start(game);
})();
