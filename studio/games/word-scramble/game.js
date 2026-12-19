(function () {
  var W = 540, H = 720, TIME = 120, s;
  function counts(w) { var m = {}; for (var i = 0; i < w.length; i++) m[w[i]] = (m[w[i]] || 0) + 1; return m; }
  function fits(w, m) { var c = {}; for (var i = 0; i < w.length; i++) { c[w[i]] = (c[w[i]] || 0) + 1; if (c[w[i]] > (m[w[i]] || 0)) return false; } return true; }
  function round() {
    var base, subs;
    for (var t = 0; t < 60; t++) {
      base = WORDS.random(K.pick([6, 6, 7]));
      var m = counts(base);
      subs = WORDS.common.filter(function (w) { return w.length >= 3 && w.length <= base.length && fits(w, m); });
      if (subs.length >= 6) break;
    }
    subs.sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); });
    s.base = base; s.subs = subs.slice(0, 18); if (s.subs.indexOf(base) < 0) s.subs[s.subs.length - 1] = base;
    s.subs.sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); });
    s.found = {}; s.letters = K.shuffle(base.split("").map(function (ch, i) { return { ch: ch, id: i }; })); s.picked = []; s.time = TIME; s.round++;
  }
  function word() { return s.picked.map(function (i) { return s.letters[i].ch; }).join(""); }
  function submit() {
    var w = word(); s.picked = [];
    if (w.length < 3) return;
    if (s.found[w]) { s.flash = { t: 0.6, c: "#ffd23d", m: "Already found" }; K.sfx("tick"); return; }
    var listed = s.subs.indexOf(w) >= 0;
    if (!listed && !(WORDS.isWord(w))) { s.flash = { t: 0.6, c: "#ff5a6a", m: "Not a word" }; K.sfx("bad"); return; }
    s.found[w] = true; var pts = w.length * w.length * 10; s.score += pts; K.pop("+" + pts, W / 2, 470, "#7dffa1", 26); K.sfx("coin", 0.8 + w.length * 0.08);
    if (w.length === s.base.length) { s.solved = true; s.flash = { t: 1, c: "#7dffa1", m: "Full word!" }; K.sfx("win"); }
    if (!listed) s.extra = (s.extra || 0) + 1;
  }
  function tiles() {
    var n = s.letters.length, tw = 62, gap = 8, x0 = (W - n * tw - (n - 1) * gap) / 2;
    return s.letters.map(function (l, i) { return { x: x0 + i * (tw + gap), y: 560, w: tw, h: 70, i: i }; });
  }
  var BTN = { shuffle: { x: 40, y: 650, w: 130, h: 46 }, clear: { x: 205, y: 650, w: 130, h: 46 }, enter: { x: 370, y: 650, w: 130, h: 46 } };
  var game = {
    title: "Word Scramble", size: [W, H], bg: ["#3b1d6e", "#1a1036"], accent: "#ffb347", typing: true,
    how: "Make words from the letters. Find the full word to unlock the next round.",
    init: function () { s = { score: 0, round: 0, flash: null }; round(); if (K.thumb) s.subs.slice(0, 5).forEach(function (w) { s.found[w] = true; }); },
    update: function (dt) {
      if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; }
      if (K.thumb) return;
      s.time -= dt;
      if (s.time <= 0) {
        if (s.solved) { s.solved = false; s.score += Math.round(Object.keys(s.found).length * 20); round(); K.sfx("power"); }
        else { s.time = 0; K.over(s.score, { msg: "The word was " + s.base.toUpperCase() }); }
      }
    },
    draw: function (c) {
      K.text("Round " + s.round, 24, 34, { size: 18, align: "left", color: "#cbb8ff", shadow: false });
      K.text(String(s.score), W / 2, 34, { size: 26, weight: 900 });
      K.text(Math.ceil(s.time) + "s", W - 60, 34, { size: 20, align: "right", color: s.time < 15 ? "#ff7a85" : "#fff" });
      var cols = 3, cw = (W - 40) / cols;
      s.subs.forEach(function (w, i) {
        var x = 20 + (i % cols) * cw + 10, y = 80 + Math.floor(i / cols) * 46, got = s.found[w], show = got || (s.time <= 0);
        for (var j = 0; j < w.length; j++) {
          K.rr(x + j * 21, y, 19, 26, 4, got ? "#ffb347" : "rgba(255,255,255,.12)");
          if (show) K.text(w[j].toUpperCase(), x + j * 21 + 9.5, y + 14, { size: 14, weight: 900, color: got ? "#2a1450" : "#fff", shadow: false });
        }
      });
      if (s.solved) K.text("Full word found — next round when time is up, or press ⏭", W / 2, 500, { size: 14, color: "#7dffa1", shadow: false });
      var cur = word();
      K.rr(60, 516, W - 120, 34, 10, "rgba(0,0,0,.25)");
      K.text(cur.toUpperCase() || " ", W / 2, 534, { size: 24, weight: 900, color: "#fff" });
      tiles().forEach(function (t) {
        var used = s.picked.indexOf(t.i) >= 0;
        if (!K.spr("tile", t.x, t.y, t.w, t.h)) K.rr(t.x, t.y, t.w, t.h, 12, used ? "rgba(255,255,255,.15)" : "#fff3d6", used ? null : "#ffb347", 3);
        if (!used) K.text(s.letters[t.i].ch.toUpperCase(), t.x + t.w / 2, t.y + t.h / 2 + 2, { size: 34, weight: 900, color: "#3b1d6e", shadow: false });
      });
      K.button("Shuffle", BTN.shuffle.x, BTN.shuffle.y, BTN.shuffle.w, BTN.shuffle.h, { size: 16 });
      K.button(s.solved ? "Next ⏭" : "Clear", BTN.clear.x, BTN.clear.y, BTN.clear.w, BTN.clear.h, { size: 16 });
      K.button("Enter", BTN.enter.x, BTN.enter.y, BTN.enter.w, BTN.enter.h, { size: 16 });
      if (s.flash) K.text(s.flash.m, W / 2, 488, { size: 20, weight: 900, color: s.flash.c });
    },
    down: function (x, y) {
      var t = tiles().find(function (t) { return K.hit(t, x, y); });
      if (t) { var at = s.picked.indexOf(t.i); if (at >= 0) s.picked.splice(at, 1); else s.picked.push(t.i); K.sfx("click"); return; }
      if (K.hit(BTN.shuffle, x, y)) { var ch = s.letters; s.picked = []; s.letters = K.shuffle(ch); K.sfx("swish"); }
      else if (K.hit(BTN.clear, x, y)) { if (s.solved) { s.solved = false; s.score += Math.round(s.time) * 5; round(); K.sfx("power"); } else s.picked = []; }
      else if (K.hit(BTN.enter, x, y)) submit();
    },
    key: function (k, d) {
      if (!d) return;
      if (k === "enter") return submit();
      if (k === "backspace") { s.picked.pop(); return; }
      if (k === " ") { s.picked = []; s.letters = K.shuffle(s.letters); return; }
      if (/^[a-z]$/.test(k)) { for (var i = 0; i < s.letters.length; i++) if (s.letters[i].ch === k && s.picked.indexOf(i) < 0) { s.picked.push(i); K.sfx("click"); return; } }
    },
  };
  K.start(game);
})();
