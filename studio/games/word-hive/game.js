(function () {
  var W = 540, H = 720, R = 52, CX = W / 2, CY = 430, TIME = 180, s;
  function uniq(w) { var m = {}; for (var i = 0; i < w.length; i++) m[w[i]] = 1; return Object.keys(m); }
  function make() {
    var pangrams = WORDS.common.filter(function (w) { return w.length >= 7 && uniq(w).length === 7 && !/s/.test(w); });
    for (var t = 0; t < 80; t++) {
      var p = K.pick(pangrams), L = uniq(p), center = K.pick(L.filter(function (c) { return "aeiou".indexOf(c) < 0; }).concat(L));
      var set = {}; L.forEach(function (c) { set[c] = 1; });
      var sol = WORDS.common.filter(function (w) { if (w.length < 4 || w.indexOf(center) < 0) return false; for (var i = 0; i < w.length; i++) if (!set[w[i]]) return false; return true; });
      if (sol.length >= 12 && sol.length <= 60) return { center: center, outer: K.shuffle(L.filter(function (c) { return c !== center; })), sol: sol };
    }
    return { center: "a", outer: ["r", "t", "i", "n", "g", "e"], sol: [] };
  }
  function cells() {
    var out = [{ x: CX, y: CY, ch: s.center, center: true }];
    for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; out.push({ x: CX + Math.cos(a) * R * 1.8, y: CY + Math.sin(a) * R * 1.8, ch: s.outer[i] }); }
    return out;
  }
  function hex(x, y, r, fill, stroke) { var pts = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } K.poly(pts, fill, stroke, 3); }
  function isPangram(w) { return uniq(w).length === 7; }
  function score(w) { return (w.length === 4 ? 10 : w.length * 10) + (isPangram(w) ? 70 : 0); }
  function submit() {
    var w = s.cur; s.cur = "";
    if (w.length < 4) return flash("Too short", "#ff7a85");
    if (w.indexOf(s.center) < 0) return flash("Missing centre letter", "#ff7a85");
    for (var i = 0; i < w.length; i++) if (w[i] !== s.center && s.outer.indexOf(w[i]) < 0) return flash("Bad letters", "#ff7a85");
    if (s.found.indexOf(w) >= 0) return flash("Already found", "#ffd23d");
    if (!WORDS.isWord(w)) return flash("Not in word list", "#ff7a85");
    s.found.push(w); if (s.sol.indexOf(w) < 0) s.sol.push(w);
    var p = score(w); s.score += p; K.pop("+" + p, CX, CY - 170, "#fff", 26);
    if (isPangram(w)) { flash("PANGRAM!", "#ffd23d"); K.sfx("win"); K.burst(CX, CY, "#ffd23d", 30, 220, 4); } else { flash(["Good!", "Nice!", "Great!", "Superb!"][Math.min(3, w.length - 4)], "#7dffa1"); K.sfx("coin", 0.9 + w.length * 0.05); }
  }
  function flash(m, c) { s.flash = { t: 0.9, m: m, c: c }; if (c === "#ff7a85") K.sfx("bad"); }
  var B = { del: { x: 60, y: 640, w: 120, h: 46 }, mix: { x: 210, y: 640, w: 120, h: 46 }, ent: { x: 360, y: 640, w: 120, h: 46 } };
  var game = {
    title: "Word Hive", size: [W, H], bg: ["#ffe9a8", "#ffd166"], accent: "#e0a100", typing: true,
    how: "Make words of 4+ letters. Every word must use the centre letter.",
    init: function () { var p = make(); s = { center: p.center, outer: p.outer, sol: p.sol, found: [], cur: "", score: 0, time: TIME, flash: null }; if (K.thumb) s.found = p.sol.slice(0, 6); },
    cont: function () { s.time = 60; },
    update: function (dt) { if (s.flash) { s.flash.t -= dt; if (s.flash.t <= 0) s.flash = null; } if (K.thumb) return; s.time -= dt; if (s.time <= 0) { s.time = 0; K.over(s.score, { msg: s.found.length + " words found" }); } },
    draw: function (c) {
      K.text(String(s.score), 24, 34, { size: 26, weight: 900, align: "left", color: "#5a3a00", shadow: false });
      K.text(Math.ceil(s.time) + "s", W - 60, 34, { size: 20, align: "right", color: s.time < 20 ? "#c22" : "#5a3a00", shadow: false });
      var pct = s.found.length / Math.max(1, s.sol.length), ranks = ["Buzzing", "Busy", "Sweet", "Golden", "Queen"], rk = ranks[Math.min(4, Math.floor(pct * 5))];
      K.rr(24, 64, W - 48, 14, 7, "rgba(90,58,0,.15)"); K.rr(24, 64, (W - 48) * Math.min(1, pct), 14, 7, "#5a3a00"); K.text(rk + " · " + s.found.length + " / " + s.sol.length, W / 2, 96, { size: 15, color: "#5a3a00", shadow: false });
      s.found.slice(-12).forEach(function (w, i) { K.text(w, 34 + (i % 4) * 122, 130 + Math.floor(i / 4) * 24, { size: 15, align: "left", color: isPangram(w) ? "#b36b00" : "#5a3a00", weight: isPangram(w) ? 900 : 600, shadow: false }); });
      K.text((s.cur || "").toUpperCase() + (Math.floor(K.t * 2) % 2 ? "|" : " "), CX, 250, { size: 32, weight: 900, color: "#3a2500", shadow: false });
      cells().forEach(function (h) {
        if (!K.spr(h.center ? "hex-center" : "hex", h.x, h.y, R * 2, R * 2)) hex(h.x, h.y, R, h.center ? "#ffb703" : "#fff7e0", "#e0a100");
        K.text(h.ch.toUpperCase(), h.x, h.y + 2, { size: 34, weight: 900, color: "#3a2500", shadow: false });
      });
      K.button("Delete", B.del.x, B.del.y, B.del.w, B.del.h, { size: 16 }); K.button("Shuffle", B.mix.x, B.mix.y, B.mix.w, B.mix.h, { size: 16 }); K.button("Enter", B.ent.x, B.ent.y, B.ent.w, B.ent.h, { size: 16 });
      if (s.flash) K.text(s.flash.m, CX, 212, { size: 20, weight: 900, color: s.flash.c, stroke: "#5a3a00", lw: 4, shadow: false });
    },
    down: function (x, y) {
      var h = cells().find(function (h) { return K.dist(x, y, h.x, h.y) < R * 0.9; });
      if (h) { if (s.cur.length < 20) s.cur += h.ch; K.sfx("click"); return; }
      if (K.hit(B.del, x, y)) s.cur = s.cur.slice(0, -1);
      else if (K.hit(B.mix, x, y)) { s.outer = K.shuffle(s.outer); K.sfx("swish"); }
      else if (K.hit(B.ent, x, y)) submit();
    },
    key: function (k, d) { if (!d) return; if (k === "enter") submit(); else if (k === "backspace") s.cur = s.cur.slice(0, -1); else if (k === " ") s.outer = K.shuffle(s.outer); else if (/^[a-z]$/.test(k) && s.cur.length < 20) s.cur += k; },
  };
  K.start(game);
})();
