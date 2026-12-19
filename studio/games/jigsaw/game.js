(function () {
  var W = 800, H = 600, PW = 480, PH = 360, PX = 160, PY = 140, s, drag = null;
  var SIZES = { s: [4, 3, 600], m: [6, 4, 1500], l: [8, 6, 3000] };
  function picture() {
    var keys = ["picture-1", "picture-2", "picture-3"].filter(function (k) { return K.img(k); });
    if (keys.length) return K.img(K.pick(keys));
    var cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; var c = cv.getContext("2d"), hue = K.ri(0, 360);
    var g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "hsl(" + hue + ",70%,70%)"); g.addColorStop(1, "hsl(" + (hue + 40) % 360 + ",70%,88%)"); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    c.fillStyle = "hsl(" + (hue + 180) % 360 + ",90%,65%)"; c.beginPath(); c.arc(PW * 0.75, PH * 0.28, 46, 0, 7); c.fill();
    for (var i = 0; i < 4; i++) { c.fillStyle = "hsl(" + (hue + 90 + i * 25) % 360 + "," + (55 + i * 6) + "%," + (55 - i * 8) + "%)"; c.beginPath(); c.moveTo(0, PH); for (var x = 0; x <= PW; x += 20) c.lineTo(x, PH * (0.5 + i * 0.12) + Math.sin(x / (60 + i * 20) + i * 2) * (30 - i * 4)); c.lineTo(PW, PH); c.fill(); }
    for (var t = 0; t < 7; t++) { var tx = 30 + t * 70 + Math.random() * 20, ty = PH * 0.78; c.fillStyle = "#3a2a1a"; c.fillRect(tx - 3, ty, 6, 22); c.fillStyle = "hsl(" + (hue + 120) % 360 + ",50%,30%)"; c.beginPath(); c.moveTo(tx - 18, ty + 4); c.lineTo(tx, ty - 40); c.lineTo(tx + 18, ty + 4); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.85)"; for (var k = 0; k < 4; k++) { var cx = 60 + k * 110, cy = 50 + (k % 2) * 30; c.beginPath(); c.arc(cx, cy, 18, 0, 7); c.arc(cx + 20, cy + 4, 14, 0, 7); c.arc(cx - 18, cy + 6, 12, 0, 7); c.fill(); }
    return cv;
  }
  function edgePath(c, x1, y1, x2, y2, sign, tab) {
    if (!sign) { c.lineTo(x2, y2); return; }
    var dx = x2 - x1, dy = y2 - y1, nx = -dy, ny = dx, L = Math.hypot(dx, dy); nx /= L; ny /= L;
    var p = function (t, o) { return [x1 + dx * t + nx * o * sign * tab, y1 + dy * t + ny * o * sign * tab]; };
    var a = p(0.35, 0), b = p(0.38, 0.55), cc = p(0.3, 1.05), d = p(0.5, 1.05), e = p(0.7, 1.05), f = p(0.62, 0.55), g = p(0.65, 0);
    c.lineTo(a[0], a[1]); c.bezierCurveTo(b[0], b[1], cc[0], cc[1], d[0], d[1]); c.bezierCurveTo(e[0], e[1], f[0], f[1], g[0], g[1]); c.lineTo(x2, y2);
  }
  function build(mode) {
    var cols = SIZES[mode][0], rows = SIZES[mode][1], cw = PW / cols, ch = PH / rows, tab = Math.min(cw, ch) * 0.28, img = picture();
    var hE = [], vE = [];
    for (var r = 0; r <= rows; r++) { hE.push([]); for (var c = 0; c < cols; c++) hE[r].push(r === 0 || r === rows ? 0 : Math.random() < 0.5 ? 1 : -1); }
    for (var r2 = 0; r2 < rows; r2++) { vE.push([]); for (var c2 = 0; c2 <= cols; c2++) vE[r2].push(c2 === 0 || c2 === cols ? 0 : Math.random() < 0.5 ? 1 : -1); }
    var pieces = [];
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var pad = tab + 2, cv = document.createElement("canvas"); cv.width = Math.ceil(cw + pad * 2); cv.height = Math.ceil(ch + pad * 2);
      var g = cv.getContext("2d"); g.translate(pad, pad);
      g.beginPath(); g.moveTo(0, 0);
      edgePath(g, 0, 0, cw, 0, hE[y][x], tab); edgePath(g, cw, 0, cw, ch, -vE[y][x + 1], tab); edgePath(g, cw, ch, 0, ch, -hE[y + 1][x], tab); edgePath(g, 0, ch, 0, 0, vE[y][x], tab); g.closePath();
      g.save(); g.clip(); g.drawImage(img, -x * cw, -y * ch, PW, PH); g.restore();
      g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.stroke();
      var side = Math.random();
      var sx = side < 0.5 ? K.rand(10, PX - cw - 10 + 40) : K.rand(PX + PW - 40, W - cw - 10), sy = K.rand(70, H - ch - 10);
      pieces.push({ cv: cv, pad: pad, tx: PX + x * cw, ty: PY + y * ch, x: sx, y: sy, done: false, w: cw, h: ch });
    }
    return { pieces: pieces, img: img };
  }
  var game = {
    title: "Jigsaw", size: [W, H], bg: ["#2a3b5c", "#141d30"], accent: "#ffd166",
    how: "Drag pieces into place. They snap when they're close.",
    modes: [{ id: "s", label: "12 pieces" }, { id: "m", label: "24 pieces" }, { id: "l", label: "48 pieces" }],
    init: function (mode) {
      s = { mode: mode || "s", time: 0, placed: 0 };
      var b = build(s.mode); s.pieces = b.pieces; s.img = b.img;
      if (K.thumb) s.pieces.forEach(function (p, i) { if (i % 3) { p.x = p.tx; p.y = p.ty; p.done = true; } });
    },
    update: function (dt) { s.time += dt; },
    draw: function (c) {
      K.rr(PX - 6, PY - 6, PW + 12, PH + 12, 8, "rgba(0,0,0,.35)");
      c.globalAlpha = 0.14; c.drawImage(s.img, PX, PY, PW, PH); c.globalAlpha = 1;
      s.pieces.filter(function (p) { return p.done; }).forEach(function (p) { c.drawImage(p.cv, p.x - p.pad, p.y - p.pad); });
      s.pieces.filter(function (p) { return !p.done; }).forEach(function (p) {
        if (drag && drag.p === p) return;
        c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 8; c.shadowOffsetY = 3; c.drawImage(p.cv, p.x - p.pad, p.y - p.pad); c.restore();
      });
      if (drag) { var p = drag.p; c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 18; c.shadowOffsetY = 10; c.drawImage(p.cv, p.x - p.pad, p.y - p.pad - 4); c.restore(); }
      K.text(s.placed + " / " + s.pieces.length, 24, 34, { size: 22, weight: 900, align: "left" });
      K.text(Math.floor(s.time) + "s", W / 2, 34, { size: 20 });
    },
    down: function (x, y) {
      for (var i = s.pieces.length - 1; i >= 0; i--) {
        var p = s.pieces[i]; if (p.done) continue;
        if (x >= p.x - 4 && x <= p.x + p.w + 4 && y >= p.y - 4 && y <= p.y + p.h + 4) { drag = { p: p, dx: x - p.x, dy: y - p.y }; s.pieces.splice(i, 1); s.pieces.push(p); K.sfx("click"); return; }
      }
    },
    move: function (x, y, d) { if (d && drag) { drag.p.x = K.clamp(x - drag.dx, -drag.p.w / 2, W - drag.p.w / 2); drag.p.y = K.clamp(y - drag.dy, 40, H - drag.p.h / 2); } },
    up: function () {
      if (!drag) return; var p = drag.p; drag = null;
      if (K.dist(p.x, p.y, p.tx, p.ty) < 22) {
        p.x = p.tx; p.y = p.ty; p.done = true; s.placed++; K.sfx("place", 1.2); K.burst(p.x + p.w / 2, p.y + p.h / 2, "#ffd166", 6, 120, 3);
        if (s.placed === s.pieces.length) { K.sfx("win"); setTimeout(function () { K.over(Math.max(100, SIZES[s.mode][2] - Math.floor(s.time) * 3), { win: true, msg: "Puzzle complete!" }); }, 600); }
      }
    },
  };
  K.start(game);
})();
