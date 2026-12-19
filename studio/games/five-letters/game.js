(function () {
  var W = 540, H = 720, ROWS = 6, L = 5, CS = 62, GX = (W - L * (CS + 8) + 8) / 2, GY = 70, s;
  var GREEN = "#3fae5f", YELLOW = "#d9a520", GREY = "#4a4f60";
  function grade(guess, ans) {
    var res = new Array(L).fill("x"), pool = {};
    for (var i = 0; i < L; i++) { if (guess[i] === ans[i]) res[i] = "g"; else pool[ans[i]] = (pool[ans[i]] || 0) + 1; }
    for (var j = 0; j < L; j++) if (res[j] !== "g" && pool[guess[j]]) { res[j] = "y"; pool[guess[j]]--; }
    return res;
  }
  function type(k) {
    if (s.done) return;
    if (k === "back") { s.cur = s.cur.slice(0, -1); return; }
    if (k === "enter") {
      if (s.cur.length < L) { s.shake = 0.4; s.msg = "Not enough letters"; s.msgT = 1.2; K.sfx("bad"); return; }
      if (!WORDS.isWord(s.cur)) { s.shake = 0.4; s.msg = "Not in the word list"; s.msgT = 1.2; K.sfx("bad"); return; }
      var r = grade(s.cur, s.ans); s.rows.push({ w: s.cur, r: r, t: 0 }); s.cur = "";
      r.forEach(function (v, i) { var ch = s.rows[s.rows.length - 1].w[i], rank = { g: 3, y: 2, x: 1 }[v]; if ((s.keys[ch] || 0) < rank) s.keys[ch] = rank; });
      K.sfx("place");
      if (r.every(function (v) { return v === "g"; })) { s.done = true; K.sfx("win"); var n = s.rows.length; setTimeout(function () { K.over((ROWS + 1 - n) * 100, { win: true, msg: ["Genius!", "Magnificent!", "Impressive!", "Splendid!", "Great!", "Phew!"][n - 1] }); }, 1400); }
      else if (s.rows.length >= ROWS) { s.done = true; K.sfx("lose"); s.msg = s.ans.toUpperCase(); s.msgT = 99; setTimeout(function () { K.over(0, { msg: "The word was " + s.ans.toUpperCase() }); }, 1800); }
      return;
    }
    if (/^[a-z]$/.test(k) && s.cur.length < L) { s.cur += k; K.sfx("tick", 1.4); }
  }
  var game = {
    title: "Five Letters", size: [W, H], bg: "#16181f", accent: GREEN,
    how: "Guess the five-letter word in six tries.",
    init: function () {
      s = { ans: WORDS.random(5), rows: [], cur: "", keys: {}, done: false, shake: 0, msg: null, msgT: 0 };
      if (K.thumb) { s.rows = [{ w: "stare", r: grade("stare", "store"), t: 9 }, { w: "store", r: grade("store", "store"), t: 9 }]; s.ans = "store"; }
    },
    update: function (dt) { s.shake = Math.max(0, s.shake - dt); s.msgT -= dt; s.rows.forEach(function (r) { r.t += dt; }); },
    draw: function (c) {
      for (var r = 0; r < ROWS; r++) {
        var row = s.rows[r], cur = r === s.rows.length, ox = cur && s.shake ? Math.sin(s.shake * 50) * 8 : 0;
        for (var i = 0; i < L; i++) {
          var x = GX + i * (CS + 8) + ox, y = GY + r * (CS + 8), ch = row ? row.w[i] : cur ? s.cur[i] : null;
          if (row) {
            var flip = K.clamp((row.t - i * 0.18) / 0.3, 0, 1), sy = Math.abs(Math.cos(flip * Math.PI)), shown = flip > 0.5;
            c.save(); c.translate(x + CS / 2, y + CS / 2); c.scale(1, Math.max(0.05, sy));
            K.rr(-CS / 2, -CS / 2, CS, CS, 6, shown ? { g: GREEN, y: YELLOW, x: GREY }[row.r[i]] : "#1f222b", shown ? null : "#565b6b", 2);
            K.text(ch.toUpperCase(), 0, 2, { size: 32, weight: 900, shadow: false });
            c.restore();
          } else {
            K.rr(x, y, CS, CS, 6, null, ch ? "#8a92a6" : "#3a3f4d", 2);
            if (ch) K.text(ch.toUpperCase(), x + CS / 2, y + CS / 2 + 2, { size: 32, weight: 900, shadow: false });
          }
        }
      }
      var colors = {}; for (var k in s.keys) colors[k] = ["", GREY, YELLOW, GREEN][s.keys[k]];
      Kbd.draw(H - 196, colors);
      if (s.msgT > 0 && s.msg) { K.rr(W / 2 - 130, 20, 260, 40, 10, "#f4f4f4"); K.text(s.msg, W / 2, 41, { size: 18, weight: 900, color: "#16181f", shadow: false }); }
    },
    down: function (x, y) { var k = Kbd.hit(x, y); if (k) type(k); },
    key: function (k, d) { if (!d) return; if (k === "backspace") type("back"); else if (k === "enter") type("enter"); else if (/^[a-z]$/.test(k)) type(k); },
    keyRepeat: true, typing: true,
  };
  K.start(game);
})();
