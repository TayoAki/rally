(function () {
  var W = 640, H = 640, N = 8, CS = 66, GX = (W - N * CS) / 2, GY = 92, s;
  var COL = ["", "#e0383e", "#2b2d33"];
  function dirs(pc) { return pc.k ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : pc.p === 1 ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]]; }
  function inB(r, c) { return r >= 0 && c >= 0 && r < N && c < N; }
  function jumps(b, r, c, pc, path, caps, out) {
    var any = false;
    dirs(pc).forEach(function (d) {
      var mr = r + d[0], mc = c + d[1], tr = r + 2 * d[0], tc = c + 2 * d[1];
      if (!inB(tr, tc) || b[tr][tc] || !b[mr][mc] || b[mr][mc].p === pc.p) return;
      if (caps.some(function (x) { return x[0] === mr && x[1] === mc; })) return;
      any = true;
      var crown = !pc.k && ((pc.p === 1 && tr === 0) || (pc.p === 2 && tr === N - 1));
      if (crown) out.push({ path: path.concat([[tr, tc]]), caps: caps.concat([[mr, mc]]) });
      else jumps(b, tr, tc, pc, path.concat([[tr, tc]]), caps.concat([[mr, mc]]), out);
    });
    if (!any && caps.length) out.push({ path: path, caps: caps });
  }
  function allMoves(b, p) {
    var caps = [], steps = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var pc = b[r][c]; if (!pc || pc.p !== p) continue;
      var o = []; b[r][c] = null; jumps(b, r, c, pc, [[r, c]], [], o); b[r][c] = pc; caps = caps.concat(o);
      dirs(pc).forEach(function (d) { var tr = r + d[0], tc = c + d[1]; if (inB(tr, tc) && !b[tr][tc]) steps.push({ path: [[r, c], [tr, tc]], caps: [] }); });
    }
    return caps.length ? caps : steps;
  }
  function apply(b, m) {
    var a = m.path[0], z = m.path[m.path.length - 1], pc = b[a[0]][a[1]], undo = { m: m, pc: pc, k: pc.k, taken: m.caps.map(function (x) { return b[x[0]][x[1]]; }) };
    b[a[0]][a[1]] = null; m.caps.forEach(function (x) { b[x[0]][x[1]] = null; });
    var np = { p: pc.p, k: pc.k || (pc.p === 1 && z[0] === 0) || (pc.p === 2 && z[0] === N - 1) }; b[z[0]][z[1]] = np; undo.np = np;
    return undo;
  }
  function revert(b, u) { var m = u.m, a = m.path[0], z = m.path[m.path.length - 1]; b[z[0]][z[1]] = null; b[a[0]][a[1]] = u.pc; m.caps.forEach(function (x, i) { b[x[0]][x[1]] = u.taken[i]; }); }
  function evalB(b, p) { var sc = 0; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var pc = b[r][c]; if (!pc) continue; var v = pc.k ? 175 : 100 + (pc.p === 1 ? N - 1 - r : r) * 3 + (c > 1 && c < 6 ? 4 : 0); sc += pc.p === p ? v : -v; } return sc; }
  function search(b, d, a, bt, p) {
    var ms = allMoves(b, p); if (!ms.length) return -100000 - d; if (d === 0) return evalB(b, p);
    var best = -1e9;
    for (var i = 0; i < ms.length; i++) { var u = apply(b, ms[i]); var v = -search(b, d - 1, -bt, -a, 3 - p); revert(b, u); if (v > best) best = v; if (v > a) a = v; if (a >= bt) break; }
    return best;
  }
  function cpu() { var ms = allMoves(s.b, 2), best = -1e9, pick = ms[0]; ms.forEach(function (m) { var u = apply(s.b, m); var v = -search(s.b, 5, -1e9, 1e9, 1) + K.rand(0, 3); revert(s.b, u); if (v > best) { best = v; pick = m; } }); return pick; }
  function play(m) {
    apply(s.b, m); s.last = m; s.sel = null; K.sfx(m.caps.length ? "hit" : "place");
    m.caps.forEach(function (x) { K.burst(GX + x[1] * CS + CS / 2, GY + x[0] * CS + CS / 2, COL[3 - s.turn], 12, 140, 3); });
    s.turn = 3 - s.turn; s.moves++;
    if (!allMoves(s.b, s.turn).length) { s.done = true; var winner = 3 - s.turn, cpuMode = K.mode === "cpu"; K.sfx(cpuMode && winner === 2 ? "lose" : "win");
      var left = 0; s.b.forEach(function (row) { row.forEach(function (pc) { if (pc && pc.p === 1) left++; }); });
      setTimeout(function () { K.over(cpuMode ? (winner === 1 ? 800 + left * 50 : 0) : 0, { win: cpuMode && winner === 1, final: true, msg: cpuMode ? (winner === 1 ? "You win!" : "The computer wins") : (winner === 1 ? "Red" : "Black") + " wins!" }); }, 1200); return; }
    if (s.moves > 200) { s.done = true; setTimeout(function () { K.over(K.mode === "cpu" ? 200 : 0, { final: true, msg: "Draw by move limit" }); }, 800); return; }
    if (K.mode === "cpu" && s.turn === 2) s.think = 0.6;
  }
  var game = {
    title: "Checkers", size: [W, H], bg: ["#5a3420", "#2e190e"], accent: "#e0383e",
    how: "Move diagonally and jump to capture. Captures are compulsory. Reach the far side to crown a king.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "pvp", label: "2 Players" }],
    init: function () {
      s = { b: [], turn: 1, sel: null, done: false, think: 0, last: null, moves: 0 };
      for (var r = 0; r < N; r++) { s.b.push([]); for (var c = 0; c < N; c++) s.b[r].push((r + c) % 2 && r < 3 ? { p: 2, k: false } : (r + c) % 2 && r > 4 ? { p: 1, k: false } : null); }
    },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpu()); } },
    draw: function (c) {
      if (!K.spr("board", GX + N * CS / 2, GY + N * CS / 2, N * CS + 20, N * CS + 20)) { K.rr(GX - 10, GY - 10, N * CS + 20, N * CS + 20, 10, "#3a2215"); for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) K.rr(GX + cc * CS, GY + r * CS, CS, CS, 0, (r + cc) % 2 ? "#7a4a2a" : "#f0dcb4"); }
      var ms = !s.done && !(K.mode === "cpu" && s.turn === 2) ? allMoves(s.b, s.turn) : [];
      if (s.last) s.last.path.forEach(function (p) { K.rr(GX + p[1] * CS, GY + p[0] * CS, CS, CS, 0, "rgba(255,220,90,.25)"); });
      if (s.sel) {
        K.rr(GX + s.sel[1] * CS + 2, GY + s.sel[0] * CS + 2, CS - 4, CS - 4, 6, null, "#ffe14d", 4);
        ms.filter(function (m) { return m.path[0][0] === s.sel[0] && m.path[0][1] === s.sel[1]; }).forEach(function (m) { var z = m.path[m.path.length - 1]; K.circle(GX + z[1] * CS + CS / 2, GY + z[0] * CS + CS / 2, 12, "rgba(255,225,77,.8)"); });
      } else ms.forEach(function (m) { var a = m.path[0]; K.rr(GX + a[1] * CS + 3, GY + a[0] * CS + 3, CS - 6, CS - 6, 6, null, "rgba(255,225,77,.45)", 2); });
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var pc = s.b[r2][c2]; if (!pc) continue; var x = GX + c2 * CS + CS / 2, y = GY + r2 * CS + CS / 2;
        if (!K.spr(pc.p === 1 ? "piece-red" : "piece-black", x, y, 56, 56)) { K.ball(x, y, 26, COL[pc.p]); K.circle(x, y, 18, null, K.shade(COL[pc.p], 0.25), 3); }
        if (pc.k && !K.spr("king", x, y, 32, 32)) K.poly([x - 13, y + 7, x - 15, y - 8, x - 6, y - 1, x, y - 12, x + 6, y - 1, x + 15, y - 8, x + 13, y + 7], "#ffd23d", "#8a6a00", 2);
      }
      if (!s.done) K.text(K.mode === "cpu" ? (s.turn === 1 ? "Your move (red)" : "Computer…") : (s.turn === 1 ? "Red" : "Black") + " to move", W / 2, 46, { size: 22, weight: 800 });
    },
    down: function (x, y) {
      if (s.done || (K.mode === "cpu" && s.turn === 2)) return;
      var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); if (!inB(r, c)) return;
      var ms = allMoves(s.b, s.turn);
      if (s.sel) {
        var m = ms.find(function (m) { var z = m.path[m.path.length - 1]; return m.path[0][0] === s.sel[0] && m.path[0][1] === s.sel[1] && z[0] === r && z[1] === c; });
        if (m) return play(m);
      }
      if (ms.some(function (m) { return m.path[0][0] === r && m.path[0][1] === c; })) { s.sel = [r, c]; K.sfx("click"); } else if (s.b[r][c] && s.b[r][c].p === s.turn) K.sfx("bad");
    },
  };
  K.start(game);
})();
