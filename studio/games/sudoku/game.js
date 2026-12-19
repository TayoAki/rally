(function () {
  var W = 600, H = 720, GX = 48, GY = 66, CS = 56, s;
  var DIFF = { easy: [40, 1500], medium: [33, 2500], hard: [28, 3500], expert: [24, 5000] };
  function boxOf(i) { return Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3); }
  function candidates(g, i) {
    var used = 0, r = Math.floor(i / 9), c = i % 9, b = boxOf(i);
    for (var k = 0; k < 81; k++) if (g[k] && (Math.floor(k / 9) === r || k % 9 === c || boxOf(k) === b)) used |= 1 << g[k];
    var out = []; for (var n = 1; n <= 9; n++) if (!(used & (1 << n))) out.push(n); return out;
  }
  function solve(g, count, rand) {
    var best = -1, bc = null;
    for (var i = 0; i < 81; i++) if (!g[i]) { var cs = candidates(g, i); if (!cs.length) return 0; if (!bc || cs.length < bc.length) { best = i; bc = cs; if (cs.length === 1) break; } }
    if (best < 0) return 1;
    if (rand) K.shuffle(bc);
    var total = 0;
    for (var j = 0; j < bc.length; j++) { g[best] = bc[j]; total += solve(g, count, rand); if (total >= count) { if (count === 1) return total; g[best] = 0; return total; } }
    g[best] = 0; return total;
  }
  function generate(givens) {
    var g = new Array(81).fill(0); solve(g, 1, true); var sol = g.slice();
    var order = K.shuffle(Array.from({ length: 81 }, function (_, i) { return i; })), left = 81;
    for (var k = 0; k < order.length && left > givens; k++) {
      var i = order[k], keep = g[i]; g[i] = 0;
      var t = g.slice(); if (solve(t, 2, false) !== 1) g[i] = keep; else left--;
    }
    return { puzzle: g, sol: sol };
  }
  function conflict(i) {
    var v = s.g[i]; if (!v) return false; var r = Math.floor(i / 9), c = i % 9, b = boxOf(i);
    for (var k = 0; k < 81; k++) if (k !== i && s.g[k] === v && (Math.floor(k / 9) === r || k % 9 === c || boxOf(k) === b)) return true;
    return false;
  }
  function put(n) {
    var i = s.sel; if (i == null || s.fixed[i]) return;
    s.undo.push({ i: i, v: s.g[i], notes: s.notes[i].slice() });
    if (s.pencil && n) { var at = s.notes[i].indexOf(n); if (at >= 0) s.notes[i].splice(at, 1); else s.notes[i].push(n); K.sfx("tick"); return; }
    s.g[i] = s.g[i] === n ? 0 : n; s.notes[i] = [];
    if (n && s.g[i]) {
      var r = Math.floor(i / 9), c = i % 9, b = boxOf(i);
      for (var k = 0; k < 81; k++) if (Math.floor(k / 9) === r || k % 9 === c || boxOf(k) === b) { var at2 = s.notes[k].indexOf(n); if (at2 >= 0) s.notes[k].splice(at2, 1); }
      if (s.g[i] !== s.sol[i]) { s.mistakes++; K.sfx("bad"); } else K.sfx("place");
    }
    if (s.g.every(function (v, k) { return v === s.sol[k]; })) {
      K.sfx("win");
      var base = DIFF[s.mode][1];
      K.over(Math.max(100, base - Math.floor(s.time) * 2 - s.mistakes * 50), { win: true, msg: "Solved in " + fmt(s.time) });
    }
  }
  function fmt(t) { t = Math.floor(t); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
  var PAD = [];
  for (var p = 0; p < 9; p++) PAD.push({ n: p + 1, x: 30 + p * 60 + 4, y: 640, w: 52, h: 52 });
  var TOOLS = [{ id: "pencil", label: "Pencil", x: 30, y: 588, w: 130, h: 36 }, { id: "erase", label: "Erase", x: 170, y: 588, w: 120, h: 36 }, { id: "undo", label: "Undo", x: 300, y: 588, w: 120, h: 36 }, { id: "hint", label: "Hint", x: 430, y: 588, w: 140, h: 36 }];
  var game = {
    title: "Sudoku", size: [W, H], bg: "#f4f1ea", accent: "#3c7cff", bestLabel: "Best score",
    how: "Tap a cell, then a number. Pencil adds notes.",
    modes: [{ id: "easy", label: "Easy" }, { id: "medium", label: "Medium" }, { id: "hard", label: "Hard" }, { id: "expert", label: "Expert" }],
    init: function (mode) {
      s = { mode: mode || "easy", sel: null, pencil: false, undo: [], time: 0, mistakes: 0, hints: 0 };
      var gen = K.thumb ? generate(36) : generate(DIFF[s.mode][0]);
      s.g = gen.puzzle.slice(); s.sol = gen.sol; s.fixed = gen.puzzle.map(Boolean); s.notes = s.g.map(function () { return []; });
    },
    update: function (dt) { s.time += dt; },
    draw: function (c) {
      var sv = s.sel != null ? s.g[s.sel] : 0;
      for (var i = 0; i < 81; i++) {
        var r = Math.floor(i / 9), cc = i % 9, x = GX + cc * CS, y = GY + r * CS;
        var bg = "#fffdf8";
        if (s.sel != null) {
          var sr = Math.floor(s.sel / 9), sc = s.sel % 9;
          if (r === sr || cc === sc || boxOf(i) === boxOf(s.sel)) bg = "#e8eef9";
          if (sv && s.g[i] === sv) bg = "#c9dafc";
          if (i === s.sel) bg = "#a9c4fb";
        }
        K.rr(x, y, CS, CS, 0, bg);
        if (s.g[i]) K.text(String(s.g[i]), x + CS / 2, y + CS / 2 + 2, { size: 30, weight: s.fixed[i] ? 800 : 600, color: s.fixed[i] ? "#1b1f2a" : conflict(i) || s.g[i] !== s.sol[i] ? "#d6283a" : "#2d5bd7", shadow: false });
        else s.notes[i].forEach(function (n) { K.text(String(n), x + 10 + ((n - 1) % 3) * 18, y + 10 + Math.floor((n - 1) / 3) * 18, { size: 12, weight: 600, color: "#6b7280", shadow: false }); });
      }
      c.strokeStyle = "#c9c4b8"; c.lineWidth = 1;
      for (var k = 0; k <= 9; k++) { c.beginPath(); c.moveTo(GX + k * CS, GY); c.lineTo(GX + k * CS, GY + 9 * CS); c.stroke(); c.beginPath(); c.moveTo(GX, GY + k * CS); c.lineTo(GX + 9 * CS, GY + k * CS); c.stroke(); }
      c.strokeStyle = "#1b1f2a"; c.lineWidth = 3;
      for (var m = 0; m <= 3; m++) { c.beginPath(); c.moveTo(GX + m * 3 * CS, GY); c.lineTo(GX + m * 3 * CS, GY + 9 * CS); c.stroke(); c.beginPath(); c.moveTo(GX, GY + m * 3 * CS); c.lineTo(GX + 9 * CS, GY + m * 3 * CS); c.stroke(); }
      TOOLS.forEach(function (t) { K.rr(t.x, t.y, t.w, t.h, 15, t.id === "pencil" && s.pencil ? "#3c7cff" : "#e6e1d6"); K.text(t.id === "pencil" ? "Pencil " + (s.pencil ? "on" : "off") : t.label, t.x + t.w / 2, t.y + t.h / 2 + 1, { size: 15, weight: 700, color: t.id === "pencil" && s.pencil ? "#fff" : "#1b1f2a", shadow: false }); });
      PAD.forEach(function (b) {
        var left = 9 - s.g.filter(function (v) { return v === b.n; }).length;
        K.rr(b.x, b.y, b.w, b.h, 12, left ? "#ffffff" : "#ece7dc", "#d8d2c4", 2);
        K.text(String(b.n), b.x + b.w / 2, b.y + b.h / 2 + 2, { size: 28, weight: 800, color: left ? "#2d5bd7" : "#b8b2a4", shadow: false });
      });
      K.text(s.mode[0].toUpperCase() + s.mode.slice(1), 30, 36, { size: 20, weight: 800, color: "#1b1f2a", align: "left", shadow: false });
      K.text(fmt(s.time), W / 2, 36, { size: 20, weight: 800, color: "#1b1f2a", shadow: false });
      K.text("Mistakes " + s.mistakes, W - 60, 36, { size: 15, color: s.mistakes ? "#d6283a" : "#6b7280", align: "right", shadow: false });
    },
    down: function (x, y) {
      if (x >= GX && x < GX + 9 * CS && y >= GY && y < GY + 9 * CS) { s.sel = Math.floor((y - GY) / CS) * 9 + Math.floor((x - GX) / CS); K.sfx("click"); return; }
      PAD.forEach(function (b) { if (K.hit(b, x, y)) put(b.n); });
      TOOLS.forEach(function (t) {
        if (!K.hit(t, x, y)) return;
        if (t.id === "pencil") { s.pencil = !s.pencil; K.sfx("click"); }
        if (t.id === "erase" && s.sel != null && !s.fixed[s.sel]) { s.undo.push({ i: s.sel, v: s.g[s.sel], notes: s.notes[s.sel].slice() }); s.g[s.sel] = 0; s.notes[s.sel] = []; K.sfx("click"); }
        if (t.id === "undo") { var u = s.undo.pop(); if (u) { s.g[u.i] = u.v; s.notes[u.i] = u.notes; s.sel = u.i; K.sfx("click"); } }
        if (t.id === "hint") {
          var target = s.sel != null && !s.fixed[s.sel] && s.g[s.sel] !== s.sol[s.sel] ? s.sel : s.g.findIndex(function (v, k) { return v !== s.sol[k]; });
          if (target >= 0) { s.sel = target; s.mistakes += 1; var pc = s.pencil; s.pencil = false; s.g[target] = 0; put(s.sol[target]); s.pencil = pc; s.fixed[target] = true; }
        }
      });
    },
    key: function (k, d) {
      if (!d) return;
      if (/^[1-9]$/.test(k)) put(Number(k));
      if (k === "backspace" || k === "delete" || k === "0") { if (s.sel != null && !s.fixed[s.sel]) { s.g[s.sel] = 0; s.notes[s.sel] = []; } }
      if (k === "n") s.pencil = !s.pencil;
      var mv = { arrowleft: -1, arrowright: 1, arrowup: -9, arrowdown: 9 }[k];
      if (mv) { s.sel = s.sel == null ? 40 : K.clamp(s.sel + mv, 0, 80); }
    },
    keyRepeat: true,
  };
  K.start(game);
})();
