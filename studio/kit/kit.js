/* Rally Kit: the small shared engine behind every Rally Studio game.
 *
 * A game calls K.start({...}) once. The kit owns the canvas (scaled to fit any frame, sharp on
 * high-DPI screens), input (mouse, touch, keyboard), sound (synthesised, no files), sprites (an
 * artist's PNG when one is present in assets/, otherwise the game's own vector fallback), the
 * title / game-over / continue screens, and every Rally SDK call (gameplayStart/Stop, roundEnd,
 * save/load, rewardedAd, pause/resume).
 *
 * Game object:
 *   title, size:[w,h], bg:'#hex' | ['#top','#bottom'], accent:'#hex', how:'Tap to flap'
 *   modes:[{id,label}]           optional title-screen choices (e.g. vs computer / 2 players)
 *   init(mode)                    start a fresh round (also used for the title-screen backdrop)
 *   update(dt)                    seconds since last frame, only while playing
 *   draw(c)                       c is the 2D context in game coordinates; always called
 *   down(x,y) move(x,y) up(x,y)   pointer, in game coordinates
 *   key(k, isDown)                k is e.key lower-cased ('arrowleft', ' ', 'a', 'enter')
 *   cont()                        optional: revive after a rewarded ad ("Continue?")
 *   bestLabel                     optional label for the best score (default "Best")
 * K.over(score, {win, msg})       end the round; the kit reports it and shows the result screen.
 */
