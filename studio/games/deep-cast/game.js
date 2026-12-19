(function () {
  var W = 540, H = 720, WL = 180, BOATX = 120, s;
  var KINDS = [{ key: "fish-1", name: "Perch", col: "#ffb347", pts: 10, pull: 0.5, w: 60, depth: [260, 420] }, { key: "fish-2", name: "Trout", col: "#5ee38b", pts: 30, pull: 0.8, w: 76, depth: [380, 560] }, { key: "fish-3", name: "Golden Pike", col: "#ffd166", pts: 100, pull: 1.25, w: 104, depth: [520, 680] }];
  function addFish() {
    var r = Math.random(), k = r < 0.6 ? KINDS[0] : r < 0.9 ? KINDS[1] : KINDS[2];
    var dir = Math.random() < 0.5 ? 1 : -1;
    s.fish.push({ k: k, x: dir > 0 ? -60 : W + 60, y: K.rand(k.depth[0], k.depth[1]), vx: dir * K.rand(40, 80), t: Math.random() * 10 });
  }
  var game = {
    title: "Deep Cast", size: [W, H], bg: ["#9ad8ff", "#0b3a6a"], accent: "#ffd166",
    how: "Hold to charge, release to cast. When a fish bites, hold to reel; ease off when the bar goes red.",
    init: function () { s = { phase: "idle", charge: 0, hook: null, fish: [], left: 120, score: 0, caught: [], holding: false, tension: 0, msg: null, msgT: 0 }; for (var i = 0; i < 7; i++) { addFish(); s.fish[i].x = K.rand(40, W - 40); } },
    update: function (dt) {
      s.left -= dt; s.msgT -= dt;
      if (s.left <= 0 && s.phase !== "fight") return K.over(s.score, { msg: s.caught.length + " fish caught" });
      if (s.fish.length < 8 && Math.random() < dt * 0.8) addFish();
      s.fish.forEach(function (f) { if (f === s.on) return; f.t += dt; f.x += f.vx * dt; f.y += Math.sin(f.t * 2) * 10 * dt; });
      s.fish = s.fish.filter(function (f) { return f === s.on || (f.x > -80 && f.x < W + 80); });
      if (s.phase === "charge") s.charge = Math.min(1, s.charge + dt * 0.8);
      var hk = s.hook;
      if (s.phase === "fly") { hk.t += dt; hk.x = K.lerp(BOATX + 50, hk.tx, hk.t / 0.6); hk.y = WL - 40 - Math.sin((hk.t / 0.6) * Math.PI) * 120; if (hk.t >= 0.6) { s.phase = "sink"; hk.y = WL; K.sfx("pop", 0.6); K.burst(hk.x, WL, "#fff", 10, 120, 3); } }
      if (s.phase === "sink") { hk.y += 120 * dt; if (hk.y >= hk.ty) { hk.y = hk.ty; s.phase = "wait"; s.waitT = 0; } }
      if (s.phase === "wait" || s.phase === "sink") {
        s.waitT = (s.waitT || 0) + dt;
        var near = s.fish.find(function (f) { return K.dist(f.x, f.y, hk.x, hk.y) < 90; });
        if (near && Math.random() < dt * 1.6) {
          s.on = near; s.phase = "fight"; s.tension = 0.3; s.slack = 0; near.str = 1; K.sfx("bad"); K.vibrate(60);
          s.msg = "Fish on!"; s.msgT = 1;
        } else if (s.waitT > 6 && s.phase === "wait") { s.phase = "idle"; s.hook = null; s.msg = "No bites… try again"; s.msgT = 1.2; }
        if (!s.holding) { } else if (s.phase === "wait") { hk.y = Math.max(WL, hk.y - 80 * dt); hk.x += (BOATX + 50 - hk.x) * dt * 0.6; if (K.dist(hk.x, hk.y, BOATX + 50, WL) < 20) { s.phase = "idle"; s.hook = null; } }
      }
      if (s.phase === "fight") {
        var f = s.on, k = f.k, surge = (Math.sin(K.t * 3 * k.pull + f.t) + 1) / 2 * k.pull;
        f.str = Math.max(0.25, f.str - dt * 0.03);
        if (s.holding) { s.tension += (0.35 + surge * 0.9) * f.str * dt; hk.x += (BOATX + 50 - hk.x) * dt * 0.35; hk.y += (WL - hk.y) * dt * 0.35; K.tone(300 + s.tension * 300, 280, 0.04, "square", 0.02); s.slack = 0; }
        else { s.tension -= 0.6 * dt; hk.x += (f.vx > 0 ? 1 : -1) * 30 * k.pull * dt; hk.y = Math.min(H - 30, hk.y + 20 * k.pull * dt); s.slack += dt; }
        s.tension = K.clamp(s.tension, 0, 1.05);
        f.x = hk.x; f.y = hk.y;
        if (s.tension >= 1) { s.msg = "Snap! The " + k.name + " got away"; s.msgT = 1.6; K.sfx("lose"); s.fish.splice(s.fish.indexOf(f), 1); s.on = null; s.phase = "idle"; s.hook = null; }
        else if (s.slack > 2.5) { s.msg = "Too much slack, it escaped"; s.msgT = 1.6; K.sfx("bad"); s.on = null; s.phase = "idle"; s.hook = null; f.vx = (f.vx > 0 ? 1 : -1) * 120; }
        else if (K.dist(hk.x, hk.y, BOATX + 50, WL) < 34) {
          s.score += k.pts; s.caught.push(k); s.msg = "Caught a " + k.name + "! +" + k.pts; s.msgT = 1.6; K.sfx(k.pts >= 100 ? "win" : "coin"); K.burst(BOATX + 50, WL, k.col, 20, 200, 4);
          s.fish.splice(s.fish.indexOf(f), 1); s.on = null; s.phase = "idle"; s.hook = null;
        }
      }
    },
    draw: function (c) {
      if (!K.bgArt()) {
        K.rr(0, 0, W, WL, 0, K.grad(0, 0, 0, WL, ["#9ad8ff", "#d8f1ff"])); K.circle(440, 70, 34, "#fff2a8");
        K.rr(0, WL, W, H - WL, 0, K.grad(0, WL, 0, H, ["#2a8fd6", "#0b3a6a"]));
        for (var w = 0; w < 8; w++) K.rr((w * 83 + K.t * 15) % W, WL + 4 + (w % 3) * 6, 40, 3, 2, "rgba(255,255,255,.35)");
        for (var sw = 0; sw < 6; sw++) { var sx = 40 + sw * 95; K.line(sx, H, sx + Math.sin(K.t + sw) * 8, H - 60 - (sw % 3) * 20, "#2e7a4a", 5); }
      }
      s.fish.forEach(function (f) {
        var k = f.k, flip = (f === s.on ? -1 : f.vx < 0 ? -1 : 1);
        if (K.spr(k.key, f.x, f.y, k.w, k.w / 2, { flip: flip < 0 })) return;
        c.save(); c.translate(f.x, f.y); c.scale(flip, 1);
        c.beginPath(); c.ellipse(0, 0, k.w / 2, k.w / 5, 0, 0, Math.PI * 2); c.fillStyle = k.col; c.fill();
        K.poly([-k.w / 2 + 4, 0, -k.w / 2 - 14, -k.w / 6, -k.w / 2 - 14, k.w / 6], K.shade(k.col, -0.2));
        K.circle(k.w / 2 - 10, -3, 3, "#10131c");
        c.restore();
      });
      var rodTip = { x: BOATX + 70, y: WL - 70 };
      if (s.hook) { c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(rodTip.x, rodTip.y); c.quadraticCurveTo((rodTip.x + s.hook.x) / 2, Math.max(rodTip.y, s.hook.y) - (s.phase === "fight" ? 0 : 20), s.hook.x, s.hook.y); c.stroke(); K.circle(s.hook.x, s.hook.y, 4, "#ff5c6c"); }
      if (!K.spr("boat", BOATX, WL - 30, 200, 120)) {
        K.poly([BOATX - 80, WL - 30, BOATX + 80, WL - 30, BOATX + 60, WL + 6, BOATX - 60, WL + 6], "#c48a55", "#8a5a33", 3);
        K.rr(BOATX - 10, WL - 70, 26, 40, 8, "#ff5c6c"); K.circle(BOATX + 3, WL - 82, 12, "#ffcf9e"); K.rr(BOATX - 10, WL - 96, 28, 10, 4, "#3c7cff");
      }
      K.line(BOATX + 10, WL - 50, rodTip.x, rodTip.y, "#6b4a2a", 4);
      if (s.phase === "charge") { K.rr(30, WL + 30, 160, 14, 7, "rgba(0,0,0,.35)"); K.rr(30, WL + 30, 160 * s.charge, 14, 7, "#ffd166"); K.text("Release to cast", 110, WL + 60, { size: 15 }); }
      if (s.phase === "fight") {
        K.rr(W - 50, 220, 26, 300, 13, "rgba(0,0,0,.35)");
        var tc = s.tension > 0.8 ? "#ff5c6c" : s.tension > 0.55 ? "#ffd166" : "#5ee38b";
        K.rr(W - 50, 220 + 300 * (1 - s.tension), 26, 300 * s.tension, 13, tc);
        K.text("Tension", W - 37, 540, { size: 12 });
        K.text(s.holding ? "Reeling…" : "Hold to reel", W / 2, H - 40, { size: 18 });
      }
      K.rr(10, 10, 200, 60, 12, "rgba(0,0,0,.35)");
      K.text(String(s.score), 22, 32, { size: 24, align: "left", weight: 900 });
      K.text(Math.ceil(Math.max(0, s.left)) + "s  ·  " + s.caught.length + " caught", 22, 56, { size: 14, align: "left" });
      if (s.msgT > 0 && s.msg) K.text(s.msg, W / 2, WL + 100, { size: 24, weight: 900, color: "#ffd166", stroke: "#0b3a6a", lw: 5 });
      if (s.phase === "idle" && K.state === "play") K.text("Hold anywhere to charge a cast", W / 2, H - 40, { size: 17, color: "rgba(255,255,255,.8)" });
    },
    down: function () { s.holding = true; if (s.phase === "idle" && s.left > 0) { s.phase = "charge"; s.charge = 0; } },
    up: function () {
      s.holding = false;
      if (s.phase === "charge") {
        var p = Math.max(0.15, s.charge);
        s.hook = { x: BOATX + 50, y: WL - 40, tx: BOATX + 90 + p * 300, ty: WL + 60 + p * 460, t: 0 }; s.phase = "fly"; K.sfx("swish", 1.3);
      }
    },
    key: function (k, d) { if (k === " ") { if (d) this.down(); else this.up(); } },
    keyRepeat: false,
  };
  K.start(game);
})();
