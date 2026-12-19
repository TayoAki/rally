(function () {
  var W = 640, H = 720, CS = 70, GX = (W - 8 * CS) / 2, GY = 100, s;
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
  var GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var PST_P = [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0];
  var PST_N = [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50];
  var PST_K = [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20];
  function white(p) { return p && p === p.toUpperCase(); }
  function side(p) { return !p ? null : white(p) ? "w" : "b"; }
  function newPos() {
    var b = "rnbqkbnrpppppppp" + "................................" + "PPPPPPPPRNBQKBNR";
    return { b: b.split("").map(function (ch) { return ch === "." ? null : ch; }), turn: "w", castle: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1 };
  }
  function attacked(b, sq, by) {
    var r = sq >> 3, c = sq & 7, i, d, rr, cc, p;
    var pd = by === "w" ? 1 : -1;
    for (i = -1; i <= 1; i += 2) { rr = r + pd; cc = c + i; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p && side(p) === by && p.toLowerCase() === "p") return true; } }
    var KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    for (i = 0; i < 8; i++) { rr = r + KN[i][0]; cc = c + KN[i][1]; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p && side(p) === by && p.toLowerCase() === "n") return true; } }
    var DIRS = [[1, 0, "rq"], [-1, 0, "rq"], [0, 1, "rq"], [0, -1, "rq"], [1, 1, "bq"], [1, -1, "bq"], [-1, 1, "bq"], [-1, -1, "bq"]];
    for (i = 0; i < 8; i++) {
      d = DIRS[i]; rr = r + d[0]; cc = c + d[1]; var first = true;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p) { if (side(p) === by) { var t = p.toLowerCase(); if (d[2].indexOf(t) >= 0 || (first && t === "k")) return true; } break; } rr += d[0]; cc += d[1]; first = false; }
    }
    return false;
  }
  function kingSq(b, sd) { var k = sd === "w" ? "K" : "k"; return b.indexOf(k); }
  function pseudo(pos) {
    var b = pos.b, me = pos.turn, out = [], sq;
    function add(f, t, extra) { var m = { f: f, t: t }; if (extra) for (var k in extra) m[k] = extra[k]; out.push(m); }
    for (sq = 0; sq < 64; sq++) {
      var p = b[sq]; if (!p || side(p) !== me) continue;
      var t = p.toLowerCase(), r = sq >> 3, c = sq & 7, rr, cc, i;
      if (t === "p") {
        var dir = me === "w" ? -1 : 1, start = me === "w" ? 6 : 1, last = me === "w" ? 0 : 7;
        rr = r + dir;
        if (rr >= 0 && rr < 8 && !b[rr * 8 + c]) { add(sq, rr * 8 + c, rr === last ? { promo: "q" } : null); if (r === start && !b[(r + 2 * dir) * 8 + c]) add(sq, (r + 2 * dir) * 8 + c, { dbl: 1 }); }
        for (i = -1; i <= 1; i += 2) { cc = c + i; if (cc < 0 || cc > 7 || rr < 0 || rr > 7) continue; var to = rr * 8 + cc; if (b[to] && side(b[to]) !== me) add(sq, to, rr === last ? { promo: "q" } : null); else if (to === pos.ep) add(sq, to, { epCap: r * 8 + cc }); }
      } else if (t === "n" || t === "k") {
        var J = t === "n" ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        J.forEach(function (d) { var r2 = r + d[0], c2 = c + d[1]; if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && side(b[r2 * 8 + c2]) !== me) add(sq, r2 * 8 + c2); });
        if (t === "k") {
          var opp = me === "w" ? "b" : "w", home = me === "w" ? 60 : 4, KS = me === "w" ? "K" : "k", QS = me === "w" ? "Q" : "q";
          if (sq === home && !attacked(b, home, opp)) {
            if (pos.castle[KS] && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, opp) && !attacked(b, home + 2, opp)) add(sq, home + 2, { castle: [home + 3, home + 1] });
            if (pos.castle[QS] && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, opp) && !attacked(b, home - 2, opp)) add(sq, home - 2, { castle: [home - 4, home - 1] });
          }
        }
      } else {
        var D = t === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        D.forEach(function (d) { var r2 = r + d[0], c2 = c + d[1]; while (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) { var q = b[r2 * 8 + c2]; if (q && side(q) === me) break; add(sq, r2 * 8 + c2); if (q) break; r2 += d[0]; c2 += d[1]; } });
      }
    }
    return out;
  }
  function make(pos, m) {
    var b = pos.b, u = { m: m, cap: b[m.t], moved: b[m.f], castle: Object.assign({}, pos.castle), ep: pos.ep };
    if (m.epCap != null) { u.epPiece = b[m.epCap]; b[m.epCap] = null; }
    b[m.t] = m.promo ? (white(b[m.f]) ? m.promo.toUpperCase() : m.promo) : b[m.f]; b[m.f] = null;
    if (m.castle) { b[m.castle[1]] = b[m.castle[0]]; b[m.castle[0]] = null; }
    var mv = u.moved;
    if (mv === "K") pos.castle.K = pos.castle.Q = 0; if (mv === "k") pos.castle.k = pos.castle.q = 0;
    [[63, "K"], [56, "Q"], [7, "k"], [0, "q"]].forEach(function (x) { if (m.f === x[0] || m.t === x[0]) pos.castle[x[1]] = 0; });
    pos.ep = m.dbl ? (m.f + m.t) / 2 : -1; pos.turn = pos.turn === "w" ? "b" : "w";
    return u;
  }
  function unmake(pos, u) {
    var b = pos.b, m = u.m; b[m.f] = u.moved; b[m.t] = u.cap;
    if (m.epCap != null) b[m.epCap] = u.epPiece;
    if (m.castle) { b[m.castle[0]] = b[m.castle[1]]; b[m.castle[1]] = null; }
    pos.castle = u.castle; pos.ep = u.ep; pos.turn = pos.turn === "w" ? "b" : "w";
  }
  function legal(pos) { var me = pos.turn, opp = me === "w" ? "b" : "w"; return pseudo(pos).filter(function (m) { var u = make(pos, m), ok = !attacked(pos.b, kingSq(pos.b, me), opp); unmake(pos, u); return ok; }); }
  function inCheck(pos) { return attacked(pos.b, kingSq(pos.b, pos.turn), pos.turn === "w" ? "b" : "w"); }
  function evaluate(pos) {
    var sc = 0;
    for (var i = 0; i < 64; i++) {
      var p = pos.b[i]; if (!p) continue; var t = p.toLowerCase(), w = white(p), idx = w ? i : (7 - (i >> 3)) * 8 + (i & 7);
      var v = VAL[t] + (t === "p" ? PST_P[idx] : t === "n" || t === "b" ? PST_N[idx] * (t === "b" ? 0.5 : 1) : t === "k" ? PST_K[idx] : 0);
      sc += w ? v : -v;
    }
    return pos.turn === "w" ? sc : -sc;
  }
  function order(pos, ms) { return ms.sort(function (a, b) { return ((pos.b[b.t] ? VAL[pos.b[b.t].toLowerCase()] : 0) + (b.promo ? 800 : 0)) - ((pos.b[a.t] ? VAL[pos.b[a.t].toLowerCase()] : 0) + (a.promo ? 800 : 0)); }); }
  var nodes = 0;
  function quiesce(pos, a, bt, d) {
    var stand = evaluate(pos); if (stand >= bt || d > 4) return stand; if (stand > a) a = stand;
    var ms = order(pos, pseudo(pos).filter(function (m) { return pos.b[m.t] || m.promo; }));
    for (var i = 0; i < ms.length; i++) {
      if (pos.b[ms[i].t] && pos.b[ms[i].t].toLowerCase() === "k") return 50000;
      var u = make(pos, ms[i]); nodes++; var v = -quiesce(pos, -bt, -a, d + 1); unmake(pos, u);
      if (v >= bt) return v; if (v > a) a = v;
    }
    return a;
  }
  function search(pos, depth, a, bt) {
    if (depth === 0) return quiesce(pos, a, bt, 0);
    var ms = order(pos, legal(pos));
    if (!ms.length) return inCheck(pos) ? -100000 - depth : 0;
    var best = -1e9;
    for (var i = 0; i < ms.length; i++) { var u = make(pos, ms[i]); nodes++; var v = -search(pos, depth - 1, -bt, -a); unmake(pos, u); if (v > best) best = v; if (v > a) a = v; if (a >= bt || nodes > 60000) break; }
    return best;
  }
  function cpu() {
    nodes = 0; var ms = order(s.pos, legal(s.pos)), best = -1e9, pick = ms[0], depth = K.mode === "easy" ? 1 : 3;
    ms.forEach(function (m) { var u = make(s.pos, m); var v = -search(s.pos, depth - 1, -1e9, 1e9) + K.rand(0, K.mode === "easy" ? 60 : 8); unmake(s.pos, u); if (v > best) { best = v; pick = m; } });
    return pick;
  }
  function play(m) {
    var capped = s.pos.b[m.t] || m.epCap != null;
    if (capped) s.taken.push(m.epCap != null ? s.pos.b[m.epCap] : s.pos.b[m.t]);
    make(s.pos, m); s.last = m; s.sel = null; s.moves++; s.hist.push(m);
    var ms = legal(s.pos), check = inCheck(s.pos); K.sfx(check ? "hit" : capped ? "pop" : "place");
    s.check = check;
    if (!ms.length || s.moves >= 300) {
      s.done = true; var cpuMode = K.mode !== "pvp", mate = check && ms.length === 0, winner = mate ? (s.pos.turn === "w" ? "b" : "w") : null;
      K.sfx(winner === "w" || !cpuMode ? "win" : winner ? "lose" : "place");
      var msg = mate ? (cpuMode ? (winner === "w" ? "Checkmate — you win!" : "Checkmate — the computer wins") : (winner === "w" ? "White" : "Black") + " wins by checkmate") : "Draw";
      setTimeout(function () { K.over(cpuMode ? (winner === "w" ? (K.mode === "easy" ? 600 : 1500) + Math.max(0, 120 - s.moves) * 5 : winner ? 0 : 300) : 0, { win: cpuMode && winner === "w", final: true, msg: msg }); }, 1400);
      return;
    }
    if (K.mode !== "pvp" && s.pos.turn === "b") s.think = 0.35;
  }
  function sqAt(x, y) { var c = Math.floor((x - GX) / CS), r = Math.floor((y - GY) / CS); return r >= 0 && c >= 0 && r < 8 && c < 8 ? r * 8 + c : -1; }
  function piece(p, x, y, size) {
    var t = p.toLowerCase(), w = white(p);
    if (K.spr((w ? "w-" : "b-") + NAME[t], x, y, size, size)) return;
    K.text(GLYPH[t], x, y + size * 0.04, { size: size * 0.82, weight: 400, color: w ? "#fbf7ee" : "#24262c", stroke: w ? "#3a3326" : "#d9d4c7", lw: 2.5, shadow: true, blur: 4 });
  }
  var game = {
    title: "Chess", size: [W, H], bg: ["#2c2f38", "#17181d"], accent: "#e8c872",
    how: "Classic chess. Tap a piece, then a highlighted square. Pawns promote to queens.",
    modes: [{ id: "cpu", label: "vs Computer" }, { id: "easy", label: "vs Computer (easy)" }, { id: "pvp", label: "2 Players" }],
    init: function () { s = { pos: newPos(), sel: null, last: null, think: 0, done: false, moves: 0, taken: [], hist: [], drag: null, check: false }; },
    update: function (dt) { if (s.think > 0) { s.think -= dt; if (s.think <= 0 && !s.done) play(cpu()); } },
    draw: function (c) {
      for (var i = 0; i < 64; i++) { var r = i >> 3, cc = i & 7; K.rr(GX + cc * CS, GY + r * CS, CS, CS, 0, (r + cc) % 2 ? "#8b6a4a" : "#efdcb8"); }
      c.strokeStyle = "#4a3726"; c.lineWidth = 4; c.strokeRect(GX - 2, GY - 2, 8 * CS + 4, 8 * CS + 4);
      for (i = 0; i < 8; i++) { K.text("abcdefgh"[i], GX + i * CS + CS - 8, GY + 8 * CS - 9, { size: 11, color: i % 2 ? "#efdcb8" : "#8b6a4a", shadow: false }); K.text(String(8 - i), GX + 7, GY + i * CS + 10, { size: 11, color: i % 2 ? "#efdcb8" : "#8b6a4a", shadow: false }); }
      if (s.last) [s.last.f, s.last.t].forEach(function (q) { K.rr(GX + (q & 7) * CS, GY + (q >> 3) * CS, CS, CS, 0, "rgba(255,214,70,.35)"); });
      if (s.check) { var kq = kingSq(s.pos.b, s.pos.turn); K.circle(GX + (kq & 7) * CS + CS / 2, GY + (kq >> 3) * CS + CS / 2, CS * 0.46, "rgba(255,60,60,.55)"); }
      var targets = [];
      if (s.sel != null) { K.rr(GX + (s.sel & 7) * CS, GY + (s.sel >> 3) * CS, CS, CS, 0, "rgba(90,200,120,.45)"); targets = legal(s.pos).filter(function (m) { return m.f === s.sel; }); }
      for (i = 0; i < 64; i++) { var p = s.pos.b[i]; if (p && !(s.drag && s.drag.from === i && s.drag.moved)) piece(p, GX + (i & 7) * CS + CS / 2, GY + (i >> 3) * CS + CS / 2, CS); }
      targets.forEach(function (m) { var x = GX + (m.t & 7) * CS + CS / 2, y = GY + (m.t >> 3) * CS + CS / 2; if (s.pos.b[m.t]) K.circle(x, y, CS * 0.44, null, "rgba(20,120,60,.6)", 5); else K.circle(x, y, 10, "rgba(20,120,60,.55)"); });
      if (s.drag && s.drag.moved) piece(s.pos.b[s.drag.from], s.drag.x, s.drag.y, CS * 1.1);
      var status = s.done ? "" : K.mode !== "pvp" ? (s.pos.turn === "w" ? "Your move (white)" : "Computer thinking…") : (s.pos.turn === "w" ? "White" : "Black") + " to move";
      K.text(status + (s.check && !s.done ? " — check!" : ""), W / 2, 40, { size: 22, weight: 800 });
      var wt = s.taken.filter(function (p) { return !white(p); }), bt = s.taken.filter(white);
      wt.forEach(function (p, i) { piece(p, 30 + i * 22, 78, 26); }); bt.forEach(function (p, i) { piece(p, 30 + i * 22, GY + 8 * CS + 26, 26); });
      if (!s.done && s.hist.length && K.mode !== "pvp") K.button("Undo", W - 120, GY + 8 * CS + 14, 96, 36, { size: 15 });
    },
    down: function (x, y) {
      if (!s.done && s.hist.length && K.mode !== "pvp" && K.hit({ x: W - 120, y: GY + 8 * CS + 14, w: 96, h: 36 }, x, y)) {
        if (s.think > 0) return; var n = s.pos.turn === "w" ? 2 : 1, h = s.hist.slice(0, -n); s.pos = newPos(); s.taken = []; s.moves = 0; s.hist = []; s.last = null; var keep = K.mode; h.forEach(function (m) { var cp = s.pos.b[m.t] || (m.epCap != null ? s.pos.b[m.epCap] : null); if (cp) s.taken.push(cp); make(s.pos, m); s.hist.push(m); s.moves++; s.last = m; }); s.check = inCheck(s.pos); s.sel = null; void keep; return;
      }
      if (s.done || (K.mode !== "pvp" && s.pos.turn === "b")) return;
      var q = sqAt(x, y); if (q < 0) return;
      if (s.sel != null) { var m = legal(s.pos).find(function (m) { return m.f === s.sel && m.t === q; }); if (m) return play(m); }
      if (s.pos.b[q] && side(s.pos.b[q]) === s.pos.turn) { s.sel = q; s.drag = { from: q, x: x, y: y, moved: false }; K.sfx("click"); } else s.sel = null;
    },
    move: function (x, y, d) { if (d && s.drag) { s.drag.x = x; s.drag.y = y; if (Math.abs(x - (GX + (s.drag.from & 7) * CS + CS / 2)) > 12 || Math.abs(y - (GY + (s.drag.from >> 3) * CS + CS / 2)) > 12) s.drag.moved = true; } },
    up: function (x, y) {
      var dr = s.drag; s.drag = null; if (!dr || !dr.moved) return;
      var q = sqAt(x, y), m = legal(s.pos).find(function (m) { return m.f === dr.from && m.t === q; }); if (m) play(m);
    },
  };
  K.start(game);
})();