(function () {
  "use strict";
  var cv = document.getElementById("c"), c = cv.getContext("2d");
  var G = null, assets = {}, dpr = 1, scale = 1, ox = 0, oy = 0, last = 0, acx = null, master = null;
  var particles = [], pops = [], shakeAmt = 0, overInfo = null, contUsed = false, roundReported = false, contTimer = 0;
  var params = new URLSearchParams(location.search);
  var THUMB = params.has("thumb");
  var R = window.Rally;
  var gameKey = (document.title || "game").toLowerCase().replace(/[^a-z0-9]+/g, "-");

  var K = {
    W: 0, H: 0, t: 0, state: "loading", mode: null, paused: false, best: 0, muted: false,
    keys: {}, ptr: { x: 0, y: 0, down: false }, c: c, thumb: THUMB,
  };
  window.K = K; K.ctx = c;

  /* ---------- math ---------- */
  K.rand = function (a, b) { return b === undefined ? Math.random() * (a || 1) : a + Math.random() * (b - a); };
  K.ri = function (a, b) { return Math.floor(K.rand(a, b + 1)); };
  K.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  K.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  K.lerp = function (a, b, t) { return a + (b - a) * t; };
  K.dist = function (ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); };
  K.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  K.rng = function (seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
  K.hit = function (r, x, y) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; };
  K.ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  K.hsl = function (h, s, l, a) { return "hsla(" + h + "," + (s == null ? 80 : s) + "%," + (l == null ? 60 : l) + "%," + (a == null ? 1 : a) + ")"; };

  /* ---------- storage (Rally.save when hosted, localStorage otherwise) ---------- */
  K.save = function (k, v) {
    if (R && R.save) return R.save(k, v);
    try { localStorage.setItem("rk:" + gameKey + ":" + k, JSON.stringify(v)); } catch (e) {}
  };
  K.load = function (k, d) {
    if (R && R.load) return R.load(k, d);
    try { var v = localStorage.getItem("rk:" + gameKey + ":" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  };

  /* ---------- drawing ---------- */
  var FONT = 'ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif';
  K.font = FONT;
  K.text = function (s, x, y, o) {
    o = o || {};
    c.save();
    c.font = (o.weight || 700) + " " + (o.size || 20) + "px " + FONT;
    c.textAlign = o.align || "center";
    c.textBaseline = o.base || "middle";
    if (o.shadow !== false) { c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = o.blur || 6; c.shadowOffsetY = 2; }
    if (o.stroke) { c.lineWidth = o.lw || 4; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(s, x, y); }
    c.fillStyle = o.color || "#fff";
    c.fillText(s, x, y);
    c.restore();
  };
  /* Split text into lines no wider than maxW in the given font. */
  function wrapText(str, maxW, font) {
    c.save(); c.font = font;
    var words = String(str).split(" "), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); c.restore(); return lines;
  }
  K.wrap = wrapText;
  K.rr = function (x, y, w, h, r, fill, stroke, lw) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); }
  };
  K.circle = function (x, y, r, fill, stroke, lw) {
    c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); }
  };
  K.line = function (x1, y1, x2, y2, color, lw) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = color; c.lineWidth = lw || 2; c.lineCap = "round"; c.stroke();
  };
  K.poly = function (pts, fill, stroke, lw) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); }
  };
  K.grad = function (x1, y1, x2, y2, stops) {
    var g = c.createLinearGradient(x1, y1, x2, y2);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  };
  K.glow = function (color, blur) { c.shadowColor = color; c.shadowBlur = blur; };
  K.noGlow = function () { c.shadowColor = "transparent"; c.shadowBlur = 0; };
  /** A shaded ball: base color, highlight, soft shadow. */
  K.ball = function (x, y, r, color, hi) {
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, hi || "#ffffff"); g.addColorStop(0.25, color); g.addColorStop(1, K.shade(color, -0.35));
    K.circle(x, y, r, g);
  };
  /** Lighten (amt>0) or darken (amt<0) a #rrggbb color. */
  K.shade = function (hex, amt) {
    if (hex[0] !== "#" || hex.length !== 7) return hex;
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (v) { return Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt); };
    return "#" + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  };

  /* ---------- sprites: artist art when present, vector fallback otherwise ---------- */
  K.img = function (key) { return assets[key] || null; };
  /** Draws sprite `key` centred at x,y, size w x h. Returns false (draw your fallback) when no art exists. */
  K.spr = function (key, x, y, w, h, o) {
    var im = assets[key];
    if (!im) return false;
    o = o || {};
    c.save();
    c.translate(x, y);
    if (o.rot) c.rotate(o.rot);
    if (o.flip) c.scale(-1, 1);
    if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.drawImage(o.tint ? tinted(im, key, o.tint) : im, -w / 2, -h / 2, w, h);
    c.restore();
    return true;
  };
  /* A copy of an image multiplied by a colour (for one piece of art shared by two players), cached per colour. */
  var tintCache = {};
  function tinted(im, key, col) {
    var id = key + "|" + col;
    if (tintCache[id]) return tintCache[id];
    var cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height;
    var x = cv.getContext("2d"); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = "multiply"; x.fillStyle = col; x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = "destination-in"; x.drawImage(im, 0, 0);
    return (tintCache[id] = cv);
  }
  /** Full-area background art; false when none. */
  K.bgArt = function (key) {
    var im = assets[key || "background"];
    if (!im) return false;
    var s = Math.max(K.W / im.width, K.H / im.height);
    c.drawImage(im, (K.W - im.width * s) / 2, (K.H - im.height * s) / 2, im.width * s, im.height * s);
    return true;
  };

  /* ---------- effects ---------- */
  K.burst = function (x, y, color, n, speed, size) {
    n = n || 14; speed = speed || 220;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
      particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.5, max: 1, color: color, r: (size || 4) * (0.5 + Math.random()) });
    }
  };
  K.pop = function (s, x, y, color, size) { pops.push({ s: String(s), x: x, y: y, color: color || "#fff", life: 1, size: size || 22 }); };
  K.shake = function (a) { shakeAmt = Math.max(shakeAmt, a || 8); };
  K.vibrate = function (ms) { try { navigator.vibrate && navigator.vibrate(ms || 20); } catch (e) {} };

  /* ---------- buttons (immediate mode) ---------- */
  K.button = function (label, x, y, w, h, o) {
    o = o || {};
    var r = { x: x, y: y, w: w, h: h };
    var hov = K.hit(r, K.ptr.x, K.ptr.y);
    c.save();
    K.glow("rgba(0,0,0,.35)", 12);
    K.rr(x, y, w, h, o.r == null ? h / 2 : o.r, o.fill || (hov ? K.shade(G.accent, 0.12) : G.accent));
    K.noGlow();
    if (o.stroke) K.rr(x, y, w, h, o.r == null ? h / 2 : o.r, null, o.stroke, 2);
    c.restore();
    K.text(label, x + w / 2, y + h / 2 + 1, { size: o.size || Math.round(h * 0.42), color: o.color || "#fff", shadow: false });
    return r;
  };

  /* ---------- sound (synthesised) ---------- */
  var SFX = {
    blip: [[660, 880], 0.06, "square", 0.08], click: [[520, 520], 0.03, "square", 0.05], tick: [[1200, 1200], 0.02, "square", 0.03],
    jump: [[300, 700], 0.14, "square", 0.08], coin: [[880, 1320], 0.12, "square", 0.07], pop: [[400, 900], 0.06, "sine", 0.12],
    hit: [[220, 110], 0.1, "sawtooth", 0.1], shoot: [[900, 200], 0.08, "square", 0.06], boom: [[160, 40], 0.35, "noise", 0.25],
    lose: [[440, 110], 0.5, "triangle", 0.15], win: [[523, 1046], 0.4, "triangle", 0.12], place: [[300, 260], 0.05, "triangle", 0.12],
    swish: [[800, 300], 0.12, "noise", 0.06], power: [[300, 1200], 0.3, "square", 0.06], bad: [[200, 150], 0.2, "square", 0.08],
  };
  function audio() {
    if (acx) return acx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      acx = new AC(); master = acx.createGain(); master.gain.value = K.muted ? 0 : 0.6; master.connect(acx.destination);
    } catch (e) { acx = null; }
    return acx;
  }
  K.tone = function (f1, f2, dur, type, vol, delay) {
    var a = audio(); if (!a || K.muted) return;
    var t0 = a.currentTime + (delay || 0), g = a.createGain();
    g.gain.setValueAtTime(vol || 0.1, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(master);
    if (type === "noise") {
      var len = Math.max(1, Math.floor(a.sampleRate * dur)), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = a.createBufferSource(); src.buffer = buf;
      var flt = a.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.setValueAtTime(f1 * 8, t0); flt.frequency.exponentialRampToValueAtTime(Math.max(40, f2 * 4), t0 + dur);
      src.connect(flt); flt.connect(g); src.start(t0); src.stop(t0 + dur);
    } else {
      var o = a.createOscillator(); o.type = type || "square";
      o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
      o.connect(g); o.start(t0); o.stop(t0 + dur + 0.02);
    }
  };
  K.sfx = function (name, pitch) {
    var s = SFX[name]; if (!s) return;
    var p = pitch || 1;
    K.tone(s[0][0] * p, s[0][1] * p, s[1], s[2], s[3]);
    if (name === "win") { K.tone(659 * p, 1318 * p, 0.3, "triangle", 0.1, 0.12); K.tone(784 * p, 1568 * p, 0.4, "triangle", 0.1, 0.24); }
  };
  K.note = function (freq, dur, type, vol) { K.tone(freq, freq, dur || 0.2, type || "triangle", vol || 0.1); };

  /* ---------- canvas fit ---------- */
  function fit() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    scale = Math.min(w / K.W, h / K.H);
    ox = (w - K.W * scale) / 2; oy = (h - K.H * scale) / 2;
  }
  function toGame(e) { return { x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale }; }

  /* ---------- screens ---------- */
  var ui = { play: null, modes: [], again: null, cont: null, skip: null, mute: null };
  function muteRect() { return { x: K.W - 44, y: 6, w: 38, h: 38 }; }
  function drawMute() {
    if (THUMB) return;
    var r = muteRect();
    K.rr(r.x, r.y, r.w, r.h, 10, "rgba(0,0,0,.28)");
    c.save(); c.translate(r.x + 19, r.y + 19); c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-9, -4); c.lineTo(-4, -4); c.lineTo(2, -10); c.lineTo(2, 10); c.lineTo(-4, 4); c.lineTo(-9, 4); c.closePath(); c.fill();
    if (K.muted) { c.beginPath(); c.moveTo(6, -5); c.lineTo(13, 5); c.moveTo(13, -5); c.lineTo(6, 5); c.stroke(); }
    else { c.beginPath(); c.arc(4, 0, 6, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(4, 0, 10, -0.8, 0.8); c.stroke(); }
    c.restore();
  }
  function veil(a) { c.fillStyle = "rgba(6,8,14," + a + ")"; c.fillRect(0, 0, K.W, K.H); }
  function panelW() { return Math.min(K.W - 40, 420); }
  function drawTitle() {
    if (THUMB) {
      veil(0.12);
      var tw = Math.min(K.W - 24, 560), th = Math.min(96, K.W * 0.2), ty = K.H * 0.5 - th / 2;
      K.glow("rgba(0,0,0,.5)", 30);
      K.rr(K.W / 2 - tw / 2, ty, tw, th, th / 2, K.shade(G.accent, -0.15));
      K.noGlow();
      K.rr(K.W / 2 - tw / 2 + 4, ty + 4, tw - 8, th * 0.42, th / 2.4, "rgba(255,255,255,.14)");
      K.text(G.title, K.W / 2, ty + th / 2 + 2, { size: Math.min(th * 0.5, (tw - 40) / Math.max(5, G.title.length) * 1.75), weight: 900, blur: 10 });
      return;
    }
    veil(0.55);
    var cx = K.W / 2, cy = K.H / 2, size = Math.min(64, (K.W - 40) / Math.max(6, G.title.length) * 1.6);
    var howLines = THUMB || !G.how ? [] : wrapText(G.how, K.W - 48, "600 17px " + FONT), lift = Math.max(0, howLines.length - 1) * 22;
    if (!K.spr("logo", cx, cy - 90 - lift, Math.min(K.W * 0.8, 420), Math.min(K.W * 0.8, 420) / 2.5)) {
      K.text(G.title, cx, cy - 70 - lift, { size: size, weight: 900, blur: 18 });
    }
    if (THUMB) return;
    howLines.forEach(function (ln, i) { K.text(ln, cx, cy - 18 - lift + i * 22, { size: 17, weight: 600, color: "rgba(255,255,255,.85)" }); });
    var bw = Math.min(260, K.W - 60);
    ui.modes = [];
    if (G.modes && G.modes.length) {
      for (var i = 0; i < G.modes.length; i++) {
        ui.modes.push({ id: G.modes[i].id, r: K.button(G.modes[i].label, cx - bw / 2, cy + 20 + i * 62, bw, 50) });
      }
      ui.play = null;
    } else {
      ui.play = K.button("Play", cx - bw / 2, cy + 20, bw, 56, { size: 24 });
    }
    if (K.best > 0) K.text((G.bestLabel || "Best") + ": " + K.best.toLocaleString("en-US"), cx, cy + 20 + Math.max(1, ui.modes.length) * 62 + 24, { size: 16, weight: 600, color: "rgba(255,255,255,.75)" });
  }
  function drawOver() {
    veil(0.62);
    var cx = K.W / 2, cy = K.H / 2, bw = Math.min(260, K.W - 60), o = overInfo;
    if (K.state === "continue") {
      K.text("Keep going?", cx, cy - 90, { size: 40, weight: 900 });
      K.text("Score " + o.score.toLocaleString("en-US"), cx, cy - 46, { size: 20, weight: 700, color: "rgba(255,255,255,.85)" });
      ui.cont = K.button("Continue  ▶  (watch ad)", cx - (bw + 40) / 2, cy - 10, bw + 40, 56, { size: 19 });
      var left = Math.max(0, Math.ceil(contTimer));
      ui.skip = K.button("No thanks (" + left + ")", cx - bw / 2, cy + 62, bw, 44, { fill: "rgba(255,255,255,.12)", size: 16 });
      return;
    }
    K.text(o.msg || (o.win ? "You win!" : "Game over"), cx, cy - 100, { size: o.msg && o.msg.length > 14 ? 32 : 42, weight: 900 });
    K.text(o.score.toLocaleString("en-US"), cx, cy - 40, { size: 56, weight: 900, color: G.accent });
    K.text(o.newBest ? "New best!" : (G.bestLabel || "Best") + ": " + K.best.toLocaleString("en-US"), cx, cy + 6, { size: 18, weight: 700, color: o.newBest ? "#ffd166" : "rgba(255,255,255,.75)" });
    ui.again = K.button(G.againLabel || "Play again", cx - bw / 2, cy + 40, bw, 56, { size: 22 });
    if (G.modes && G.modes.length > 1) ui.menu = K.button("Menu", cx - bw / 2, cy + 108, bw, 44, { fill: "rgba(255,255,255,.12)", size: 16 });
    else ui.menu = null;
  }
  function drawPaused() {
    veil(0.5);
    K.text("Paused", K.W / 2, K.H / 2 - 10, { size: 40, weight: 900 });
    K.text("Tap to resume", K.W / 2, K.H / 2 + 34, { size: 18, color: "rgba(255,255,255,.8)" });
  }

  /* ---------- round flow ---------- */
  function begin(mode) {
    K.mode = mode == null ? K.mode : mode;
    contUsed = false; roundReported = false; overInfo = null; particles = []; pops = [];
    G.init(K.mode);
    K.state = "play";
    if (R && R.gameplayStart) R.gameplayStart();
    audio();
  }
  function report() {
    if (roundReported) return;
    roundReported = true;
    var s = Math.max(0, Math.floor(overInfo.score || 0));
    if (R && R.roundEnd) R.roundEnd(s); // also triggers Rally's between-rounds ad break
  }
  K.over = function (score, o) {
    if (K.state !== "play") return;
    o = o || {};
    score = Math.max(0, Math.floor(score || 0));
    overInfo = { score: score, win: !!o.win, msg: o.msg || null, newBest: false };
    if (G.cont && !contUsed && !o.win && !o.final && score > 0) {
      K.state = "continue"; contTimer = 6;
      if (R && R.gameplayStop) R.gameplayStop();
      return;
    }
    finish();
  };
  function finish() {
    if (overInfo.score > K.best) { K.best = overInfo.score; overInfo.newBest = true; K.save("best", K.best); }
    K.state = "over";
    if (R && R.gameplayStop) R.gameplayStop();
    report();
  }
  function tryContinue() {
    contUsed = true;
    var p = R && R.rewardedAd ? R.rewardedAd() : Promise.resolve(true);
    K.state = "wait";
    p.then(function (ok) {
      if (ok) { G.cont(); K.state = "play"; if (R && R.gameplayStart) R.gameplayStart(); }
      else finish();
    }, function () { finish(); });
  }

  /* ---------- input ---------- */
  function onDown(e) {
    try { window.focus(); } catch (x) {}
    audio();
    if (acx && acx.state === "suspended") acx.resume();
    var p = toGame(e); K.ptr.x = p.x; K.ptr.y = p.y; K.ptr.down = true;
    if (K.hit(muteRect(), p.x, p.y)) { K.muted = !K.muted; K.save("muted", K.muted); if (master) master.gain.value = K.muted ? 0 : 0.6; return; }
    if (K.paused) { K.paused = false; return; }
    if (K.state === "title") {
      for (var i = 0; i < ui.modes.length; i++) if (K.hit(ui.modes[i].r, p.x, p.y)) { K.sfx("click"); begin(ui.modes[i].id); return; }
      if (!ui.modes.length) { K.sfx("click"); begin(null); }
      return;
    }
    if (K.state === "continue") {
      if (K.hit(ui.cont, p.x, p.y)) { K.sfx("click"); tryContinue(); }
      else if (K.hit(ui.skip, p.x, p.y)) { K.sfx("click"); finish(); }
      return;
    }
    if (K.state === "over") {
      if (K.hit(ui.again, p.x, p.y)) { K.sfx("click"); begin(K.mode); }
      else if (K.hit(ui.menu, p.x, p.y)) { K.sfx("click"); toTitle(); }
      return;
    }
    if (K.state === "play" && G.down) G.down(p.x, p.y, e);
  }
  function onMove(e) {
    var p = toGame(e); K.ptr.x = p.x; K.ptr.y = p.y;
    if (K.state === "play" && !K.paused && G.move) G.move(p.x, p.y, K.ptr.down, e);
  }
  function onUp(e) {
    var p = toGame(e); K.ptr.down = false;
    if (K.state === "play" && !K.paused && G.up) G.up(p.x, p.y, e);
  }
  var BLOCK = { " ": 1, arrowup: 1, arrowdown: 1, arrowleft: 1, arrowright: 1 };
  function onKey(e, down) {
    var k = (e.key || "").toLowerCase();
    if (BLOCK[k]) e.preventDefault();
    if (down) audio();
    K.keys[k] = down;
    if (!down) return G && G.key && K.state === "play" && !K.paused ? G.key(k, false, e) : undefined;
    if (e.repeat && !G.keyRepeat) return;
    if (K.paused) { K.paused = false; return; }
    if (k === "m" && !G.typing) { K.muted = !K.muted; K.save("muted", K.muted); if (master) master.gain.value = K.muted ? 0 : 0.6; }
    if (K.state === "title" && (k === "enter" || k === " ")) { begin(G.modes && G.modes.length ? G.modes[0].id : null); return; }
    if (K.state === "over" && (k === "enter" || k === " ")) { begin(K.mode); return; }
    if (K.state === "continue" && k === "enter") { tryContinue(); return; }
    if (K.state === "continue" && k === "escape") { finish(); return; }
    if (K.state === "play" && k === "p" && !G.typing) { K.paused = true; return; }
    if (K.state === "play" && G.key) G.key(k, true, e);
  }
  function toTitle() {
    K.state = "title";
    G.init(G.modes && G.modes.length ? G.modes[0].id : null);
  }

  /* ---------- loop ---------- */
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (K.paused || document.hidden) dt = 0;
    K.t += dt;
    if (K.state === "play" && dt > 0) G.update(dt);
    if (K.state === "continue" && dt > 0) { contTimer -= dt; if (contTimer <= 0) finish(); }
    for (var i = particles.length - 1; i >= 0; i--) {
      var q = particles[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.vx *= 0.98; q.life -= dt;
      if (q.life <= 0) particles.splice(i, 1);
    }
    for (var j = pops.length - 1; j >= 0; j--) { pops[j].y -= 40 * dt; pops[j].life -= dt * 1.2; if (pops[j].life <= 0) pops.splice(j, 1); }
    shakeAmt *= Math.pow(0.001, dt);

    c.setTransform(1, 0, 0, 1, 0, 0);
    var top = Array.isArray(G.bg) ? G.bg[0] : G.bg || "#10131c", bot = Array.isArray(G.bg) ? G.bg[1] : top;
    if (THUMB) {
      var lg = c.createLinearGradient(0, 0, cv.width, cv.height);
      lg.addColorStop(0, K.shade(G.accent, -0.35)); lg.addColorStop(0.5, K.shade(top, -0.2)); lg.addColorStop(1, K.shade(bot, -0.3));
      c.fillStyle = lg;
    } else c.fillStyle = K.shade(bot, -0.5);
    c.fillRect(0, 0, cv.width, cv.height);
    var sx = shakeAmt > 0.3 ? (Math.random() - 0.5) * shakeAmt : 0, sy = shakeAmt > 0.3 ? (Math.random() - 0.5) * shakeAmt : 0;
    c.setTransform(dpr * scale, 0, 0, dpr * scale, (ox + sx * scale) * dpr, (oy + sy * scale) * dpr);
    c.save();
    c.beginPath(); c.rect(0, 0, K.W, K.H); c.clip();
    if (Array.isArray(G.bg)) { c.fillStyle = K.grad(0, 0, 0, K.H, G.bg); } else c.fillStyle = G.bg || "#10131c";
    c.fillRect(0, 0, K.W, K.H);
    c.save(); G.draw(c); c.restore();
    for (var a = 0; a < particles.length; a++) { var p = particles[a]; c.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); K.circle(p.x, p.y, p.r, p.color); }
    c.globalAlpha = 1;
    for (var b = 0; b < pops.length; b++) { c.globalAlpha = Math.max(0, pops[b].life); K.text(pops[b].s, pops[b].x, pops[b].y, { size: pops[b].size, weight: 900, color: pops[b].color }); }
    c.globalAlpha = 1;
    if (K.state === "title") drawTitle();
    else if (K.state === "over" || K.state === "continue") drawOver();
    else if (K.state === "wait") veil(0.6);
    if (K.paused && K.state === "play") drawPaused();
    drawMute();
    c.restore();
  }

  /* ---------- boot ---------- */
  K.start = function (game) {
    G = game;
    G.accent = G.accent || "#ff5c4d";
    K.W = G.size[0]; K.H = G.size[1];
    gameKey = (G.id || G.title).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    K.best = Number(K.load("best", 0)) || 0;
    K.muted = !!K.load("muted", false);
    fit();
    window.addEventListener("resize", fit);
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); onDown(e); });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", function (e) { onKey(e, true); });
    window.addEventListener("keyup", function (e) { onKey(e, false); });
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && K.state === "play") K.paused = true; });
    if (R) {
      R.onPause = function () { if (K.state === "play") K.paused = true; if (acx) acx.suspend(); };
      R.onResume = function () { if (acx) acx.resume(); };
    }
    loadAssets(function () {
      toTitle();
      requestAnimationFrame(frame);
    });
  };
  function loadAssets(done) {
    fetch("assets.json").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (list) {
      var n = list.length;
      if (!n) return done();
      list.forEach(function (file) {
        var im = new Image();
        im.onload = function () { assets[file.replace(/\.[a-z]+$/, "")] = im; if (--n === 0) done(); };
        im.onerror = function () { if (--n === 0) done(); };
        im.src = "assets/" + file;
      });
    });
  }
})();
