(function () {
  var C = 44, COLS = 15, ROWS = 13, TOP = 28, W = COLS * C, H = ROWS * C + TOP, s, sw = null;
  var D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var COLORS = ["#5ee38b", "#ff5c6c", "#3ccfe0", "#ffd166"];
  function cell(c, r) { return s.g[r] && s.g[r][c]; }
  function free(c, r) { return c >= 0 && r >= 0 && c < COLS && r < ROWS && cell(c, r) === 0 && !s.bombs.some(function (b) { return b.c === c && b.r === r; }); }
  function mk(c, r, i, ai) { return { c: c, r: r, fc: c, fr: r, t: 1, sp: 5, bombs: 1, range: 2, alive: true, ai: ai, col: COLORS[i], id: i, think: 0 }; }
  function pos(e) { var k = Math.min(1, e.t); return { x: (e.fc + (e.c - e.fc) * k) * C + C / 2, y: TOP + (e.fr + (e.r - e.fr) * k) * C + C / 2 }; }
  function danger() {
    var d = {};
    s.bombs.forEach(function (b) { blastCells(b).forEach(function (p) { d[p[0] + "," + p[1]] = Math.min(d[p[0] + "," + p[1]] || 9, b.fuse); }); });
    s.fire.forEach(function (f) { d[f.c + "," + f.r] = 0; });
    return d;
  }
  function blastCells(b) {
    var out = [[b.c, b.r]];
    D4.forEach(function (d) { for (var i = 1; i <= b.range; i++) { var c = b.c + d[0] * i, r = b.r + d[1] * i, v = cell(c, r); if (v === undefined || v === 1) break; out.push([c, r]); if (v === 2) break; } });
    return out;
  }
  function bfs(e, goal, avoid) {
    var q = [[e.c, e.r]], prev = {}, seen = {}; seen[e.c + "," + e.r] = 1;
    while (q.length) {
      var p = q.shift();
      if (goal(p[0], p[1]) && !(p[0] === e.c && p[1] === e.r)) {
        var k = p[0] + "," + p[1]; while (prev[k] && prev[k] !== e.c + "," + e.r) k = prev[k];
        var f = k.split(",").map(Number); return [f[0] - e.c, f[1] - e.r];
      }
      D4.forEach(function (d) { var nc = p[0] + d[0], nr = p[1] + d[1], key = nc + "," + nr; if (!seen[key] && free(nc, nr) && !(avoid && avoid[key] != null && avoid[key] < 0.9)) { seen[key] = 1; prev[key] = p[0] + "," + p[1]; q.push([nc, nr]); } });
    }
    return null;
  }
  function drop(e) {
    if (!e.alive || s.bombs.filter(function (b) { return b.owner === e; }).length >= e.bombs || s.bombs.some(function (b) { return b.c === e.c && b.r === e.r; })) return false;
    s.bombs.push({ c: e.c, r: e.r, fuse: 2.2, range: e.range, owner: e }); K.sfx("place"); return true;
  }
  function explode(b) {
    s.bombs.splice(s.bombs.indexOf(b), 1); K.sfx("boom", 1.2); K.shake(6);
    blastCells(b).forEach(function (p) {
      s.fire.push({ c: p[0], r: p[1], t: 0.45 });
      if (cell(p[0], p[1]) === 2) { s.g[p[1]][p[0]] = 0; if (b.owner === s.p) s.score += 10; if (Math.random() < 0.3) s.items[p[0] + "," + p[1]] = K.pick(["bomb", "range", "speed"]); }
      else delete s.items[p[0] + "," + p[1]];
      var other = s.bombs.find(function (o) { return o.c === p[0] && o.r === p[1]; }); if (other) other.fuse = Math.min(other.fuse, 0.05);
    });
  }
  function aiThink(e) {
    var d = danger(), here = d[e.c + "," + e.r];
    if (here != null) return bfs(e, function (c, r) { return d[c + "," + r] == null; }, null);
    var near = function (c, r) { return D4.some(function (q) { return cell(c + q[0], r + q[1]) === 2; }); };
    var targetLine = s.ents.some(function (o) { return o !== e && o.alive && ((o.c === e.c && Math.abs(o.r - e.r) <= e.range) || (o.r === e.r && Math.abs(o.c - e.c) <= e.range)); });
    if ((near(e.c, e.r) || targetLine) && Math.random() < 0.7) {
      s.bombs.push({ c: e.c, r: e.r, fuse: 2.2, range: e.range, owner: e });
      var d2 = danger(), esc = bfs(e, function (c, r) { return d2[c + "," + r] == null; }, null);
      s.bombs.pop();
      if (esc && drop(e)) return esc;
    }
    if (Math.random() < 0.15) { var opts = D4.filter(function (q) { return free(e.c + q[0], e.r + q[1]) && d[(e.c + q[0]) + "," + (e.r + q[1])] == null; }); return opts.length ? K.pick(opts) : null; }
    var it = bfs(e, function (c, r) { return s.items[c + "," + r]; }, d);
    if (it) return it;
    return bfs(e, function (c, r) { return near(c, r) || s.ents.some(function (o) { return o !== e && o.alive && Math.abs(o.c - c) + Math.abs(o.r - r) <= 1; }); }, d);
  }
  var game = {
    title: "Blast Maze", size: [W, H], bg: "#2e6b3a", accent: "#ff5c6c",
    how: "Arrows/WASD (or swipe) to move, Space (or tap) to drop a bomb.",
    init: function () {
      s = { g: [], bombs: [], fire: [], items: {}, score: 0, time: 0, want: null };
      for (var r = 0; r < ROWS; r++) { s.g.push([]); for (var c = 0; c < COLS; c++) s.g[r].push(r === 0 || c === 0 || r === ROWS - 1 || c === COLS - 1 || (r % 2 === 0 && c % 2 === 0) ? 1 : Math.random() < 0.62 ? 2 : 0); }
      var starts = [[1, 1], [COLS - 2, ROWS - 2], [COLS - 2, 1], [1, ROWS - 2]];
      starts.forEach(function (p) { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c = p[0] + d[0], r = p[1] + d[1]; if (s.g[r] && s.g[r][c] === 2) s.g[r][c] = 0; }); });
      s.p = mk(1, 1, 0, false); s.ents = [s.p, mk(COLS - 2, ROWS - 2, 1, true), mk(COLS - 2, 1, 2, true), mk(1, ROWS - 2, 3, true)];
    },
    update: function (dt) {
      s.time += dt;
      var kd = K.keys.arrowleft || K.keys.a ? [-1, 0] : K.keys.arrowright || K.keys.d ? [1, 0] : K.keys.arrowup || K.keys.w ? [0, -1] : K.keys.arrowdown || K.keys.s ? [0, 1] : null;
      s.ents.forEach(function (e) {
        if (!e.alive) return;
        e.t += dt * e.sp;
        if (e.t >= 1) {
          e.t = 1; e.fc = e.c; e.fr = e.r;
          var it = s.items[e.c + "," + e.r];
          if (it) { delete s.items[e.c + "," + e.r]; if (it === "bomb") e.bombs++; if (it === "range") e.range++; if (it === "speed") e.sp = Math.min(8, e.sp + 1); if (!e.ai) { K.sfx("power"); K.pop("+" + it, pos(e).x, pos(e).y - 20, "#ffd166", 16); } }
          var mv = null;
          if (!e.ai) mv = kd || s.want;
          else { e.think -= dt; mv = aiThink(e); }
          if (mv && free(e.c + mv[0], e.r + mv[1])) { e.c += mv[0]; e.r += mv[1]; e.t = 0; e.face = mv[0] || e.face; }
          if (!e.ai && !kd) s.want = null;
        }
      });
      for (var i = s.bombs.length - 1; i >= 0; i--) { var b = s.bombs[i]; b.fuse -= dt; if (b.fuse <= 0) explode(b); }
      s.fire.forEach(function (f) { f.t -= dt; });
      s.fire = s.fire.filter(function (f) { return f.t > 0; });
      s.ents.forEach(function (e) {
        if (!e.alive) return;
        var p = pos(e), c = Math.round((p.x - C / 2) / C), r = Math.round((p.y - TOP - C / 2) / C);
        if (s.fire.some(function (f) { return f.c === c && f.r === r; })) {
          e.alive = false; K.burst(p.x, p.y, e.col, 26, 240, 4); K.sfx(e.ai ? "coin" : "lose");
          if (e.ai) { s.score += 200; K.pop("+200", p.x, p.y - 20, "#ffd166"); }
        }
      });
      var bots = s.ents.filter(function (e) { return e.ai && e.alive; }).length;
      if (!s.p.alive) return K.over(s.score, { msg: "Blasted!" });
      if (!bots) return K.over(s.score + 1000 + Math.max(0, 600 - Math.floor(s.time) * 5), { win: true, msg: "Last one standing!" });
    },
    draw: function (c) {
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) {
        var x = cc * C, y = TOP + r * C, v = s.g[r][cc];
        c.fillStyle = (r + cc) % 2 ? "#3c8a4a" : "#408f4f"; c.fillRect(x, y, C, C);
        if (v === 1 && !K.spr("wall", x + C / 2, y + C / 2, C, C)) { K.rr(x + 1, y + 1, C - 2, C - 2, 6, "#5b6478"); K.rr(x + 4, y + 4, C - 8, 10, 4, "#7a8399"); }
        if (v === 2 && !K.spr("crate", x + C / 2, y + C / 2, C - 2, C - 2)) { K.rr(x + 3, y + 3, C - 6, C - 6, 5, "#c48a55", "#8a5a33", 2); K.line(x + 6, y + 6, x + C - 6, y + C - 6, "#8a5a33", 3); K.line(x + C - 6, y + 6, x + 6, y + C - 6, "#8a5a33", 3); }
        var it = s.items[cc + "," + r];
        if (it && v === 0) { K.rr(x + 8, y + 8, C - 16, C - 16, 6, { bomb: "#10131c", range: "#ff5c6c", speed: "#3ccfe0" }[it], "#ffd166", 2); K.text({ bomb: "●", range: "✹", speed: "»" }[it], x + C / 2, y + C / 2 + 1, { size: 16, color: "#ffd166", shadow: false }); }
      }
      s.fire.forEach(function (f) { var x = f.c * C, y = TOP + f.r * C; K.glow("#ffb347", 16); K.rr(x + 2, y + 2, C - 4, C - 4, 10, "rgba(255,180,71," + Math.min(1, f.t * 3) + ")"); K.noGlow(); K.rr(x + 10, y + 10, C - 20, C - 20, 8, "rgba(255,255,200,.9)"); });
      s.bombs.forEach(function (b) {
        var x = b.c * C + C / 2, y = TOP + b.r * C + C / 2, pulse = 1 + Math.sin(K.t * (14 - b.fuse * 4)) * 0.08;
        if (!K.spr("bomb", x, y, 36 * pulse, 36 * pulse)) { K.ball(x, y + 2, 15 * pulse, "#2b2f3a", "#8a92a6"); K.circle(x + 8, y - 12, 4, b.fuse < 0.6 ? "#ff5c6c" : "#ffd166"); }
      });
      s.ents.forEach(function (e) {
        if (!e.alive) return;
        var p = pos(e), key = e.ai ? "rival" : "player";
        if (K.spr(key, p.x, p.y - 2, 40, 40)) { if (e.ai) { c.globalCompositeOperation = "multiply"; K.circle(p.x, p.y, 16, e.col); c.globalCompositeOperation = "source-over"; } return; }
        K.rr(p.x - 15, p.y - 16, 30, 32, 12, e.col, K.shade(e.col, -0.35), 2);
        K.rr(p.x - 10, p.y - 10, 20, 12, 5, "#fff"); K.circle(p.x - 4, p.y - 4, 2.5, "#10131c"); K.circle(p.x + 4, p.y - 4, 2.5, "#10131c");
        if (!e.ai) K.poly([p.x - 5, p.y - 22, p.x + 5, p.y - 22, p.x, p.y - 30], "#fff");
      });
      K.rr(0, 0, W, TOP, 0, "rgba(0,0,0,.35)");
      K.text(String(s.score), 10, TOP / 2 + 1, { size: 16, align: "left", weight: 900 });
      s.ents.forEach(function (e, i) { K.circle(W / 2 - 45 + i * 30, TOP / 2, 8, e.alive ? e.col : "rgba(255,255,255,.15)"); });
      K.text("● " + s.p.bombs + "  ✹ " + s.p.range, W - 60, TOP / 2 + 1, { size: 14, align: "right", color: "#ffd166" });
    },
    down: function (x, y) { sw = { x: x, y: y, t: K.t }; },
    move: function (x, y, d) {
      if (!d || !sw) return;
      var dx = x - sw.x, dy = y - sw.y;
      if (Math.hypot(dx, dy) > 22) { s.want = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; sw.moved = true; sw.x = x; sw.y = y; }
    },
    up: function () { if (sw && !sw.moved) drop(s.p); sw = null; },
    key: function (k, d) { if (d && (k === " " || k === "enter" || k === "e")) drop(s.p); },
  };
  K.start(game);
})();
