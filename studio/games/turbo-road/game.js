(function () {
  var W = 800, H = 500, SEG = 200, RW = 2000, DRAW = 160, CAMH = 1000, DEPTH = 0.84, MAXV = 12000, s, steer = 0;
  function buildTrack() {
    var segs = [], y = 0;
    function add(n, curve, hill) { for (var i = 0; i < n; i++) { var t = i / n; segs.push({ curve: curve * Math.sin(t * Math.PI), y: y += hill * Math.sin(t * Math.PI * 2) * 0 + hill / n, idx: segs.length }); } }
    for (var k = 0; k < 40; k++) {
      var len = K.ri(40, 120), cur = K.pick([0, 0, 2, -2, 4, -4, 6, -6]) * (k < 2 ? 0 : 1), hill = K.pick([0, 0, 1500, -1500, 2500, -2500]);
      add(len, cur, hill);
    }
    segs.forEach(function (sg, i) { sg.y = Math.sin(i / 45) * 900 + Math.sin(i / 17) * 250; });
    return segs;
  }
  function project(x, y, z, camX, camY, camZ) {
    var dz = z - camZ, scale = DEPTH / Math.max(1, dz);
    return { x: W / 2 + scale * (x - camX) * W / 2, y: H / 2 - scale * (y - camY) * H / 2, w: scale * RW * W / 2, scale: scale };
  }
  var RIVC = ["#3ccfe0", "#ffd166", "#b47cff", "#5ee38b", "#ff9f45"];
  var game = {
    title: "Turbo Road", size: [W, H], bg: ["#3a6fd6", "#9fd0ff"], accent: "#ff5c6c",
    how: "Steer with left/right or hold a side. Down/S brakes.",
    init: function () {
      s = { segs: buildTrack(), z: 0, v: 0, x: 0, time: 30, dist: 0, cp: 1, rivals: [], cpLen: 4000 * SEG, sky: 0, passed: 0, crash: 0 };
      for (var i = 0; i < 18; i++) s.rivals.push({ z: (30 + i * 90) * SEG, x: K.rand(-0.7, 0.7), v: K.rand(4500, 8000), col: K.pick(RIVC) });
      if (K.thumb) { s.z = 20 * SEG; s.v = 9000; }
    },
    cont: function () { s.time = 20; s.v = 0; },
    update: function (dt) {
      var len = s.segs.length * SEG;
      var brake = K.keys.arrowdown || K.keys.s, gas = !brake;
      var dir = (K.keys.arrowleft || K.keys.a ? -1 : 0) + (K.keys.arrowright || K.keys.d ? 1 : 0) + steer;
      if (gas) s.v += 6500 * dt; else if (brake) s.v -= 14000 * dt; else s.v -= 3000 * dt;
      var seg = s.segs[Math.floor(s.z / SEG) % s.segs.length];
      s.x += dir * 2.2 * dt * (s.v / MAXV) * 1.2;
      s.x -= seg.curve * 0.0006 * (s.v / MAXV) * s.v * dt * 0.15;
      if (Math.abs(s.x) > 1) s.v -= 20000 * dt * (s.v > 3500 ? 1 : 0);
      s.x = K.clamp(s.x, -2.2, 2.2);
      s.crash -= dt;
      s.v = K.clamp(s.v, 0, MAXV);
      s.z += s.v * dt; s.dist += s.v * dt; s.sky += seg.curve * (s.v / MAXV) * dt * 0.6;
      s.rivals.forEach(function (r) {
        r.z += r.v * dt;
        var rel = ((r.z - s.z) % len + len) % len;
        if (rel > len - 400 && rel < len) rel -= len;
        if (rel > -300 && rel < 300 && Math.abs(r.x - s.x) < 0.38 && s.crash <= 0) { s.v = r.v * 0.6; s.crash = 0.6; K.sfx("hit"); K.shake(10); s.x += s.x < r.x ? -0.25 : 0.25; }
        if (rel < -1200) { r.z = s.z + K.rand(80, 160) * SEG; r.x = K.rand(-0.7, 0.7); s.passed++; }
      });
      s.time -= dt;
      if (s.dist > s.cp * s.cpLen) { s.cp++; s.time += 22; K.sfx("win"); K.pop("Checkpoint! +22s", W / 2, 150, "#ffd166", 30); }
      s.engine = (s.engine || 0) - dt; if (s.engine <= 0) { s.engine = 0.07; K.tone(60 + s.v / 120, 60 + s.v / 130, 0.08, "sawtooth", 0.025); }
      if (s.time <= 0) return K.over(Math.floor(s.dist / 1000) + s.passed * 5, { msg: "Out of time" });
    },
    draw: function (c) {
      if (!K.bgArt("sky")) {
        var off = (s.sky * 60) % W;
        for (var m = -1; m < 4; m++) K.poly([m * 300 - off, H / 2 + 10, m * 300 + 150 - off, H / 2 - 90, m * 300 + 300 - off, H / 2 + 10], "rgba(70,100,170,.8)");
      } else { var sk = K.img("sky"); c.drawImage(sk, -((s.sky * 60) % W), 0, W, H / 2 + 10); c.drawImage(sk, W - ((s.sky * 60) % W), 0, W, H / 2 + 10); }
      var len = s.segs.length, base = Math.floor(s.z / SEG), pct = (s.z % SEG) / SEG, segs = s.segs;
      var camY = CAMH + K.lerp(segs[base % len].y, segs[(base + 1) % len].y, pct);
      var x = 0, dx = -segs[base % len].curve * pct, maxY = H, proj = [];
      for (var n = 0; n < DRAW; n++) {
        var sg = segs[(base + n) % len], z1 = (base + n) * SEG, z2 = z1 + SEG;
        var p1 = project(x - s.x * RW, sg.y, z1, 0, camY, s.z), p2 = project(x + dx - s.x * RW, segs[(base + n + 1) % len].y, z2, 0, camY, s.z);
        x += dx; dx += sg.curve;
        proj.push({ p1: p1, p2: p2, sg: sg, n: n });
      }
      for (var i = proj.length - 1; i >= 0; i--) {
        var q = proj[i]; if (q.p1.y <= q.p2.y && i) { } var A = q.p1, B = q.p2;
        if (A.scale <= 0 || B.y >= maxY + 1000) continue;
        var dark = Math.floor((base + q.n) / 3) % 2;
        c.fillStyle = dark ? "#3f8f46" : "#47a04f"; c.fillRect(0, B.y, W, A.y - B.y + 1);
        var rumble = function (w1, w2, col) { K.poly([A.x - w1, A.y, A.x + w1, A.y, B.x + w2, B.y, B.x - w2, B.y], col); };
        rumble(A.w * 1.15, B.w * 1.15, dark ? "#ff5c6c" : "#f4f4f4");
        rumble(A.w, B.w, dark ? "#565b6b" : "#5d6273");
        if (dark) { var lw1 = A.w * 0.02, lw2 = B.w * 0.02; [-1 / 3, 1 / 3].forEach(function (f) { K.poly([A.x + A.w * f * 2 - lw1, A.y, A.x + A.w * f * 2 + lw1, A.y, B.x + B.w * f * 2 + lw2, B.y, B.x + B.w * f * 2 - lw2, B.y], "#e6e6e6"); }); }
      }
      // Rivals, far to near.
      var L = len * SEG;
      s.rivals.map(function (r) { var rel = ((r.z - s.z) % L + L) % L; return { r: r, rel: rel }; }).filter(function (o) { return o.rel > 50 && o.rel < DRAW * SEG * 0.9; }).sort(function (a, b) { return b.rel - a.rel; }).forEach(function (o) {
        var idx = Math.floor(o.rel / SEG), q = proj[idx]; if (!q) return;
        var sc = q.p1.scale, px = q.p1.x + sc * o.r.x * RW * W / 2 * 1 - 0, py = q.p1.y, w = sc * 900 * W / 2 / 1;
        if (w < 3) return;
        if (!K.spr("rival", px, py - w * 0.25, w, w * 0.5)) { K.rr(px - w / 2, py - w * 0.45, w, w * 0.4, w * 0.08, o.r.col); K.rr(px - w * 0.35, py - w * 0.6, w * 0.7, w * 0.2, w * 0.06, K.shade(o.r.col, -0.2)); K.rr(px - w * 0.5, py - w * 0.08, w * 0.22, w * 0.1, 2, "#10131c"); K.rr(px + w * 0.28, py - w * 0.08, w * 0.22, w * 0.1, 2, "#10131c"); }
      });
      var bob = Math.sin(K.t * 30) * (s.v / MAXV) * 1.5, cx = W / 2, cy = H - 60 + bob;
      if (!K.spr("car", cx, cy - 30, 160, 80)) {
        K.rr(cx - 80, cy - 40, 160, 46, 14, "#ff5c6c", "#b8323f", 3); K.rr(cx - 56, cy - 66, 112, 32, 10, "#e04a5a"); K.rr(cx - 46, cy - 62, 92, 20, 6, "rgba(20,30,50,.8)");
        K.rr(cx - 88, cy - 8, 34, 22, 6, "#10131c"); K.rr(cx + 54, cy - 8, 34, 22, 6, "#10131c"); K.rr(cx - 70, cy - 30, 22, 8, 3, "#ffd166"); K.rr(cx + 48, cy - 30, 22, 8, 3, "#ffd166");
      }
      K.rr(10, 10, 200, 70, 12, "rgba(0,0,0,.4)");
      K.text(Math.round(s.v / 50) + " km/h", 22, 32, { size: 20, align: "left", weight: 900 });
      K.text((s.dist / 100000).toFixed(1) + " km", 22, 60, { size: 16, align: "left", color: "rgba(255,255,255,.8)" });
      K.text(Math.ceil(Math.max(0, s.time)) + "", W / 2, 40, { size: 40, weight: 900, color: s.time < 8 ? "#ff5c6c" : "#ffd166", stroke: "#1b1f2a", lw: 5 });
    },
    down: function (x) { steer = x < W / 3 ? -1 : x > (W * 2) / 3 ? 1 : 0; },
    move: function (x, y, d) { if (d) steer = x < W / 3 ? -1 : x > (W * 2) / 3 ? 1 : 0; },
    up: function () { steer = 0; },
  };
  K.start(game);
})();
