(function () {
  var W = 800, H = 600, G = 64, CS = 20, STEP = 1 / 8, ROUND = 180, s;
  var HUES = [0, 145, 20, 200, 280, 50, 330];
  var NAMES = ["You", "Pixel", "Blocky", "Square", "Tiles", "Grid"];
  var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function idx(x, y) { return y * G + x; }
  function player(id, bot) {
    for (var t = 0; t < 200; t++) { var x = K.ri(5, G - 6), y = K.ri(5, G - 6), ok = true; for (var dy = -4; dy <= 4 && ok; dy++) for (var dx = -4; dx <= 4; dx++) if (s.own[idx(x + dx, y + dy)] || s.trail[idx(x + dx, y + dy)]) { ok = false; break; } if (ok) break; }
    for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) s.own[idx(x + dx, y + dy)] = id;
    return { id: id, x: x, y: y, px: x, py: y, d: K.ri(0, 3), want: null, bot: bot, alive: true, trail: [], plan: [], respawn: 0, name: NAMES[id - 1], kills: 0 };
  }
  function area(id) { var n = 0; for (var i = 0; i < G * G; i++) if (s.own[i] === id) n++; return n; }
  function kill(p, by) {
    if (!p.alive) return; p.alive = false;
    p.trail.forEach(function (i) { if (s.trail[i] === p.id) s.trail[i] = 0; }); p.trail = [];
    for (var i = 0; i < G * G; i++) if (s.own[i] === p.id) s.own[i] = 0;
    if (by && by !== p) by.kills++;
    if (p === s.me) { K.sfx("boom"); K.shake(10); s.dead = 1.3; } else { K.sfx("pop", 0.8); p.respawn = 2.5; if (by === s.me) K.pop("Got " + p.name + "!", W / 2, 100, "#fff", 24); }
  }
  function claim(p) {
    p.trail.forEach(function (i) { s.trail[i] = 0; s.own[i] = p.id; }); p.trail = [];
    var seen = new Uint8Array(G * G), q = [];
    for (var k = 0; k < G; k++) [idx(k, 0), idx(k, G - 1), idx(0, k), idx(G - 1, k)].forEach(function (i) { if (!seen[i] && s.own[i] !== p.id) { seen[i] = 1; q.push(i); } });
    while (q.length) { var i = q.pop(), x = i % G, y = (i / G) | 0; for (var d = 0; d < 4; d++) { var nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= G || ny >= G) continue; var j = idx(nx, ny); if (!seen[j] && s.own[j] !== p.id) { seen[j] = 1; q.push(j); } } }
    var gained = 0; for (i = 0; i < G * G; i++) if (!seen[i] && s.own[i] !== p.id) { s.own[i] = p.id; gained++; }
    s.players.forEach(function (o) { if (o !== p && o.alive && s.own[idx(o.x, o.y)] === p.id && !seen[idx(o.x, o.y)] && o.trail.length) kill(o, p); });
    if (p === s.me && gained >= 0) { K.sfx("coin", 1 + Math.min(1, gained / 200)); }
  }
  function nearestHome(p) { var best = null, bd = 1e9; for (var i = 0; i < G * G; i++) if (s.own[i] === p.id) { var x = i % G, y = (i / G) | 0, d = Math.abs(x - p.x) + Math.abs(y - p.y); if (d < bd) { bd = d; best = [x, y]; } } return best; }
  function botPlan(p) {
    var home = s.own[idx(p.x, p.y)] === p.id;
    var threat = s.me.alive && p.trail.some(function (i) { return Math.abs(i % G - s.me.x) + Math.abs(((i / G) | 0) - s.me.y) < 6; });
    if (!home && (threat || p.trail.length > 40)) { var h = nearestHome(p); if (h) { var dx = h[0] - p.x, dy = h[1] - p.y, opts = []; if (dx > 0) opts.push(0); if (dx < 0) opts.push(2); if (dy > 0) opts.push(1); if (dy < 0) opts.push(3); opts = opts.filter(function (d) { return d !== (p.d + 2) % 4; }); if (opts.length) { p.plan = [[opts[0], 2]]; return; } } }
    if (home && !p.plan.length) { var out = K.ri(0, 3), turn = Math.random() < 0.5 ? 1 : 3, a = K.ri(4, 10), b = K.ri(4, 12); p.plan = [[out, a + 2], [(out + turn) % 4, b], [(out + 2 * turn) % 4, a + 4], [(out + 3 * turn) % 4, 3]]; }
    if (!p.plan.length) p.plan = [[p.d, 3]];
  }
  function safe(p, d) { var nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1]; return nx >= 0 && ny >= 0 && nx < G && ny < G && s.trail[idx(nx, ny)] !== p.id; }
  function stepPlayer(p) {
    if (p.bot) {
      if (!p.plan.length || p.plan[0][1] <= 0) { if (p.plan.length) p.plan.shift(); if (!p.plan.length) botPlan(p); }
      var want = p.plan.length ? p.plan[0][0] : p.d; if (want === (p.d + 2) % 4) want = p.d;
      if (!safe(p, want)) { var alt = [0, 1, 2, 3].filter(function (d) { return d !== (p.d + 2) % 4 && safe(p, d); }); if (alt.length) { want = K.pick(alt); p.plan = []; } }
      p.d = want; if (p.plan.length) p.plan[0][1]--;
    } else if (p.want != null && p.want !== (p.d + 2) % 4) { p.d = p.want; p.want = null; }
    p.px = p.x; p.py = p.y; p.x += DIRS[p.d][0]; p.y += DIRS[p.d][1];
    if (p.x < 0 || p.y < 0 || p.x >= G || p.y >= G) { p.x = K.clamp(p.x, 0, G - 1); p.y = K.clamp(p.y, 0, G - 1); return kill(p, null); }
    var i = idx(p.x, p.y), tr = s.trail[i];
    if (tr) { var victim = s.players[tr - 1]; kill(victim, victim === p ? null : p); if (!p.alive) return; }
    if (s.own[i] === p.id) { if (p.trail.length) claim(p); }
    else { s.trail[i] = p.id; p.trail.push(i); }
  }
  var game = {
    title: "Territory", size: [W, H], bg: "#e9ecf3", accent: "#ff4d5e",
    how: "Leave your zone, draw a loop and come back to claim the land inside. If anyone touches your trail, you're out.",
    init: function () {
      s = { own: new Uint8Array(G * G), trail: new Uint8Array(G * G), players: [], acc: 0, t: 0, dead: 0, best: 0, cam: null };
      for (var i = 1; i <= 6; i++) s.players.push(player(i, i > 1));
      s.me = s.players[0]; s.cam = [s.me.x * CS, s.me.y * CS];
    },
    cont: function () { var np = player(1, false); s.players[0] = np; s.me = np; s.dead = 0; },
    update: function (dt) {
      if (K.thumb) return;
      s.t += dt;
      if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) return K.over(Math.round(s.best * 100) + s.me.kills * 100, { msg: "Best: " + (s.best).toFixed(1) + "% of the map" }); }
      if (s.t >= ROUND) { var mine = area(1), top = Math.max.apply(null, s.players.map(function (p) { return area(p.id); })); return K.over(Math.round(s.best * 100) + s.me.kills * 100 + (mine >= top ? 1000 : 0), { win: mine >= top, final: true, msg: mine >= top ? "Biggest territory — you win!" : "Time! You held " + (mine / G / G * 100).toFixed(1) + "%" }); }
      s.acc += dt;
      while (s.acc >= STEP) {
        s.acc -= STEP;
        s.players.forEach(function (p) { if (p.alive) stepPlayer(p); else if (p.bot) { p.respawn -= STEP; if (p.respawn <= 0) { var np = player(p.id, true); np.kills = p.kills; s.players[p.id - 1] = np; } } });
        var heads = {}; s.players.forEach(function (p) { if (!p.alive) return; var k = idx(p.x, p.y); if (heads[k]) { kill(p, heads[k]); kill(heads[k], p); } else heads[k] = p; });
      }
      s.best = Math.max(s.best, area(1) / (G * G) * 100);
      var f = s.acc / STEP, mx = (K.lerp(s.me.px, s.me.x, f) + 0.5) * CS, my = (K.lerp(s.me.py, s.me.y, f) + 0.5) * CS;
      s.cam = [K.lerp(s.cam[0], mx, 0.2), K.lerp(s.cam[1], my, 0.2)];
    },
    draw: function (c) {
      var cx = s.cam[0] - W / 2, cy = s.cam[1] - H / 2;
      c.save(); c.translate(-Math.round(cx), -Math.round(cy));
      K.rr(-6, -6, G * CS + 12, G * CS + 12, 0, "#c4c9d6"); K.rr(0, 0, G * CS, G * CS, 0, "#f7f8fb");
      var x0 = Math.max(0, Math.floor(cx / CS)), y0 = Math.max(0, Math.floor(cy / CS)), x1 = Math.min(G, Math.ceil((cx + W) / CS) + 1), y1 = Math.min(G, Math.ceil((cy + H) / CS) + 1);
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        var i = idx(x, y), o = s.own[i], t = s.trail[i];
        if (o) { c.fillStyle = K.hsl(HUES[o], 70, 62); c.fillRect(x * CS, y * CS, CS, CS); c.fillStyle = K.hsl(HUES[o], 70, 52); c.fillRect(x * CS, y * CS + CS - 4, CS, 4); }
        else if ((x + y) % 2) { c.fillStyle = "#eef0f5"; c.fillRect(x * CS, y * CS, CS, CS); }
        if (t) { c.fillStyle = K.hsl(HUES[t], 80, 72, 0.85); c.fillRect(x * CS + 3, y * CS + 3, CS - 6, CS - 6); }
      }
      var f = s.acc / STEP;
      s.players.forEach(function (p) {
        if (!p.alive) return; var hx = (K.lerp(p.px, p.x, f) + 0.5) * CS, hy = (K.lerp(p.py, p.y, f) + 0.5) * CS;
        if (!K.spr("player", hx, hy - 4, 30, 30, p === s.me ? null : { tint: K.hsl(HUES[p.id], 70, 70) })) { K.rr(hx - 13, hy - 17, 26, 26, 7, K.hsl(HUES[p.id], 75, 48), "#fff", 3); }
        K.text(p.name, hx, hy - 30, { size: 12, color: "#333", shadow: false, weight: 800 });
      });
      c.restore();
      var board = s.players.map(function (p) { return { p: p, a: area(p.id) }; }).sort(function (a, b) { return b.a - a.a; });
      K.rr(W - 190, 50, 176, 26 + board.length * 20, 10, "rgba(20,24,34,.7)"); K.text("Territory", W - 102, 64, { size: 13, weight: 900 });
      board.forEach(function (b, i) { K.rr(W - 180, 78 + i * 20, 10, 10, 2, K.hsl(HUES[b.p.id], 70, 60)); K.text(b.p.name, W - 164, 84 + i * 20, { size: 13, align: "left", shadow: false, color: b.p === s.me ? "#ffd23d" : "#fff" }); K.text((b.a / G / G * 100).toFixed(1) + "%", W - 22, 84 + i * 20, { size: 13, align: "right", shadow: false }); });
      var left = Math.max(0, ROUND - s.t); K.text(Math.floor(left / 60) + ":" + ("0" + Math.floor(left % 60)).slice(-2), 24, 30, { size: 22, weight: 900, align: "left", color: "#333", shadow: false });
    },
    key: function (k, d) { if (!d) return; var m = { arrowright: 0, d: 0, arrowdown: 1, s: 1, arrowleft: 2, a: 2, arrowup: 3, w: 3 }; if (m[k] != null) s.me.want = m[k]; },
    down: function (x, y) { s.sw = [x, y]; },
    move: function (x, y, d) { if (!d || !s.sw) return; var dx = x - s.sw[0], dy = y - s.sw[1]; if (Math.abs(dx) + Math.abs(dy) > 24) { s.me.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3); s.sw = [x, y]; } },
    up: function () { s.sw = null; },
  };
  K.start(game);
})();
