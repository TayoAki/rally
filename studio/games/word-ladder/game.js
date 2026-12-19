(function () {
  var W = 540, H = 720, s, graph = null, LEN = 4;
  function build() {
    var words = WORDS.ofLength(LEN), set = {}, buckets = {};
    words.forEach(function (w) { set[w] = 1; for (var i = 0; i < LEN; i++) { var k = w.slice(0, i) + "_" + w.slice(i + 1); (buckets[k] = buckets[k] || []).push(w); } });
    graph = { words: words, nb: function (w) { var out = []; for (var i = 0; i < LEN; i++) (buckets[w.slice(0, i) + "_" + w.slice(i + 1)] || []).forEach(function (x) { if (x !== w) out.push(x); }); return out; } };
  }
  function bfs(a) { var d = {}, prev = {}, q = [a]; d[a] = 0; while (q.length) { var w = q.shift(); graph.nb(w).forEach(function (x) { if (d[x] == null) { d[x] = d[w] + 1; prev[x] = w; q.push(x); } }); } return { d: d, prev: prev }; }
  function puzzle() {
    var want = Math.min(6, 3 + Math.floor(s.level / 2));
    for (var t = 0; t < 200; t++) {
      var a = K.pick(graph.words), r = bfs(a), far = Object.keys(r.d).filter(function (w) { return r.d[w] === want; });
      if (!far.length) far = Object.keys(r.d).filter(function (w) { return r.d[w] >= 3; });
      if (far.length) { var b = K.pick(far), path = [b]; while (path[0] !== a) path.unshift(r.prev[path[0]]); return { a: a, b: b, par: r.d[b], path: path }; }
    }
  }
  function next() { s.level++; var p = puzzle(); s.start = p.a; s.goal = p.b; s.par = p.par; s.sol = p.path; s.chain = [p.a]; s.cur = p.a.split(""); s.sel = -1; s.hints = 0; }
  function commit(w) {
    var last = s.chain[s.chain.length - 1], diff = 0;
    for (var i = 0; i < LEN; i++) if (w[i] !== last[i]) diff++;
    if (diff !== 1) { s.flash = { t: 0.8, m: "Change exactly one letter", c: "#ff7a85" }; K.sfx("bad"); s.cur = last.split(""); return; }
    if (!WORDS.isWord(w)) { s.flash = { t: 0.8, m: "Not a word", c: "#ff7a85" }; K.sfx("bad"); s.cur = last.split(""); return; }
    s.chain.push(w); K.sfx("place", 1.2);
    if (w === s.goal) {
      var steps = s.chain.length - 1, p = Math.max(50, 300 - (steps - s.par) * 40 - s.hints * 60); s.score += p;
      K.pop("+" + p, W / 2, 300, "#7dffa1", 30); K.sfx("win"); s.flash = { t: 1.2, m: steps === s.par ? "Perfect ladder!" : "Solved in " + steps, c: "#7dffa1" };
      s.timeLeft += 20; setTimeout(next, 900);
    }
  }
  var ROWY = 410, CW = 80;
  function slots() { var x0 = (W - LEN * CW - (LEN - 1) * 10) / 2; return s.cur.map(function (ch, i) { return { x: x0 + i * (CW + 10), y: ROWY, w: CW, h: 70, i: i }; }); }
  var HINT = { x: 16, y: 70, w: 96, h: 40 }, UNDO = { x: W - 112, y: 70, w: 96, h: 40 };
  var game = {
    title: "Word Ladder", size: [W, H], bg: ["#f6e7c8", "#e9cfa0"], accent: "#b5562b", typing: true,
    how: "Change one letter at a time to climb from the start word to the goal.",
    init: function () { if (!graph) build(); s = { level: 0, score: 0, timeLeft: 120, flash: null }; next(); },
    cont: function () { s.timeLeft = 45; },
    update: function (dt) { if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; } if (K.thumb) return; s.timeLeft -= dt; if (s.timeLeft <= 0) { s.timeLeft = 0; K.over(s.score, { msg: (s.level - 1) + " ladders climbed" }); } },
    draw: function (c) {
      K.text(String(s.score), 24, 34, { size: 26, weight: 900, align: "left", color: "#5a2a12", shadow: false });
      K.text(Math.ceil(s.timeLeft) + "s", W - 60, 34, { size: 20, align: "right", color: s.timeLeft < 15 ? "#c22" : "#5a2a12", shadow: false });
      K.text("Ladder " + s.level + "  ·  par " + s.par, W / 2, 34, { size: 16, color: "#8a5a3a", shadow: false });
      K.rr(W / 2 - 110, 64, 220, 50, 12, "#b5562b"); K.text("GOAL  " + s.goal.toUpperCase(), W / 2, 90, { size: 24, weight: 900, shadow: false });
      c.strokeStyle = "#8a5a3a"; c.lineWidth = 6; K.line(W / 2 - 130, 124, W / 2 - 130, 395, "#8a5a3a", 6); K.line(W / 2 + 130, 124, W / 2 + 130, 395, "#8a5a3a", 6);
      var shown = s.chain.slice(-5);
      shown.forEach(function (w, i) {
        var y = 360 - (shown.length - 1 - i) * 50;
        K.line(W / 2 - 130, y + 20, W / 2 + 130, y + 20, "#a8754f", 4);
        K.text(w.toUpperCase(), W / 2, y, { size: 26, weight: 900, color: i === shown.length - 1 ? "#5a2a12" : "#8a5a3a", shadow: false });
      });
      slots().forEach(function (sl) {
        var on = sl.i === s.sel;
        K.rr(sl.x, sl.y, sl.w, sl.h, 14, on ? "#ffe6a8" : "#fffaf0", on ? "#b5562b" : "#d8b98f", 4);
        K.text(s.cur[sl.i].toUpperCase(), sl.x + sl.w / 2, sl.y + sl.h / 2 + 3, { size: 44, weight: 900, color: "#5a2a12", shadow: false });
      });
      K.text(s.sel >= 0 ? "Pick the new letter" : "Tap a letter to change it", W / 2, 496, { size: 14, color: "#8a5a3a", shadow: false });
      K.button("Hint", HINT.x, HINT.y, HINT.w, HINT.h, { size: 15 }); K.button("Undo", UNDO.x, UNDO.y, UNDO.w, UNDO.h, { size: 15 }); Kbd.draw(516, null, 56);
      if (s.flash) K.text(s.flash.m, W / 2, 140, { size: 20, weight: 900, color: s.flash.c, stroke: "#fff8e8", lw: 5, shadow: false });
    },
    down: function (x, y) {
      var sl = slots().find(function (t) { return K.hit(t, x, y); });
      if (sl) { s.sel = sl.i; K.sfx("click"); return; }
      var kk = Kbd.hit(x, y);
      if (kk) { if (kk === "enter") return commit(s.cur.join("")); if (kk === "back") { s.sel = -1; s.cur = s.chain[s.chain.length - 1].split(""); return; } if (s.sel >= 0) { this.key(kk, true); } else { s.flash = { t: 0.9, m: "Tap a letter above first", c: "#b5562b" }; } return; }
      if (K.hit(UNDO, x, y)) { if (s.chain.length > 1) s.chain.pop(); s.cur = s.chain[s.chain.length - 1].split(""); s.sel = -1; return; }
      if (K.hit(HINT, x, y)) {
        var last = s.chain[s.chain.length - 1], r = bfs(s.goal), best = graph.nb(last).filter(function (w) { return r.d[w] != null; }).sort(function (a, b) { return r.d[a] - r.d[b]; })[0];
        if (best) { s.hints++; for (var i = 0; i < LEN; i++) if (best[i] !== last[i]) s.sel = i; s.flash = { t: 1.5, m: "Try changing letter " + (s.sel + 1) + " to " + best[s.sel].toUpperCase(), c: "#b5562b" }; }
        return;
      }
    },
    key: function (k, d) {
      if (!d) return;
      if (k === "enter") return commit(s.cur.join(""));
      if (k === "arrowleft") s.sel = Math.max(0, s.sel - 1); else if (k === "arrowright") s.sel = Math.min(LEN - 1, s.sel + 1);
      else if (/^[a-z]$/.test(k)) {
        var last = s.chain[s.chain.length - 1];
        if (s.sel >= 0) { s.cur = last.split(""); s.cur[s.sel] = k; s.sel = -1; commit(s.cur.join("")); }
        else { s.typed = ((s.typed || "") + k).slice(-LEN); if (s.typed.length === LEN) { s.cur = s.typed.split(""); s.typed = ""; commit(s.cur.join("")); } }
      }
    },
  };
  Kbd.key = "#fffaf0"; Kbd.ink = "#5a2a12";
  K.start(game);
})();
