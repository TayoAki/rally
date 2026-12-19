(function () {
  var W = 540, H = 720, LANES = 4, LW = 110, LX = (W - LANES * LW) / 2, HITY = H - 130, SPEED = 420, LEN = 96;
  var COLS = ["#ff5c6c", "#ffd166", "#5ee38b", "#3ccfe0"], KEYS = ["d", "f", "j", "k"], SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
  var s;
  function build() {
    var bpm = s.bpm, beat = 60 / bpm, notes = [], root = K.pick([220, 247, 262, 196]);
    var t = 2, bar = 0, prev = 0;
    while (t < LEN) {
      var density = Math.min(0.35 + t / LEN * 0.55, 0.9);
      for (var step = 0; step < 8; step++) {
        var tt = t + step * beat / 2;
        var onBeat = step % 2 === 0;
        if ((onBeat && Math.random() < density) || (!onBeat && Math.random() < density * 0.35)) {
          var lane = K.clamp(prev + K.ri(-2, 2), 0, 3); prev = lane;
          notes.push({ t: tt, lane: lane, f: root * Math.pow(2, SCALE[(lane * 2 + bar) % SCALE.length] / 12), hit: false, miss: false });
          if (t > LEN * 0.5 && onBeat && Math.random() < 0.12) notes.push({ t: tt, lane: (lane + 2) % 4, f: root * 1.5, hit: false, miss: false });
        }
      }
      t += beat * 4; bar++;
    }
    s.notes = notes; s.beat = beat; s.root = root;
  }
  function judge(lane) {
    s.flash[lane] = 0.12;
    var best = null, bd = 1;
    s.notes.forEach(function (n) { if (!n.hit && !n.miss && n.lane === lane) { var d = Math.abs(n.t - s.time); if (d < bd) { bd = d; best = n; } } });
    if (!best || bd > 0.16) { K.sfx("tick", 0.6); return; }
    best.hit = true;
    var q = bd < 0.055 ? "Perfect" : bd < 0.11 ? "Great" : "Good", pts = { Perfect: 100, Great: 60, Good: 30 }[q];
    s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo); s.health = Math.min(1, s.health + 0.02);
    var mult = 1 + Math.min(Math.floor(s.combo / 10), 4);
    s.score += pts * mult; s.judge = { q: q, t: 0.5, col: COLS[lane] };
    K.note(best.f, 0.18, "triangle", 0.12); K.note(best.f * 2, 0.08, "sine", 0.04);
    K.burst(LX + lane * LW + LW / 2, HITY, COLS[lane], 10, 180, 3);
  }
  var game = {
    title: "Beat Tap", size: [W, H], bg: ["#1d0f3a", "#08040f"], accent: "#b47cff",
    how: "Press D F J K or tap the lanes as notes hit the line.",
    init: function () {
      s = { time: -1.5, bpm: K.ri(108, 128), score: 0, combo: 0, maxCombo: 0, health: 1, flash: [0, 0, 0, 0], judge: null, lastBeat: -1, hits: 0 };
      build();
      if (K.thumb) s.time = 12;
    },
    update: function (dt) {
      s.time += dt;
      var b = Math.floor(s.time / s.beat);
      if (b !== s.lastBeat && s.time > 0) {
        s.lastBeat = b;
        K.tone(110, 45, 0.12, "sine", 0.18);
        if (b % 2) K.tone(4000, 2000, 0.04, "noise", 0.04);
        if (b % 4 === 0) K.tone(s.root / 2, s.root / 2, s.beat * 0.9, "triangle", 0.05);
      }
      s.notes.forEach(function (n) {
        if (!n.hit && !n.miss && s.time - n.t > 0.16) { n.miss = true; s.combo = 0; s.health -= 0.07; s.judge = { q: "Miss", t: 0.5, col: "#ff5c6c" }; }
      });
      for (var i = 0; i < 4; i++) s.flash[i] = Math.max(0, s.flash[i] - dt);
      if (s.judge) { s.judge.t -= dt; if (s.judge.t <= 0) s.judge = null; }
      if (s.health <= 0) return K.over(s.score, { msg: "Out of rhythm" });
      if (s.time > LEN + 1.5) return K.over(s.score + s.maxCombo * 10, { win: true, msg: "Song complete!" });
    },
    draw: function (c) {
      K.bgArt();
      for (var i = 0; i < LANES; i++) {
        var x = LX + i * LW;
        K.rr(x + 4, 0, LW - 8, H, 0, "rgba(255,255,255," + (0.03 + s.flash[i] * 1.2) + ")");
        K.rr(x + 8, HITY - 14, LW - 16, 28, 14, null, COLS[i], 3);
        K.text(KEYS[i].toUpperCase(), x + LW / 2, HITY + 50, { size: 18, color: "rgba(255,255,255,.4)" });
      }
      s.notes.forEach(function (n) {
        if (n.hit) return;
        var y = HITY - (n.t - s.time) * SPEED;
        if (y < -40 || y > H + 40) return;
        var x = LX + n.lane * LW + LW / 2;
        if (K.img("note")) { K.spr("note", x, y, LW - 20, 34); c.globalCompositeOperation = "multiply"; K.rr(x - (LW - 20) / 2, y - 17, LW - 20, 34, 14, n.miss ? "#555" : COLS[n.lane]); c.globalCompositeOperation = "source-over"; return; }
        K.glow(COLS[n.lane], n.miss ? 0 : 14);
        K.rr(x - LW / 2 + 12, y - 15, LW - 24, 30, 15, n.miss ? "rgba(120,120,120,.5)" : COLS[n.lane]);
        K.noGlow(); K.rr(x - LW / 2 + 20, y - 10, LW - 40, 6, 3, "rgba(255,255,255,.5)");
      });
      K.text(String(s.score), 16, 30, { size: 26, align: "left", weight: 900 });
      if (s.combo > 4) K.text(s.combo + " combo  x" + (1 + Math.min(Math.floor(s.combo / 10), 4)), W / 2, 72, { size: 20, color: "#ffd166" });
      K.rr(W / 2 - 100, 22, 200, 10, 5, "rgba(255,255,255,.15)"); K.rr(W / 2 - 100, 22, 200 * Math.max(0, s.health), 10, 5, s.health > 0.3 ? "#5ee38b" : "#ff5c6c");
      K.rr(0, H - 4, W * K.clamp(s.time / LEN, 0, 1), 4, 0, "#b47cff");
      if (s.judge) K.text(s.judge.q, W / 2, HITY - 70, { size: 30, weight: 900, color: s.judge.col });
      if (s.time < 0) K.text("Get ready…", W / 2, H / 2, { size: 30, weight: 900 });
    },
    down: function (x) { var l = Math.floor((x - LX) / LW); if (l >= 0 && l < 4) judge(l); },
    key: function (k, d) { var l = KEYS.indexOf(k); if (l < 0) l = ["arrowleft", "arrowdown", "arrowup", "arrowright"].indexOf(k); if (d && l >= 0) judge(l); },
  };
  K.start(game);
})();
