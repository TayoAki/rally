(function () {
  var W = 800, H = 600, CW = 72, CH = 101, s;
  var NAMES = ["You", "Ada", "Ben", "Cleo"], SLOT = [[W / 2 - CW / 2, 300], [W / 2 - 130, 220], [W / 2 - CW / 2, 140], [W / 2 + 58, 220]];
  var QS = function (c) { return c.s === 0 && c.r === 12; };
  function rank(c) { return c.r === 1 ? 14 : c.r; }
  function pts(c) { return c.s === 1 ? 1 : QS(c) ? 13 : 0; }
  function sortHand(h) { var ord = [3, 2, 0, 1]; h.sort(function (a, b) { return ord.indexOf(a.s) - ord.indexOf(b.s) || rank(a) - rank(b); }); }
  function deal() {
    var d = Cards.deck(); d.forEach(function (c) { c.up = true; });
    s.hands = [[], [], [], []]; d.forEach(function (c, i) { s.hands[i % 4].push(c); }); s.hands.forEach(sortHand);
    s.taken = [0, 0, 0, 0]; s.trick = []; s.broken = false; s.first = true; s.sel = [];
    var dir = s.hand % 4; s.passDir = [1, 3, 2, 0][dir];
    if (s.passDir === 0) startPlay(); else { s.phase = "pass"; }
  }
  function cpuPass(h) {
    var sc = function (c) { return QS(c) ? 100 : c.s === 0 && rank(c) > 12 ? 90 : c.s === 1 ? rank(c) * 3 : rank(c) * 2; };
    return h.slice().sort(function (a, b) { return sc(b) - sc(a); }).slice(0, 3);
  }
  function doPass() {
    var out = [s.sel.slice(), cpuPass(s.hands[1]), cpuPass(s.hands[2]), cpuPass(s.hands[3])];
    for (var p = 0; p < 4; p++) out[p].forEach(function (c) { s.hands[p].splice(s.hands[p].indexOf(c), 1); });
    for (p = 0; p < 4; p++) { var to = (p + s.passDir) % 4; out[p].forEach(function (c) { s.hands[to].push(c); if (to === 0) c.fresh = 2.5; }); }
    s.hands.forEach(sortHand); s.sel = []; K.sfx("swish"); startPlay();
  }
  function startPlay() { s.phase = "play"; for (var p = 0; p < 4; p++) if (s.hands[p].some(function (c) { return c.s === 3 && c.r === 2; })) s.turn = p; s.lead = s.turn; s.wait = s.turn ? 0.7 : 0; }
  function legal(p) {
    var h = s.hands[p];
    if (s.first && !s.trick.length) return h.filter(function (c) { return c.s === 3 && c.r === 2; });
    if (s.trick.length) {
      var suit = s.trick[0].c.s, follow = h.filter(function (c) { return c.s === suit; }); if (follow.length) return follow;
      if (s.first) { var clean = h.filter(function (c) { return !pts(c); }); if (clean.length) return clean; }
      return h;
    }
    if (!s.broken) { var nh = h.filter(function (c) { return c.s !== 1; }); if (nh.length) return nh; }
    return h;
  }
  function cpuCard(p) {
    var ms = legal(p);
    if (ms.length === 1) return ms[0];
    if (!s.trick.length) { var safe = ms.filter(function (c) { return !(c.s === 0 && rank(c) >= 12); }); return (safe.length ? safe : ms).slice().sort(function (a, b) { return rank(a) - rank(b); })[0]; }
    var suit = s.trick[0].c.s, hi = Math.max.apply(null, s.trick.filter(function (t) { return t.c.s === suit; }).map(function (t) { return rank(t.c); })), hasPts = s.trick.some(function (t) { return pts(t.c); });
    if (ms[0].s === suit) {
      var under = ms.filter(function (c) { return rank(c) < hi; });
      if (under.length) return under.sort(function (a, b) { return rank(b) - rank(a); })[0];
      if (s.trick.length === 3 && !hasPts) return ms.filter(function (c) { return !QS(c); }).sort(function (a, b) { return rank(b) - rank(a); })[0] || ms[0];
      return ms.slice().sort(function (a, b) { return rank(a) - rank(b); })[0];
    }
    var q = ms.find(QS); if (q) return q;
    return ms.slice().sort(function (a, b) { return (b.s === 1 ? 20 : 0) + rank(b) - ((a.s === 1 ? 20 : 0) + rank(a)); })[0];
  }
  function play(p, c) {
    s.hands[p].splice(s.hands[p].indexOf(c), 1); s.trick.push({ p: p, c: c }); if (c.s === 1 || QS(c)) { if (!s.broken && c.s === 1) s.flash = { t: 1, m: "Hearts broken!" }; s.broken = true; }
    K.sfx("place", 0.9 + p * 0.08);
    if (s.trick.length === 4) { s.phase = "trick"; s.wait = 1.1; return; }
    s.turn = (p + 1) % 4; s.wait = s.turn ? 0.6 : 0;
  }
  function endTrick() {
    var suit = s.trick[0].c.s, win = s.trick.filter(function (t) { return t.c.s === suit; }).sort(function (a, b) { return rank(b.c) - rank(a.c); })[0].p;
    var gained = s.trick.reduce(function (a, t) { return a + pts(t.c); }, 0); s.taken[win] += gained;
    if (gained && win === 0) K.sfx("bad"); else K.sfx("swish");
    s.lastWin = win; s.trick = []; s.first = false; s.turn = win; s.phase = "play"; s.wait = win ? 0.7 : 0;
    if (!s.hands[0].length) endHand();
  }
  function endHand() {
    var moon = s.taken.indexOf(26);
    for (var p = 0; p < 4; p++) s.total[p] += moon >= 0 ? (p === moon ? 0 : 26) : s.taken[p];
    s.phase = "hand"; s.moon = moon;
    if (Math.max.apply(null, s.total) >= s.target) {
      s.phase = "end"; var mine = s.total[0], best = Math.min.apply(null, s.total), won = mine === best;
      K.sfx(won ? "win" : "lose");
      setTimeout(function () { K.over(Math.max(0, (s.target === 50 ? 600 : 1000) - mine * 8) + (won ? 500 : 0), { win: won, final: true, msg: won ? "You win with " + mine + " points!" : NAMES[s.total.indexOf(best)] + " wins — you had " + mine }); }, 2200);
    }
  }
  function handRects() { var h = s.hands[0], step = Math.min(52, (W - 60 - CW) / Math.max(1, h.length - 1)), x0 = W / 2 - ((h.length - 1) * step + CW) / 2; return h.map(function (c, i) { return { c: c, x: x0 + i * step, y: H - CH - 18, w: i === h.length - 1 ? CW : step, h: CH }; }); }
  var BTN = { x: W / 2 - 80, y: 250, w: 160, h: 44 };
  var game = {
    title: "Hearts", size: [W, H], bg: "#0d3d27", accent: "#ff4d6a",
    how: "Avoid taking hearts and the queen of spades. Lowest score when someone reaches the target wins.",
    modes: [{ id: "quick", label: "Quick game (50)" }, { id: "full", label: "Full game (100)" }],
    init: function (mode) { s = { total: [0, 0, 0, 0], hand: 0, target: (mode || K.mode) === "full" ? 100 : 50, wait: 0, flash: null }; deal(); },
    update: function (dt) {
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      s.hands.forEach(function (h) { h.forEach(function (c) { if (c.fresh) c.fresh = Math.max(0, c.fresh - dt); }); });
      if (s.wait > 0) { s.wait -= dt; return; }
      if (s.phase === "trick") return endTrick();
      if (s.phase === "play" && s.turn !== 0) play(s.turn, cpuCard(s.turn));
      if (K.thumb && s.phase === "pass") { s.sel = s.hands[0].slice(0, 3); doPass(); }
    },
    draw: function (c) {
      Cards.table();
      [1, 2, 3].forEach(function (p) {
        var n = s.hands[p].length, pos = p === 1 ? [30, 150] : p === 2 ? [W / 2 - 60, 18] : [W - 30 - CW * 0.7, 150];
        for (var i = 0; i < Math.min(n, 13); i++) { if (p === 2) Cards.draw({ up: false }, pos[0] + i * 9 - 40, pos[1], CW * 0.7, CH * 0.7); else Cards.draw({ up: false }, pos[0], pos[1] + i * 12, CW * 0.7, CH * 0.7); }
        var lx = p === 1 ? 64 : p === 2 ? W / 2 + 140 : W - 64, ly = p === 2 ? 50 : 410;
        K.text(NAMES[p], lx, ly, { size: 16, weight: 900, color: s.turn === p && s.phase === "play" ? "#ffd23d" : "#fff" }); K.text(s.total[p] + (s.taken[p] ? " (+" + s.taken[p] + ")" : ""), lx, ly + 20, { size: 13, color: "#cfe" });
      });
      s.trick.forEach(function (t) { Cards.draw(t.c, SLOT[t.p][0], SLOT[t.p][1], CW, CH, { lift: true }); });
      var ok = s.phase === "play" && s.turn === 0 && s.wait <= 0 ? legal(0) : null;
      handRects().forEach(function (r) { var sel = s.sel.indexOf(r.c) >= 0, lift = sel ? 22 : r.c.fresh ? 10 : 0; Cards.draw(r.c, r.x, r.y - lift, CW, CH, { dim: ok && ok.indexOf(r.c) < 0, sel: sel || (r.c.fresh > 0) }); });
      K.text("You: " + s.total[0] + (s.taken[0] ? " (+" + s.taken[0] + ")" : ""), 70, H - CH - 40, { size: 15, weight: 900 });
      K.text("Hand " + (s.hand + 1) + " · to " + s.target, W - 90, H - CH - 40, { size: 13, color: "#cfe" });
      if (s.phase === "pass") { K.text("Pick 3 cards to pass " + ["", "left", "across", "right"][s.passDir], W / 2, 210, { size: 20, weight: 900 }); if (s.sel.length === 3) K.button("Pass cards", BTN.x, BTN.y, BTN.w, BTN.h, { size: 17 }); }
      if (s.phase === "play" && s.turn === 0 && s.wait <= 0 && !s.trick.length && s.first) K.text("Lead the 2♣", W / 2, 260, { size: 18, color: "#ffd23d" });
      if (s.phase === "hand" || s.phase === "end") {
        K.rr(W / 2 - 170, 120, 340, 230, 16, "rgba(5,20,14,.92)", "#2ed3b7", 2);
        K.text(s.moon >= 0 ? NAMES[s.moon] + " shot the moon!" : "Hand " + (s.hand + 1) + " scores", W / 2, 150, { size: 20, weight: 900 });
        for (var p = 0; p < 4; p++) { K.text(NAMES[p], W / 2 - 110, 190 + p * 30, { size: 17, align: "left" }); K.text((s.moon >= 0 ? (p === s.moon ? "+0" : "+26") : "+" + s.taken[p]) + "   " + s.total[p], W / 2 + 120, 190 + p * 30, { size: 17, align: "right", weight: 800 }); }
        if (s.phase === "hand") K.button("Next hand", W / 2 - 70, 312, 140, 32, { size: 15 });
      }
      if (s.flash) K.text(s.flash.m, W / 2, 110, { size: 20, weight: 900, color: "#ff6b81" });
    },
    down: function (x, y) {
      if (s.phase === "hand") { if (K.hit({ x: W / 2 - 70, y: 312, w: 140, h: 32 }, x, y)) { s.hand++; deal(); } return; }
      if (s.phase === "pass" && s.sel.length === 3 && K.hit(BTN, x, y)) return doPass();
      var rs = handRects(), hit = null; for (var i = rs.length - 1; i >= 0; i--) { var r = rs[i], lift = s.sel.indexOf(r.c) >= 0 ? 22 : 0; if (K.hit({ x: r.x, y: r.y - lift, w: r.w, h: r.h + lift }, x, y)) { hit = r.c; break; } }
      if (!hit) return;
      if (s.phase === "pass") { var k = s.sel.indexOf(hit); if (k >= 0) s.sel.splice(k, 1); else if (s.sel.length < 3) s.sel.push(hit); K.sfx("click"); return; }
      if (s.phase === "play" && s.turn === 0 && s.wait <= 0) { if (legal(0).indexOf(hit) >= 0) play(0, hit); else K.sfx("bad"); }
    },
  };
  K.start(game);
})();
