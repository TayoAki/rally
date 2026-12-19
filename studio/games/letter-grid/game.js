(function () {
  var W = 540, H = 720, N = 5, CS = 88, GX = (W - N * CS) / 2, GY = 150, TIME = 150, s;
  var DICE = ["aaafrs", "aaeeee", "aafirs", "adennn", "aeeeem", "aeegmu", "aegmnn", "afirsy", "bjkqxz", "ccenst", "ceiilt", "ceilpt", "ceipst", "ddhnot", "dhhlor", "dhlnor", "dhlnor", "eiiitt", "emottt", "ensssu", "fiprsy", "gorrvw", "iprrry", "nootuw", "ooottu"];
  function roll() { return K.shuffle(DICE).map(function (d) { var ch = d[K.ri(0, 5)]; return ch === "q" ? "qu" : ch; }); }
  function solve(g) {
    var out = {}, list = WORDS.common.filter(function (w) { return w.length >= 3 && w.length <= 10; });
    function find(w, idx, used, pos) {
      if (pos >= w.length) return true;
      var r = Math.floor(idx / N), c = idx % N;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var rr = r + dr, cc = c + dc, j = rr * N + cc;
        if ((dr || dc) && rr >= 0 && cc >= 0 && rr < N && cc < N && !used[j] && w.substr(pos, g[j].length) === g[j]) { used[j] = 1; if (find(w, j, used, pos + g[j].length)) return true; used[j] = 0; }
      }
      return false;
    }
    list.forEach(function (w) { for (var i = 0; i < g.length; i++) if (w.indexOf(g[i]) === 0) { var u = {}; u[i] = 1; if (find(w, i, u, g[i].length)) { out[w] = 1; break; } } });
    return Object.keys(out);
  }
  function pts(w) { return [0, 0, 0, 1, 1, 2, 3, 5, 11][Math.min(8, w.length)] * 10; }
  function cellAt(x, y) {
    var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS);
    if (r < 0 || c < 0 || r >= N || c >= N) return -1;
    var cx = GX + c * CS + CS / 2, cy = GY + r * CS + CS / 2;
    return K.dist(x, y, cx, cy) < CS * 0.4 ? r * N + c : -1;
  }
  function adj(a, b) { return Math.abs(Math.floor(a / N) - Math.floor(b / N)) <= 1 && Math.abs((a % N) - (b % N)) <= 1; }
  var game = {
    title: "Letter Grid", size: [W, H], bg: ["#0f3b4a", "#06202a"], accent: "#3fe0c5",
    how: "Drag through neighbouring letters to make words of 3+ letters.",
    init: function () {
      for (var t = 0; t < 8; t++) { var g = roll(), sol = solve(g); if (sol.length >= 25) break; }
      s = { g: g, sol: sol, found: [], path: [], time: TIME, flash: null, score: 0 };
      if (K.thumb) s.found = sol.slice(0, 8);
    },
    update: function (dt) {
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      if (K.thumb) return;
      s.time -= dt; if (s.time <= 0) { s.time = 0; K.over(s.score, { final: true, msg: s.found.length + " of " + s.sol.length + " words" }); }
    },
    draw: function (c) {
      K.text(String(s.score), 24, 40, { size: 28, weight: 900, align: "left" });
      K.text(Math.ceil(s.time) + "s", W - 60, 40, { size: 22, align: "right", color: s.time < 20 ? "#ff7a85" : "#fff" });
      K.text(s.found.length + " / " + s.sol.length + " words", W / 2, 90, { size: 16, color: "#9fe8dc", shadow: false });
      var cur = s.path.map(function (i) { return s.g[i]; }).join("");
      K.text(cur.toUpperCase(), W / 2, 124, { size: 26, weight: 900, color: "#ffe680" });
      K.rr(GX - 10, GY - 10, N * CS + 20, N * CS + 20, 18, "rgba(0,0,0,.25)");
      if (s.path.length > 1) {
        c.lineCap = c.lineJoin = "round"; c.strokeStyle = "rgba(255,230,128,.55)"; c.lineWidth = 18; c.beginPath();
        s.path.forEach(function (i, k) { var x = GX + (i % N) * CS + CS / 2, y = GY + Math.floor(i / N) * CS + CS / 2; k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
      }
      for (var i = 0; i < N * N; i++) {
        var x = GX + (i % N) * CS + 6, y = GY + Math.floor(i / N) * CS + 6, on = s.path.indexOf(i) >= 0;
        K.rr(x, y, CS - 12, CS - 12, 14, on ? "#ffe680" : "#f1fbf9", on ? "#d6a400" : "#3fe0c5", 3);
        var L = s.g[i] === "qu" ? "Qu" : s.g[i].toUpperCase();
        K.text(L, x + (CS - 12) / 2, y + (CS - 12) / 2 + 2, { size: L.length > 1 ? 28 : 38, weight: 900, color: "#06303a", shadow: false });
      }
      var ly = GY + N * CS + 30;
      s.found.slice(-12).forEach(function (w, i) { K.text(w, 30 + (i % 4) * 124, ly + Math.floor(i / 4) * 26, { size: 15, align: "left", color: "#c9f5ec", shadow: false }); });
      if (s.flash) K.text(s.flash.m, W / 2, GY - 34 + 0, { size: 18, weight: 900, color: s.flash.c });
    },
    down: function (x, y) { var i = cellAt(x, y); if (i >= 0) { s.path = [i]; K.sfx("click"); } },
    move: function (x, y, d) {
      if (!d || !s.path.length) return; var i = cellAt(x, y); if (i < 0) return;
      var last = s.path[s.path.length - 1];
      if (i === last) return;
      if (s.path.length > 1 && i === s.path[s.path.length - 2]) { s.path.pop(); return; }
      if (s.path.indexOf(i) < 0 && adj(i, last)) { s.path.push(i); K.sfx("tick", 1 + s.path.length * 0.05); }
    },
    up: function () {
      var w = s.path.map(function (i) { return s.g[i]; }).join(""); s.path = [];
      if (w.length < 3) return;
      if (s.found.indexOf(w) >= 0) { s.flash = { t: 0.7, m: "Already found", c: "#ffe680" }; return; }
      if (!WORDS.isWord(w)) { s.flash = { t: 0.7, m: "Not a word", c: "#ff7a85" }; K.sfx("bad"); return; }
      s.found.push(w); if (s.sol.indexOf(w) < 0) s.sol.push(w);
      var p = pts(w); s.score += p; K.pop("+" + p, W / 2, GY - 20, "#7dffa1", 26); K.sfx("coin", 0.9 + w.length * 0.06);
    },
  };
  K.start(game);
})();
